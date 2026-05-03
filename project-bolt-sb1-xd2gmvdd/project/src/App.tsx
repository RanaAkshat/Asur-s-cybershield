import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  BarChart3, 
  Filter,
  Download,
  RefreshCw,
  Wifi,
  WifiOff
} from 'lucide-react';
import { Header } from './components/Header';
import { StatCard } from './components/StatCard';
import { FilterPanel } from './components/FilterPanel';
import { ThreatChart } from './components/ThreatChart';
import { ThreatTable } from './components/ThreatTable';
import { AlertSystem } from './components/AlertSystem';
import { useThreats } from './hooks/useThreats';

function App() {
  const { 
    threats, 
    filters, 
    updateFilters, 
    dashboardStats, 
    markThreatResolved,
    loading,
    error,
    fetchAndAnalyze,
    refreshData
  } = useThreats();
  
  const [showFilters, setShowFilters] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'checking'>('checking');

  // Check API connection
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await fetch('http://localhost:8000/', { 
          method: 'GET',
          timeout: 5000 
        } as any);
        setConnectionStatus(response.ok ? 'connected' : 'disconnected');
      } catch {
        setConnectionStatus('disconnected');
      }
    };

    checkConnection();
    const interval = setInterval(checkConnection, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshData();
    } catch (err) {
      console.error('Error refreshing data:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleFetchNew = async () => {
    setIsFetching(true);
    try {
      const result = await fetchAndAnalyze();
      alert(`Successfully fetched ${result.posts_fetched} posts and detected ${result.threats_detected} threats. ${result.alerts_sent} alerts sent.`);
    } catch (err) {
      alert('Error fetching new data. Please check the backend connection.');
    } finally {
      setIsFetching(false);
    }
  };

  const handleExport = () => {
    const csvContent = threats.map(threat => ({
      ID: threat.id,
      Platform: threat.platform,
      User: threat.userId,
      'Threat Type': threat.threatType,
      'Severity Score': threat.severityScore,
      'IPC Section': threat.ipcSection,
      Content: threat.content.replace(/,/g, ';'),
      Timestamp: threat.timestamp.toISOString(),
      Status: threat.resolved ? 'Resolved' : 'Pending'
    }));

    const csv = [
      Object.keys(csvContent[0] || {}).join(','),
      ...csvContent.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cybershield-threats-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const highSeverityCount = threats.filter(t => t.severityScore >= 0.7 && !t.resolved).length;

  return (
    <div className="min-h-screen bg-slate-900">
      <Header alertCount={highSeverityCount} />
      
      {/* Connection Status Banner */}
      {connectionStatus !== 'connected' && (
        <div className={`px-6 py-2 text-center text-sm font-medium ${
          connectionStatus === 'disconnected' 
            ? 'bg-red-600 text-white' 
            : 'bg-yellow-600 text-white'
        }`}>
          <div className="flex items-center justify-center space-x-2">
            {connectionStatus === 'disconnected' ? (
              <>
                <WifiOff className="h-4 w-4" />
                <span>Backend API disconnected. Please start the backend server.</span>
              </>
            ) : (
              <>
                <Wifi className="h-4 w-4 animate-pulse" />
                <span>Checking connection...</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="px-6 py-2 bg-red-600 text-white text-center text-sm">
          <span>Error: {error}</span>
        </div>
      )}
      
      <main className="p-6 space-y-6">
        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Threats"
            value={dashboardStats.totalThreats}
            icon={Activity}
            color="blue"
            trend={{ value: 12, isPositive: false }}
          />
          <StatCard
            title="High Severity"
            value={dashboardStats.highSeverityThreats}
            icon={AlertTriangle}
            color="red"
            trend={{ value: 8, isPositive: false }}
          />
          <StatCard
            title="Resolved Cases"
            value={dashboardStats.resolvedThreats}
            icon={CheckCircle}
            color="green"
            trend={{ value: 23, isPositive: true }}
          />
          <StatCard
            title="Detection Rate"
            value="94.2%"
            icon={BarChart3}
            color="purple"
            trend={{ value: 3, isPositive: true }}
          />
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <FilterPanel
              filters={filters}
              onFiltersChange={updateFilters}
              isOpen={showFilters}
              onToggle={() => setShowFilters(!showFilters)}
            />
            
            <button
              onClick={handleRefresh}
              disabled={isRefreshing || loading}
              className="flex items-center space-x-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${(isRefreshing || loading) ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              onClick={handleFetchNew}
              disabled={isFetching || connectionStatus !== 'connected'}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              <Activity className={`h-4 w-4 ${isFetching ? 'animate-pulse' : ''}`} />
              <span>{isFetching ? 'Fetching...' : 'Fetch New Data'}</span>
            </button>
          </div>
          
          <button
            onClick={handleExport}
            disabled={threats.length === 0}
            className="flex items-center space-x-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>Export Data</span>
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-8">
            <div className="inline-flex items-center space-x-2 text-slate-400">
              <RefreshCw className="h-5 w-5 animate-spin" />
              <span>Loading threats...</span>
            </div>
          </div>
        )}

        {/* Charts */}
        {!loading && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <ThreatChart
              data={dashboardStats}
              type="pie"
              title="Threat Types Distribution"
            />
            <ThreatChart
              data={dashboardStats}
              type="bar"
              title="Cases by IPC Section"
            />
            <ThreatChart
              data={dashboardStats}
              type="line"
              title="Threat Trends (7 Days)"
            />
          </div>
        )}

        {/* Threat Table */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white">Recent Threats</h2>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-400">
                Showing {threats.length} threats
              </span>
              {connectionStatus === 'connected' && (
                <div className="flex items-center space-x-1 text-green-400 text-sm">
                  <Wifi className="h-4 w-4" />
                  <span>Live Data</span>
                </div>
              )}
            </div>
          </div>
          
          {threats.length === 0 && !loading ? (
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 text-center">
              <AlertTriangle className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">No Threats Detected</h3>
              <p className="text-slate-400 mb-4">
                {connectionStatus === 'connected' 
                  ? 'Click "Fetch New Data" to analyze recent social media posts for threats.'
                  : 'Please start the backend server to fetch and analyze social media data.'
                }
              </p>
              {connectionStatus === 'connected' && (
                <button
                  onClick={handleFetchNew}
                  disabled={isFetching}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isFetching ? 'Fetching...' : 'Fetch New Data'}
                </button>
              )}
            </div>
          ) : (
            <ThreatTable
              threats={threats}
              onMarkResolved={markThreatResolved}
            />
          )}
        </div>
      </main>

      {/* Alert System */}
      <AlertSystem
        threats={threats}
        severityThreshold={0.7}
      />
    </div>
  );
}

export default App;