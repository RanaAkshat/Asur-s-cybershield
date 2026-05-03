# CyberShield Backend

AI-powered social media threat monitoring system for Chandigarh Police Cyber Cell.

## Features

- **Social Media Integration**: Fetches posts from Reddit and Twitter using PRAW and Tweepy
- **NLP Analysis**: Advanced threat detection using Google Perspective API and custom algorithms
- **Real-time Alerts**: WhatsApp and SMS notifications via Twilio for high-severity threats
- **IPC Section Mapping**: Automatic legal classification with Indian Penal Code sections
- **RESTful API**: FastAPI-based backend with comprehensive endpoints

## Setup

1. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

2. **Environment Configuration**:
   Copy the `.env` file and ensure all API credentials are properly set:
   - Twilio (WhatsApp/SMS alerts)
   - Twitter Bearer Token
   - Reddit API credentials
   - Google Perspective API key

3. **Database Setup**:
   The application uses SQLite by default. Tables are created automatically on first run.

4. **Run the Server**:
   ```bash
   python run.py
   ```

## API Endpoints

### Core Endpoints

- `POST /fetch-and-analyze`: Fetch and analyze social media posts
- `GET /threats`: Retrieve threats with filtering options
- `GET /dashboard-stats`: Get dashboard statistics
- `PUT /threats/{threat_id}/resolve`: Mark threat as resolved
- `POST /analyze-text`: Analyze single text for threats
- `POST /send-test-alert`: Send test alert via Twilio

### Example Usage

```python
import requests

# Fetch and analyze posts
response = requests.post("http://localhost:8000/fetch-and-analyze", json={
    "reddit_subreddits": ["india", "delhi", "chandigarh"],
    "twitter_keywords": ["#cybercrime", "#harassment"],
    "limit_per_platform": 25
})

# Get threats
threats = requests.get("http://localhost:8000/threats?severity_min=0.7")
```

## NLP Analysis Pipeline

1. **Toxicity Detection**: Uses Google Perspective API for accurate toxicity scoring
2. **Threat Classification**: Custom keyword-based classification for 8 threat types
3. **Severity Calculation**: Weighted scoring based on toxicity, threat type, and keywords
4. **IPC Mapping**: Automatic legal section assignment with descriptions

## Alert System

- **Threshold-based**: Alerts triggered for severity > 0.7 or critical keywords
- **Multi-channel**: WhatsApp and SMS notifications
- **Formatted Messages**: Structured alerts with all relevant threat information
- **Logging**: Comprehensive logging for audit trails

## Security Features

- **Rate Limiting**: Built-in protection against API abuse
- **Data Validation**: Pydantic models for request/response validation
- **Error Handling**: Graceful error handling with detailed logging
- **CORS Configuration**: Secure cross-origin resource sharing

## Monitoring & Logging

All activities are logged with appropriate levels:
- INFO: Normal operations and successful API calls
- WARNING: Non-critical issues and rate limiting
- ERROR: Failed operations and API errors

## Production Deployment

For production deployment:
1. Use PostgreSQL instead of SQLite
2. Configure proper environment variables
3. Set up reverse proxy (nginx)
4. Enable HTTPS
5. Configure monitoring and alerting