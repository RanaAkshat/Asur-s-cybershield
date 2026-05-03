from sqlalchemy import create_engine, Column, String, Float, DateTime, Boolean, Text, Integer
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./cybershield.db")

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

class ThreatData(Base):
    __tablename__ = "threats"
    
    id = Column(String, primary_key=True, index=True)
    platform = Column(String, index=True)
    user_id = Column(String, index=True)
    content = Column(Text)
    threat_type = Column(String, index=True)
    severity_score = Column(Float, index=True)
    sentiment = Column(String)
    ipc_section = Column(String, index=True)
    ipc_description = Column(Text)
    punishment = Column(Text)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    location = Column(String)
    resolved = Column(Boolean, default=False, index=True)
    post_url = Column(String)
    toxicity_score = Column(Float)
    alert_sent = Column(Boolean, default=False)

class IPCSection(Base):
    __tablename__ = "ipc_sections"
    
    section = Column(String, primary_key=True)
    title = Column(String)
    description = Column(Text)
    punishment = Column(Text)
    category = Column(String)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Create tables
Base.metadata.create_all(bind=engine)