from fastapi import FastAPI, Depends, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timedelta
import logging

from .database import get_db, ThreatData as ThreatModel, IPCSection as IPCSectionModel
from .social_media_fetcher import social_media_fetcher
from .nlp_analyzer import threat_analyzer
from .alert_system import alert_system
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Allow frontend on port 5174 (Vite default) to access backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5174"],  # or use ["*"] during dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="CyberShield API",
    description="AI-powered social media threat monitoring system for Chandigarh Police Cyber Cell",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models for API
from pydantic import BaseModel

class ThreatResponse(BaseModel):
    id: str
    platform: str
    user_id: str
    content: str
    threat_type: str
    severity_score: float
    sentiment: str
    ipc_section: str
    ipc_description: str
    punishment: str
    timestamp: datetime
    location: Optional[str]
    resolved: bool
    post_url: Optional[str]
    toxicity_score: Optional[float]
    alert_sent: bool

class DashboardStats(BaseModel):
    total_threats: int
    high_severity_threats: int
    resolved_threats: int
    platform_breakdown: Dict[str, int]
    threat_type_breakdown: Dict[str, int]
    ipc_section_breakdown: Dict[str, int]
    severity_trend: List[Dict]

class FetchRequest(BaseModel):
    reddit_subreddits: Optional[List[str]] = None
    twitter_keywords: Optional[List[str]] = None
    limit_per_platform: int = 25

async def process_and_store_posts(posts: List[Dict], db: Session):
    """Process posts through NLP and store in database"""
    processed_count = 0
    alert_count = 0
    
    for post in posts:
        try:
            # Check if post already exists
            existing = db.query(ThreatModel).filter(ThreatModel.id == post['id']).first()
            if existing:
                continue
            
            # Analyze content
            analysis = threat_analyzer.analyze_text(post['content'])
            
            # Only store if it's potentially threatening
            if analysis['is_threatening']:
                threat_data = ThreatModel(
                    id=post['id'],
                    platform=post['platform'],
                    user_id=post['user_id'],
                    content=post['content'],
                    threat_type=analysis['threat_type'],
                    severity_score=analysis['severity_score'],
                    sentiment=analysis['sentiment'],
                    ipc_section=analysis['ipc_section'],
                    ipc_description=analysis['ipc_description'],
                    punishment=analysis['punishment'],
                    timestamp=post['timestamp'],
                    location=post.get('location'),
                    resolved=False,
                    post_url=post.get('post_url'),
                    toxicity_score=analysis['toxicity_score'],
                    alert_sent=False
                )
                
                db.add(threat_data)
                db.commit()
                processed_count += 1
                
                # Process alerts
                alert_result = alert_system.process_threat_alert({
                    'id': post['id'],
                    'platform': post['platform'],
                    'user_id': post['user_id'],
                    'content': post['content'],
                    'threat_type': analysis['threat_type'],
                    'severity_score': analysis['severity_score'],
                    'ipc_section': analysis['ipc_section'],
                    'post_url': post.get('post_url')
                })
                
                if alert_result['alert_sent']:
                    threat_data.alert_sent = True
                    db.commit()
                    alert_count += 1
                    
        except Exception as e:
            logger.error(f"Error processing post {post.get('id', 'unknown')}: {e}")
            continue
    
    logger.info(f"Processed {processed_count} threatening posts, sent {alert_count} alerts")
    return processed_count, alert_count

@app.get("/")
async def root():
    return {"message": "CyberShield API is running", "version": "1.0.0"}

@app.post("/fetch-and-analyze")
async def fetch_and_analyze(
    request: FetchRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """Fetch posts from social media and analyze them"""
    try:
        # Fetch posts
        posts = social_media_fetcher.fetch_all_posts(
            reddit_subreddits=request.reddit_subreddits,
            twitter_keywords=request.twitter_keywords,
            limit_per_platform=request.limit_per_platform
        )
        
        if not posts:
            return {"message": "No posts fetched", "posts_fetched": 0, "threats_detected": 0}
        
        # Process posts in background
        processed_count, alert_count = await process_and_store_posts(posts, db)
        
        return {
            "message": "Posts fetched and analyzed successfully",
            "posts_fetched": len(posts),
            "threats_detected": processed_count,
            "alerts_sent": alert_count
        }
        
    except Exception as e:
        logger.error(f"Error in fetch_and_analyze: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/threats", response_model=List[ThreatResponse])
async def get_threats(
    platform: Optional[str] = None,
    severity_min: Optional[float] = None,
    severity_max: Optional[float] = None,
    threat_type: Optional[str] = None,
    resolved: Optional[bool] = None,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get threats with optional filtering"""
    query = db.query(ThreatModel)
    
    if platform and platform != 'all':
        query = query.filter(ThreatModel.platform == platform)
    
    if severity_min is not None:
        query = query.filter(ThreatModel.severity_score >= severity_min)
    
    if severity_max is not None:
        query = query.filter(ThreatModel.severity_score <= severity_max)
    
    if threat_type and threat_type != 'all':
        query = query.filter(ThreatModel.threat_type == threat_type)
    
    if resolved is not None:
        query = query.filter(ThreatModel.resolved == resolved)
    
    threats = query.order_by(ThreatModel.timestamp.desc()).limit(limit).all()
    return threats

@app.get("/dashboard-stats", response_model=DashboardStats)
async def get_dashboard_stats(db: Session = Depends(get_db)):
    """Get dashboard statistics"""
    try:
        # Get all threats
        all_threats = db.query(ThreatModel).all()
        
        # Calculate basic stats
        total_threats = len(all_threats)
        high_severity_threats = len([t for t in all_threats if t.severity_score >= 0.7])
        resolved_threats = len([t for t in all_threats if t.resolved])
        
        # Platform breakdown
        platform_breakdown = {}
        for threat in all_threats:
            platform_breakdown[threat.platform] = platform_breakdown.get(threat.platform, 0) + 1
        
        # Threat type breakdown
        threat_type_breakdown = {}
        for threat in all_threats:
            threat_type_breakdown[threat.threat_type] = threat_type_breakdown.get(threat.threat_type, 0) + 1
        
        # IPC section breakdown
        ipc_section_breakdown = {}
        for threat in all_threats:
            ipc_section_breakdown[threat.ipc_section] = ipc_section_breakdown.get(threat.ipc_section, 0) + 1
        
        # Severity trend (last 7 days)
        severity_trend = []
        for i in range(7):
            date = datetime.now() - timedelta(days=6-i)
            day_threats = [t for t in all_threats if t.timestamp.date() == date.date()]
            
            severity_trend.append({
                "date": date.strftime("%b %d"),
                "count": len(day_threats),
                "avgSeverity": sum(t.severity_score for t in day_threats) / len(day_threats) if day_threats else 0
            })
        
        return DashboardStats(
            total_threats=total_threats,
            high_severity_threats=high_severity_threats,
            resolved_threats=resolved_threats,
            platform_breakdown=platform_breakdown,
            threat_type_breakdown=threat_type_breakdown,
            ipc_section_breakdown=ipc_section_breakdown,
            severity_trend=severity_trend
        )
        
    except Exception as e:
        logger.error(f"Error getting dashboard stats: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.put("/threats/{threat_id}/resolve")
async def resolve_threat(threat_id: str, db: Session = Depends(get_db)):
    """Mark a threat as resolved"""
    threat = db.query(ThreatModel).filter(ThreatModel.id == threat_id).first()
    if not threat:
        raise HTTPException(status_code=404, detail="Threat not found")
    
    threat.resolved = True
    db.commit()
    
    return {"message": "Threat marked as resolved", "threat_id": threat_id}

@app.post("/analyze-text")
async def analyze_text(text: str):
    """Analyze a single text for threats"""
    try:
        analysis = threat_analyzer.analyze_text(text)
        return analysis
    except Exception as e:
        logger.error(f"Error analyzing text: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/send-test-alert")
async def send_test_alert():
    """Send a test alert to verify Twilio integration"""
    try:
        test_threat = {
            'id': 'test_alert',
            'platform': 'Test',
            'user_id': '@test_user',
            'content': 'This is a test alert from CyberShield system',
            'threat_type': 'Test Alert',
            'severity_score': 0.8,
            'ipc_section': 'TEST',
            'post_url': 'https://example.com'
        }
        
        result = alert_system.process_threat_alert(test_threat)
        return {"message": "Test alert processed", "result": result}
        
    except Exception as e:
        logger.error(f"Error sending test alert: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)