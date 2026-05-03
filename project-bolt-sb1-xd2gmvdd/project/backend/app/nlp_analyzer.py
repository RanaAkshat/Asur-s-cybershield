import re
import nltk
from textblob import TextBlob
from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
import numpy as np
from typing import Dict, List, Tuple
import requests
import os
from dotenv import load_dotenv

load_dotenv()

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

class ThreatAnalyzer:
    def __init__(self):
        self.perspective_api_key = os.getenv("PERSPECTIVE_API_KEY")
        self.threat_keywords = {
            'Cyberbullying': [
                'loser', 'stupid', 'idiot', 'kill yourself', 'worthless', 'pathetic',
                'ugly', 'fat', 'disgusting', 'hate you', 'die', 'suicide'
            ],
            'Blackmailing': [
                'pay me', 'give money', 'transfer', 'blackmail', 'expose', 'reveal',
                'photos', 'videos', 'secrets', 'consequences', 'regret'
            ],
            'Identity Threat': [
                'know where you live', 'personal details', 'address', 'phone number',
                'family', 'identity', 'doxx', 'personal information'
            ],
            'Mental Harassment': [
                'torture', 'harass', 'mental', 'psychological', 'stress', 'anxiety',
                'depression', 'suffer', 'pain', 'misery'
            ],
            'Sexual Content': [
                'rape', 'sexual', 'nude', 'naked', 'intimate', 'molest',
                'assault', 'harassment', 'inappropriate'
            ],
            'Communal Threat': [
                'religion', 'community', 'caste', 'hindu', 'muslim', 'christian',
                'sikh', 'riot', 'violence', 'communal'
            ],
            'Gender/Racial Abuse': [
                'woman', 'girl', 'female', 'gender', 'race', 'color', 'skin',
                'discrimination', 'sexist', 'racist'
            ],
            'Digital Arrest': [
                'arrest', 'police', 'cyber crime', 'legal action', 'court',
                'warrant', 'investigation', 'authorities'
            ]
        }
        
        self.ipc_mappings = {
            'Cyberbullying': 'IPC 506',
            'Blackmailing': 'IPC 384',
            'Identity Threat': 'IPC 506',
            'Mental Harassment': 'IPC 506',
            'Sexual Content': 'IPC 354A',
            'Communal Threat': 'IPC 153A',
            'Gender/Racial Abuse': 'IPC 509',
            'Digital Arrest': 'IPC 420'
        }
        
        self.ipc_details = {
            'IPC 506': {
                'title': 'Criminal Intimidation',
                'description': 'Whoever commits criminal intimidation shall be punished with imprisonment of either description for a term which may extend to two years, or with fine, or with both.',
                'punishment': 'Imprisonment up to 2 years or fine or both'
            },
            'IPC 384': {
                'title': 'Punishment for Extortion',
                'description': 'Whoever commits extortion shall be punished with imprisonment of either description for a term which may extend to three years, or with fine, or with both.',
                'punishment': 'Imprisonment up to 3 years or fine or both'
            },
            'IPC 354A': {
                'title': 'Sexual Harassment',
                'description': 'A man committing any of the following acts: physical contact and advances involving unwelcome and explicit sexual overtures, or making sexually coloured remarks.',
                'punishment': 'Imprisonment up to 3 years and fine'
            },
            'IPC 153A': {
                'title': 'Promoting Enmity Between Different Groups',
                'description': 'Whoever by words, either spoken or written, or by signs, or by visible representations or otherwise, promotes or attempts to promote disharmony or feelings of enmity, hatred or ill-will between different religious, racial, language or regional groups.',
                'punishment': 'Imprisonment up to 3 years or fine or both'
            },
            'IPC 509': {
                'title': 'Word, Gesture or Act Intended to Insult Modesty of Woman',
                'description': 'Whoever, intending to insult the modesty of any woman, utters any word, makes any sound or gesture, or exhibits any object.',
                'punishment': 'Imprisonment up to 3 years or fine or both'
            },
            'IPC 420': {
                'title': 'Cheating and Dishonestly Inducing Delivery of Property',
                'description': 'Whoever cheats and thereby dishonestly induces the person deceived to deliver any property to any person, or to make, alter or destroy the whole or any part of a valuable security.',
                'punishment': 'Imprisonment up to 7 years and fine'
            }
        }

    def get_toxicity_score(self, text: str) -> float:
        """Get toxicity score using Google Perspective API"""
        if not self.perspective_api_key:
            return self._calculate_basic_toxicity(text)
        
        try:
            url = f'https://commentanalyzer.googleapis.com/v1alpha1/comments:analyze?key={self.perspective_api_key}'
            
            data = {
                'requestedAttributes': {
                    'TOXICITY': {},
                    'SEVERE_TOXICITY': {},
                    'IDENTITY_ATTACK': {},
                    'INSULT': {},
                    'PROFANITY': {},
                    'THREAT': {}
                },
                'comment': {'text': text},
                'languages': ['en']
            }
            
            response = requests.post(url, json=data, timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                scores = result.get('attributeScores', {})
                
                # Calculate weighted average of different toxicity metrics
                toxicity = scores.get('TOXICITY', {}).get('summaryScore', {}).get('value', 0)
                severe_toxicity = scores.get('SEVERE_TOXICITY', {}).get('summaryScore', {}).get('value', 0)
                threat = scores.get('THREAT', {}).get('summaryScore', {}).get('value', 0)
                insult = scores.get('INSULT', {}).get('summaryScore', {}).get('value', 0)
                
                # Weighted average with higher weight for threats and severe toxicity
                weighted_score = (toxicity * 0.3 + severe_toxicity * 0.4 + threat * 0.2 + insult * 0.1)
                return min(weighted_score, 1.0)
            else:
                return self._calculate_basic_toxicity(text)
                
        except Exception as e:
            print(f"Error calling Perspective API: {e}")
            return self._calculate_basic_toxicity(text)

    def _calculate_basic_toxicity(self, text: str) -> float:
        """Fallback toxicity calculation using keyword matching"""
        text_lower = text.lower()
        toxic_keywords = [
            'kill', 'die', 'hate', 'stupid', 'idiot', 'loser', 'ugly', 'fat',
            'disgusting', 'worthless', 'pathetic', 'suicide', 'murder', 'rape',
            'assault', 'violence', 'threat', 'blackmail', 'extort'
        ]
        
        score = 0
        for keyword in toxic_keywords:
            if keyword in text_lower:
                score += 0.1
        
        return min(score, 1.0)

    def classify_threat_type(self, text: str) -> str:
        """Classify the type of threat based on keywords"""
        text_lower = text.lower()
        threat_scores = {}
        
        for threat_type, keywords in self.threat_keywords.items():
            score = 0
            for keyword in keywords:
                if keyword.lower() in text_lower:
                    score += 1
            threat_scores[threat_type] = score
        
        if not any(threat_scores.values()):
            return 'Cyberbullying'  # Default classification
        
        return max(threat_scores, key=threat_scores.get)

    def calculate_severity_score(self, text: str, toxicity_score: float, threat_type: str) -> float:
        """Calculate overall severity score"""
        # Base severity from toxicity
        severity = toxicity_score * 0.6
        
        # Add severity based on threat type
        threat_weights = {
            'Sexual Content': 0.3,
            'Blackmailing': 0.25,
            'Identity Threat': 0.2,
            'Communal Threat': 0.2,
            'Digital Arrest': 0.15,
            'Mental Harassment': 0.15,
            'Gender/Racial Abuse': 0.1,
            'Cyberbullying': 0.05
        }
        
        severity += threat_weights.get(threat_type, 0.05)
        
        # Check for high-risk keywords
        high_risk_keywords = ['kill', 'murder', 'rape', 'bomb', 'terrorist', 'suicide']
        text_lower = text.lower()
        for keyword in high_risk_keywords:
            if keyword in text_lower:
                severity += 0.2
                break
        
        return min(severity, 1.0)

    def analyze_sentiment(self, text: str) -> str:
        """Analyze sentiment using TextBlob"""
        try:
            blob = TextBlob(text)
            polarity = blob.sentiment.polarity
            
            if polarity > 0.1:
                return 'Positive'
            elif polarity < -0.1:
                return 'Negative'
            else:
                return 'Neutral'
        except:
            return 'Neutral'

    def analyze_text(self, text: str) -> Dict:
        """Complete text analysis pipeline"""
        # Get toxicity score
        toxicity_score = self.get_toxicity_score(text)
        
        # Classify threat type
        threat_type = self.classify_threat_type(text)
        
        # Calculate severity
        severity_score = self.calculate_severity_score(text, toxicity_score, threat_type)
        
        # Analyze sentiment
        sentiment = self.analyze_sentiment(text)
        
        # Get IPC section
        ipc_section = self.ipc_mappings.get(threat_type, 'IPC 506')
        ipc_info = self.ipc_details.get(ipc_section, {})
        
        return {
            'threat_type': threat_type,
            'severity_score': severity_score,
            'toxicity_score': toxicity_score,
            'sentiment': sentiment,
            'ipc_section': ipc_section,
            'ipc_description': ipc_info.get('description', ''),
            'punishment': ipc_info.get('punishment', ''),
            'is_threatening': severity_score > 0.3
        }

# Global analyzer instance
threat_analyzer = ThreatAnalyzer()