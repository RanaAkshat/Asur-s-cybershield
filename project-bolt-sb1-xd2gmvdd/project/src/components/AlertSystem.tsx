import React, { useEffect, useState } from 'react';
import { AlertTriangle, Phone, Mail, X } from 'lucide-react';
import { ThreatData } from '../types';

interface AlertSystemProps {
  threats: ThreatData[];
  severityThreshold: number;
}

interface Alert {
  id: string;
  threat: ThreatData;
  timestamp: Date;
  acknowledged: boolean;
}

export const AlertSystem: React.FC<AlertSystemProps> = ({ threats, severityThreshold }) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [showAlertPanel, setShowAlertPanel] = useState(false);

  useEffect(() => {
    const highSeverityThreats = threats.filter(
      threat => threat.severityScore >= severityThreshold && !threat.resolved
    );

    const newAlerts = highSeverityThreats
      .filter(threat => !alerts.some(alert => alert.threat.id === threat.id))
      .map(threat => ({
        id: `alert-${threat.id}`,
        threat,
        timestamp: new Date(),
        acknowledged: false
      }));

    if (newAlerts.length > 0) {
      setAlerts(prev => [...prev, ...newAlerts]);
      setShowAlertPanel(true);
    }
  }, [threats, severityThreshold]);

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    ));
  };

  const dismissAlert = (alertId: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
  };

  const unacknowledgedAlerts = alerts.filter(alert => !alert.acknowledged);
  const criticalAlerts = alerts.filter(alert => alert.threat.severityScore >= 0.8);

  const simulateSMSAlert = (threat: ThreatData) => {
    const message = `🚨 CRITICAL THREAT DETECTED
Platform: ${threat.platform}
User: ${threat.userId}
Type: ${threat.threatType}
Severity: ${(threat.severityScore * 100).toFixed(1)}%
IPC: ${threat.ipcSection}
Content: ${threat.content.substring(0, 100)}...
Time: ${new Date().toLocaleString()}

Immediate attention required.`;

    // Simulate SMS sending
    console.log('SMS Alert would be sent:', message);
    alert('SMS Alert Simulation:\n\n' + message);
  };

  return (
    <>
      {/* Alert Counter Badge */}
      {unacknowledgedAlerts.length > 0 && (
        <div className="fixed top-4 right-4 z-40">
          <button
            onClick={() => setShowAlertPanel(true)}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2 animate-pulse"
          >
            <AlertTriangle className="h-5 w-5" />
            <span>{unacknowledgedAlerts.length} Alert{unacknowledgedAlerts.length !== 1 ? 's' : ''}</span>
          </button>
        </div>
      )}

      {/* Alert Panel */}
      {showAlertPanel && alerts.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-slate-800 rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="h-6 w-6 text-red-400" />
                <h3 className="text-xl font-semibold text-white">Security Alerts</h3>
                <span className="bg-red-500/10 text-red-400 px-2 py-1 rounded-full text-sm">
                  {unacknowledgedAlerts.length} New
                </span>
              </div>
              <button
                onClick={() => setShowAlertPanel(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`border rounded-lg p-4 ${
                    alert.acknowledged 
                      ? 'border-slate-600 bg-slate-700/50' 
                      : alert.threat.severityScore >= 0.8
                      ? 'border-red-500 bg-red-500/10'
                      : 'border-orange-500 bg-orange-500/10'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <AlertTriangle className={`h-5 w-5 ${
                          alert.threat.severityScore >= 0.8 ? 'text-red-400' : 'text-orange-400'
                        }`} />
                        <span className={`font-medium ${
                          alert.threat.severityScore >= 0.8 ? 'text-red-400' : 'text-orange-400'
                        }`}>
                          {alert.threat.severityScore >= 0.8 ? 'CRITICAL' : 'HIGH'} SEVERITY THREAT
                        </span>
                        <span className="text-xs text-slate-400">
                          {alert.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div>
                          <span className="text-sm text-slate-300">Platform:</span>
                          <span className="ml-2 text-white">{alert.threat.platform}</span>
                        </div>
                        <div>
                          <span className="text-sm text-slate-300">User:</span>
                          <span className="ml-2 text-white">{alert.threat.userId}</span>
                        </div>
                        <div>
                          <span className="text-sm text-slate-300">Type:</span>
                          <span className="ml-2 text-white">{alert.threat.threatType}</span>
                        </div>
                        <div>
                          <span className="text-sm text-slate-300">IPC:</span>
                          <span className="ml-2 text-teal-400">{alert.threat.ipcSection}</span>
                        </div>
                      </div>
                      
                      <div className="bg-slate-900 p-3 rounded text-sm text-slate-300 mb-3">
                        {alert.threat.content}
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => simulateSMSAlert(alert.threat)}
                          className="flex items-center space-x-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm transition-colors"
                        >
                          <Phone className="h-4 w-4" />
                          <span>Send SMS Alert</span>
                        </button>
                        
                        <button
                          onClick={() => alert('Email alert would be sent to sharmakushal7417@gmail.com')}
                          className="flex items-center space-x-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm transition-colors"
                        >
                          <Mail className="h-4 w-4" />
                          <span>Send Email</span>
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex flex-col space-y-2 ml-4">
                      {!alert.acknowledged && (
                        <button
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-1 rounded text-sm transition-colors"
                        >
                          Acknowledge
                        </button>
                      )}
                      <button
                        onClick={() => dismissAlert(alert.id)}
                        className="bg-slate-600 hover:bg-slate-700 text-white px-3 py-1 rounded text-sm transition-colors"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {criticalAlerts.length > 0 && (
              <div className="mt-6 p-4 bg-red-500/10 border border-red-500 rounded-lg">
                <h4 className="text-red-400 font-medium mb-2">Critical Alert Protocol</h4>
                <p className="text-sm text-slate-300">
                  {criticalAlerts.length} critical threat{criticalAlerts.length !== 1 ? 's' : ''} detected. 
                  Immediate action required. Auto-notifications sent to:
                </p>
                <ul className="text-sm text-slate-400 mt-2 space-y-1">
                  <li>• Cyber Cell Head: 1930</li>
                  <li>• Duty Officer: 1931</li>
                  <li>• Control Room: sharmakushal7417@gmail.com</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};