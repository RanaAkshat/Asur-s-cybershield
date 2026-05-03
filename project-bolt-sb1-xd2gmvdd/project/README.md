# CyberShield - AI-Powered Social Media Threat Monitoring

A comprehensive threat monitoring system for Chandigarh Police Cyber Cell that uses AI to detect and analyze cyberthreats from social media platforms.

## 🚀 Features

### Frontend Dashboard
- **Real-time Threat Monitoring**: Live dashboard with threat statistics and visualizations
- **Interactive Charts**: Pie charts, bar graphs, and trend analysis
- **Advanced Filtering**: Filter by platform, severity, threat type, IPC section, and date range
- **Threat Management**: Mark threats as resolved, view detailed analysis
- **Export Functionality**: Export threat data to CSV for reporting

### Backend API
- **Social Media Integration**: Fetches posts from Reddit and Twitter using official APIs
- **AI-Powered Analysis**: Uses Google Perspective API and custom NLP models for threat detection
- **Real-time Alerts**: WhatsApp and SMS notifications via Twilio for high-severity threats
- **Legal Classification**: Automatic IPC (Indian Penal Code) section mapping
- **RESTful API**: Comprehensive endpoints for all operations

### Threat Detection
- **8 Threat Categories**: Cyberbullying, Blackmailing, Identity Threat, Mental Harassment, Sexual Content, Communal Threat, Gender/Racial Abuse, Digital Arrest
- **Severity Scoring**: 0-1 scale with weighted algorithms
- **Sentiment Analysis**: Positive, Neutral, Negative classification
- **Toxicity Detection**: Google Perspective API integration

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Chart.js** for data visualization
- **Lucide React** for icons
- **Date-fns** for date handling

### Backend
- **FastAPI** (Python) for API server
- **SQLAlchemy** with SQLite/PostgreSQL
- **PRAW** for Reddit API integration
- **Tweepy** for Twitter API integration
- **Twilio** for WhatsApp/SMS alerts
- **Google Perspective API** for toxicity detection
- **TextBlob & NLTK** for NLP processing

## 📋 Prerequisites

- **Node.js** 16+ and npm
- **Python** 3.8+
- **API Credentials**:
  - Twitter Bearer Token
  - Reddit API credentials
  - Twilio account (WhatsApp/SMS)
  - Google Perspective API key

## 🚀 Quick Start

### 1. Clone and Setup Frontend
```bash
# Install frontend dependencies
npm install

# Start development server
npm run dev
```

### 2. Setup Backend
```bash
# Navigate to backend directory
cd backend

# Run the startup script (installs dependencies and starts server)
python start_backend.py
```

The startup script will:
- Check Python version compatibility
- Install all required packages
- Verify environment configuration
- Start the FastAPI server on http://localhost:8000

### 3. Configure API Credentials

The `.env` file in the backend directory contains all necessary API credentials. Update them with your own keys if needed:

```env
# Twilio (WhatsApp/SMS Alerts)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
FROM_WHATSAPP=whatsapp:+14155238886
TO_WHATSAPP=whatsapp:+your_number

# Twitter API
TWITTER_BEARER_TOKEN=your_bearer_token

# Reddit API
REDDIT_CLIENT_ID=your_client_id
REDDIT_SECRET=your_client_secret
REDDIT_USER_AGENT=YourApp/1.0

# Google Perspective API
PERSPECTIVE_API_KEY=your_api_key
```

## 📊 Usage

### Dashboard Operations

1. **Fetch New Data**: Click "Fetch New Data" to analyze recent social media posts
2. **View Threats**: Browse detected threats in the interactive table
3. **Filter Results**: Use advanced filters to narrow down threats
4. **Resolve Threats**: Mark threats as resolved after investigation
5. **Export Data**: Download threat data as CSV for reporting

### API Endpoints

- `POST /fetch-and-analyze`: Fetch and analyze social media posts
- `GET /threats`: Retrieve threats with filtering
- `GET /dashboard-stats`: Get dashboard statistics
- `PUT /threats/{id}/resolve`: Mark threat as resolved
- `POST /analyze-text`: Analyze single text for threats
- `POST /send-test-alert`: Test alert system

### Alert System

Automatic alerts are sent via WhatsApp/SMS when:
- Threat severity score > 0.7
- Critical keywords detected (bomb, terrorist, kill, etc.)
- High-risk content patterns identified

## 🔧 Configuration

### Threat Detection Settings
- **Severity Threshold**: 0.7 (configurable)
- **Alert Keywords**: Customizable in `nlp_analyzer.py`
- **IPC Mappings**: Defined in threat analyzer

### Data Sources
- **Reddit**: Subreddits like r/india, r/delhi, r/chandigarh
- **Twitter**: Keywords and hashtags related to cybercrime
- **Refresh Rate**: Manual or scheduled (configurable)

## 🛡️ Security Features

- **Rate Limiting**: API protection against abuse
- **Data Validation**: Pydantic models for request/response validation
- **Error Handling**: Comprehensive error handling and logging
- **CORS Configuration**: Secure cross-origin resource sharing

## 📈 Monitoring & Analytics

- **Real-time Dashboard**: Live threat statistics and trends
- **Historical Analysis**: 7-day trend analysis
- **Platform Breakdown**: Threat distribution across platforms
- **IPC Classification**: Legal section mapping and statistics
- **Alert Tracking**: Monitor sent alerts and response times

## 🚨 Alert Examples

### WhatsApp Alert Format
```
🚨 CRITICAL THREAT DETECTED - CyberShield Alert

📱 Platform: Twitter
👤 User: @suspicious_user
🏷️ Type: Blackmailing
📊 Severity: 85.2%
⚖️ IPC Section: IPC 384

📝 Content: [Threat content preview...]

🔗 URL: https://twitter.com/user/status/123
⏰ Time: 2024-01-15 14:30:25

⚠️ Immediate attention required - Chandigarh Police Cyber Cell
```

## 🔍 Threat Categories

1. **Cyberbullying**: Online harassment and intimidation
2. **Blackmailing**: Extortion and coercion attempts
3. **Identity Threat**: Doxxing and personal information threats
4. **Mental Harassment**: Psychological abuse and torment
5. **Sexual Content**: Inappropriate sexual content and harassment
6. **Communal Threat**: Religious or community-based hate speech
7. **Gender/Racial Abuse**: Discrimination and abuse based on identity
8. **Digital Arrest**: Fake legal threats and scams

## 📝 IPC Section Mappings

- **IPC 506**: Criminal Intimidation
- **IPC 384**: Punishment for Extortion
- **IPC 354A**: Sexual Harassment
- **IPC 153A**: Promoting Enmity Between Groups
- **IPC 509**: Insulting Modesty of Woman
- **IPC 420**: Cheating and Fraud

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is developed for Chandigarh Police Cyber Cell for educational and law enforcement purposes.

## 🆘 Support

For technical support or questions:
- Check the API documentation at http://localhost:8000/docs
- Review logs in the backend console
- Ensure all API credentials are properly configured
- Verify network connectivity for social media APIs

## 🔄 Updates

The system automatically fetches new data when requested. For continuous monitoring, consider setting up scheduled tasks or webhooks for real-time processing.