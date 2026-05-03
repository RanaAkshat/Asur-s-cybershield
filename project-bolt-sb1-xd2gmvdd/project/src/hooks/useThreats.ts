import { useState, useEffect, useMemo } from 'react';
import { ThreatData, FilterState, DashboardStats } from '../types';
import { format, subDays, isAfter, isBefore } from 'date-fns';

const API_BASE_URL = 'http://localhost:8000';

export const useThreats = () => {
  const [threats, setThreats] = useState<ThreatData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    platform: 'all',
    severityRange: [0, 1],
    threatType: 'all',
    ipcSection: 'all',
    dateRange: 'all',
    resolved: null
  });

  // Fetch threats from API
  const fetchThreats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams();
      if (filters.platform !== 'all') params.append('platform', filters.platform);
      if (filters.threatType !== 'all') params.append('threat_type', filters.threatType);
      if (filters.resolved !== null) params.append('resolved', filters.resolved.toString());
      params.append('severity_min', filters.severityRange[0].toString());
      params.append('severity_max', filters.severityRange[1].toString());
      params.append('limit', '100');

      const response = await fetch(`${API_BASE_URL}/threats?${params}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Transform API data to match frontend interface
      const transformedThreats = data.map((threat: any) => ({
        ...threat,
        timestamp: new Date(threat.timestamp)
      }));
      
      setThreats(transformedThreats);
    } catch (err) {
      console.error('Error fetching threats:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch threats');
      setThreats([]); // Fallback to empty array
    } finally {
      setLoading(false);
    }
  };

  // Fetch and analyze new posts
  const fetchAndAnalyze = async (options?: {
    redditSubreddits?: string[];
    twitterKeywords?: string[];
    limitPerPlatform?: number;
  }) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_BASE_URL}/fetch-and-analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reddit_subreddits: options?.redditSubreddits || ['india', 'delhi', 'chandigarh'],
          twitter_keywords: options?.twitterKeywords || ['#cybercrime', '#harassment', '#India'],
          limit_per_platform: options?.limitPerPlatform || 25
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('Fetch and analyze result:', result);
      
      // Refresh threats after analysis
      await fetchThreats();
      
      return result;
    } catch (err) {
      console.error('Error fetching and analyzing:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch and analyze posts');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Get dashboard stats
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    totalThreats: 0,
    highSeverityThreats: 0,
    resolvedThreats: 0,
    platformBreakdown: {},
    threatTypeBreakdown: {},
    ipcSectionBreakdown: {},
    severityTrend: []
  });

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard-stats`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const stats = await response.json();
      setDashboardStats(stats);
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
      // Use calculated stats from current threats as fallback
      const calculatedStats = calculateStatsFromThreats(threats);
      setDashboardStats(calculatedStats);
    }
  };

  // Calculate stats from current threats (fallback)
  const calculateStatsFromThreats = (threatList: ThreatData[]): DashboardStats => {
    const totalThreats = threatList.length;
    const highSeverityThreats = threatList.filter(t => t.severityScore >= 0.7).length;
    const resolvedThreats = threatList.filter(t => t.resolved).length;

    const platformBreakdown = threatList.reduce((acc, threat) => {
      acc[threat.platform] = (acc[threat.platform] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const threatTypeBreakdown = threatList.reduce((acc, threat) => {
      acc[threat.threatType] = (acc[threat.threatType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const ipcSectionBreakdown = threatList.reduce((acc, threat) => {
      acc[threat.ipcSection] = (acc[threat.ipcSection] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Generate severity trend for the last 7 days
    const severityTrend = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      const dayThreats = threatList.filter(threat => 
        format(threat.timestamp, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
      );
      
      return {
        date: format(date, 'MMM dd'),
        count: dayThreats.length,
        avgSeverity: dayThreats.length > 0 
          ? dayThreats.reduce((sum, t) => sum + t.severityScore, 0) / dayThreats.length 
          : 0
      };
    });

    return {
      totalThreats,
      highSeverityThreats,
      resolvedThreats,
      platformBreakdown,
      threatTypeBreakdown,
      ipcSectionBreakdown,
      severityTrend
    };
  };

  // Mark threat as resolved
  const markThreatResolved = async (threatId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/threats/${threatId}/resolve`, {
        method: 'PUT',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      // Update local state
      setThreats(prev => prev.map(threat => 
        threat.id === threatId ? { ...threat, resolved: true } : threat
      ));
      
      // Refresh dashboard stats
      await fetchDashboardStats();
    } catch (err) {
      console.error('Error marking threat as resolved:', err);
      // Fallback to local state update
      setThreats(prev => prev.map(threat => 
        threat.id === threatId ? { ...threat, resolved: true } : threat
      ));
    }
  };

  const updateFilters = (newFilters: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  // Initial data fetch
  useEffect(() => {
    fetchThreats();
    fetchDashboardStats();
  }, []);

  // Refetch when filters change
  useEffect(() => {
    fetchThreats();
  }, [filters]);

  // Refresh dashboard stats when threats change
  useEffect(() => {
    fetchDashboardStats();
  }, [threats]);

  return {
    threats,
    filters,
    updateFilters,
    dashboardStats,
    markThreatResolved,
    loading,
    error,
    fetchAndAnalyze,
    refreshData: fetchThreats
  };
};