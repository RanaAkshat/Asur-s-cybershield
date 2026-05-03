from twilio.rest import Client
import os
from dotenv import load_dotenv
from typing import Dict
import logging
from datetime import datetime

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class AlertSystem:
    def __init__(self):
        self.setup_twilio()
        
    def setup_twilio(self):
        """Initialize Twilio client"""
        try:
            account_sid = os.getenv("TWILIO_ACCOUNT_SID")
            auth_token = os.getenv("TWILIO_AUTH_TOKEN")
            
            if account_sid and auth_token:
                self.client = Client(account_sid, auth_token)
                self.from_whatsapp = os.getenv("FROM_WHATSAPP")
                self.to_whatsapp = os.getenv("TO_WHATSAPP")
                logger.info("Twilio client initialized successfully")
            else:
                logger.error("Twilio credentials not found")
                self.client = None
        except Exception as e:
            logger.error(f"Failed to initialize Twilio: {e}")
            self.client = None

    def should_send_alert(self, threat_data: Dict) -> bool:
        """Determine if an alert should be sent based on threat data"""
        severity_threshold = 0.7
        
        # Check severity score
        if threat_data.get('severity_score', 0) >= severity_threshold:
            return True
        
        # Check for critical keywords
        critical_keywords = [
            'bomb', 'terrorist', 'kill', 'murder', 'rape', 'suicide',
            'national threat', 'violence', 'attack'
        ]
        
        content = threat_data.get('content', '').lower()
        for keyword in critical_keywords:
            if keyword in content:
                return True
        
        return False

    def format_alert_message(self, threat_data: Dict) -> str:
        """Format the alert message for WhatsApp"""
        severity_label = "CRITICAL" if threat_data.get('severity_score', 0) >= 0.8 else "HIGH"
        
        message = f"""🚨 {severity_label} THREAT DETECTED - CyberShield Alert

📱 Platform: {threat_data.get('platform', 'Unknown')}
👤 User: {threat_data.get('user_id', 'Unknown')}
🏷️ Type: {threat_data.get('threat_type', 'Unknown')}
📊 Severity: {(threat_data.get('severity_score', 0) * 100):.1f}%
⚖️ IPC Section: {threat_data.get('ipc_section', 'Unknown')}

📝 Content: {threat_data.get('content', '')[:200]}{'...' if len(threat_data.get('content', '')) > 200 else ''}

🔗 URL: {threat_data.get('post_url', 'N/A')}
⏰ Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}

⚠️ Immediate attention required - Chandigarh Police Cyber Cell"""
        
        return message

    def send_whatsapp_alert(self, threat_data: Dict) -> bool:
        """Send WhatsApp alert using Twilio"""
        if not self.client:
            logger.error("Twilio client not initialized")
            return False
        
        try:
            message_body = self.format_alert_message(threat_data)
            
            message = self.client.messages.create(
                body=message_body,
                from_=self.from_whatsapp,
                to=self.to_whatsapp
            )
            
            logger.info(f"WhatsApp alert sent successfully. Message SID: {message.sid}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send WhatsApp alert: {e}")
            return False

    def send_sms_alert(self, threat_data: Dict, phone_number: str = None) -> bool:
        """Send SMS alert using Twilio"""
        if not self.client:
            logger.error("Twilio client not initialized")
            return False
        
        if not phone_number:
            phone_number = "+919310063601"  # Default number
        
        try:
            message_body = f"""CYBERSHIELD ALERT: {threat_data.get('threat_type', 'Threat')} detected on {threat_data.get('platform', 'Social Media')}. Severity: {(threat_data.get('severity_score', 0) * 100):.0f}%. User: {threat_data.get('user_id', 'Unknown')}. IPC: {threat_data.get('ipc_section', 'N/A')}. Check dashboard immediately."""
            
            message = self.client.messages.create(
                body=message_body,
                from_='+14155238886',  # Twilio phone number
                to=phone_number
            )
            
            logger.info(f"SMS alert sent successfully. Message SID: {message.sid}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send SMS alert: {e}")
            return False

    def process_threat_alert(self, threat_data: Dict) -> Dict:
        """Process and send alerts if necessary"""
        alert_result = {
            'alert_sent': False,
            'whatsapp_sent': False,
            'sms_sent': False,
            'reason': 'No alert needed'
        }
        
        if self.should_send_alert(threat_data):
            # Send WhatsApp alert
            whatsapp_success = self.send_whatsapp_alert(threat_data)
            
            # Send SMS alert as backup
            sms_success = self.send_sms_alert(threat_data)
            
            alert_result.update({
                'alert_sent': whatsapp_success or sms_success,
                'whatsapp_sent': whatsapp_success,
                'sms_sent': sms_success,
                'reason': 'High severity threat detected'
            })
            
            logger.info(f"Alert processed for threat {threat_data.get('id', 'unknown')}: WhatsApp={whatsapp_success}, SMS={sms_success}")
        
        return alert_result

# Global alert system instance
alert_system = AlertSystem()