import React, { useState } from 'react';
import { AlertTriangle, Eye, CheckCircle, ExternalLink, Calendar, MapPin } from 'lucide-react';
import { ThreatData } from '../types';
import { format, formatDistanceToNow } from 'date-fns';

interface ThreatTableProps {
  threats: ThreatData[];
  onMarkResolved: (threatId: string) => void;
}

export const ThreatTable: React.FC<ThreatTableProps> = ({ threats, onMarkResolved }) => {
  const [selectedThreat, setSelectedThreat] = useState<ThreatData | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const totalPages = Math.ceil(threats.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedThreats = threats.slice(startIndex, startIndex + itemsPerPage);

  const getSeverityColor = (severity: number) => {
    if (severity >= 0.8) return 'text-red-400 bg-red-500/10';
    if (severity >= 0.6) return 'text-orange-400 bg-orange-500/10';
    if (severity >= 0.4) return 'text-yellow-400 bg-yellow-500/10';
    return 'text-green-400 bg-green-500/10';
  };

  const getSeverityLabel = (severity: number) => {
    if (severity >= 0.8) return 'Critical';
    if (severity >= 0.6) return 'High';
    if (severity >= 0.4) return 'Medium';
    return 'Low';
  };

  return (
    <>
      <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Threat Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Platform
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Severity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  IPC Section
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {paginatedThreats.map((threat) => (
                <tr key={threat.id} className="hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-white mb-1">
                        {threat.threatType}
                      </div>
                      <div className="text-sm text-slate-400 truncate max-w-xs">
                        {threat.content}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        User: {threat.userId}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      threat.platform === 'Reddit' 
                        ? 'bg-orange-500/10 text-orange-400' 
                        : 'bg-blue-500/10 text-blue-400'
                    }`}>
                      {threat.platform}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className={`h-4 w-4 ${getSeverityColor(threat.severityScore).split(' ')[0]}`} />
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(threat.severityScore)}`}>
                        {getSeverityLabel(threat.severityScore)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-teal-400 font-mono">
                      {threat.ipcSection}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-slate-300">
                      {formatDistanceToNow(threat.timestamp, { addSuffix: true })}
                    </div>
                    <div className="text-xs text-slate-500">
                      {format(threat.timestamp, 'MMM dd, yyyy HH:mm')}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      threat.resolved 
                        ? 'bg-green-500/10 text-green-400' 
                        : 'bg-red-500/10 text-red-400'
                    }`}>
                      {threat.resolved ? 'Resolved' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedThreat(threat)}
                        className="text-slate-400 hover:text-white transition-colors"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {!threat.resolved && (
                        <button
                          onClick={() => onMarkResolved(threat.id)}
                          className="text-green-400 hover:text-green-300 transition-colors"
                          title="Mark as Resolved"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-slate-700 px-6 py-3 flex items-center justify-between">
            <div className="text-sm text-slate-300">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, threats.length)} of {threats.length} results
            </div>
            <div className="flex space-x-1">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 rounded bg-slate-600 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-500 transition-colors"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-1 rounded transition-colors ${
                    currentPage === page 
                      ? 'bg-teal-600 text-white' 
                      : 'bg-slate-600 text-white hover:bg-slate-500'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 rounded bg-slate-600 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-500 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Threat Detail Modal */}
      {selectedThreat && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-slate-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Threat Details</h3>
              <button
                onClick={() => setSelectedThreat(null)}
                className="text-slate-400 hover:text-white text-xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              {/* Threat Overview */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Threat Type
                  </label>
                  <p className="text-white">{selectedThreat.threatType}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Severity Level
                  </label>
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getSeverityColor(selectedThreat.severityScore)}`}>
                      {getSeverityLabel(selectedThreat.severityScore)} ({(selectedThreat.severityScore * 100).toFixed(1)}%)
                    </span>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Content
                </label>
                <div className="bg-slate-700 p-4 rounded-lg">
                  <p className="text-white">{selectedThreat.content}</p>
                </div>
              </div>

              {/* User & Platform Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Platform
                  </label>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      selectedThreat.platform === 'Reddit' 
                        ? 'bg-orange-500/10 text-orange-400' 
                        : 'bg-blue-500/10 text-blue-400'
                    }`}>
                      {selectedThreat.platform}
                    </span>
                    <span className="text-white">{selectedThreat.userId}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Location
                  </label>
                  <div className="flex items-center space-x-1 text-white">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <span>{selectedThreat.location || 'Unknown'}</span>
                  </div>
                </div>
              </div>

              {/* Legal Information */}
              <div className="bg-slate-700 p-4 rounded-lg">
                <h4 className="text-lg font-semibold text-white mb-3">Legal Assessment</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                      Applicable IPC Section
                    </label>
                    <p className="text-teal-400 font-mono text-lg">{selectedThreat.ipcSection}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                      Description
                    </label>
                    <p className="text-white text-sm">{selectedThreat.ipcDescription}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                      Punishment
                    </label>
                    <p className="text-red-400 text-sm">{selectedThreat.punishment}</p>
                  </div>
                </div>
              </div>

              {/* Timestamp */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Detected On
                </label>
                <div className="flex items-center space-x-2 text-white">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span>{format(selectedThreat.timestamp, 'PPPp')}</span>
                  <span className="text-slate-400">
                    ({formatDistanceToNow(selectedThreat.timestamp, { addSuffix: true })})
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-700">
                {!selectedThreat.resolved && (
                  <button
                    onClick={() => {
                      onMarkResolved(selectedThreat.id);
                      setSelectedThreat(null);
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    Mark as Resolved
                  </button>
                )}
                <button
                  onClick={() => setSelectedThreat(null)}
                  className="bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};