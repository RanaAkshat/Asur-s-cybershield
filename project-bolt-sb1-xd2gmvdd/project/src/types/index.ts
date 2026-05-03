export interface ThreatData {
  id: string;
  platform: 'Reddit' | 'Twitter';
  userId: string;
  content: string;
  threatType: 'Cyberbullying' | 'Blackmailing' | 'Identity Threat' | 'Mental Harassment' | 'Sexual Content' | 'Communal Threat' | 'Gender/Racial Abuse' | 'Digital Arrest';
  severityScore: number;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  ipcSection: string;
  ipcDescription: string;
  punishment: string;
  timestamp: Date;
  location?: string;
  resolved: boolean;
}

export interface IPCSection {
  section: string;
  title: string;
  description: string;
  punishment: string;
  category: string;
}

export interface AlertConfig {
  severityThreshold: number;
  keywordAlerts: string[];
  smsEnabled: boolean;
  emailEnabled: boolean;
}

export interface FilterState {
  platform: string;
  severityRange: [number, number];
  threatType: string;
  ipcSection: string;
  dateRange: string;
  resolved: boolean | null;
}

export interface DashboardStats {
  totalThreats: number;
  highSeverityThreats: number;
  resolvedThreats: number;
  platformBreakdown: Record<string, number>;
  threatTypeBreakdown: Record<string, number>;
  ipcSectionBreakdown: Record<string, number>;
  severityTrend: Array<{ date: string; count: number; avgSeverity: number }>;
}