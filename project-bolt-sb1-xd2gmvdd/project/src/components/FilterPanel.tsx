import React from 'react';
import { Filter, X } from 'lucide-react';
import { FilterState } from '../types';
import { ipcSections } from '../data/mockData';

interface FilterPanelProps {
  filters: FilterState;
  onFiltersChange: (filters: Partial<FilterState>) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({ 
  filters, 
  onFiltersChange, 
  isOpen, 
  onToggle 
}) => {
  const threatTypes = [
    'Cyberbullying', 'Blackmailing', 'Identity Threat', 'Mental Harassment',
    'Sexual Content', 'Communal Threat', 'Gender/Racial Abuse', 'Digital Arrest'
  ];

  return (
    <>
      <button
        onClick={onToggle}
        className="flex items-center space-x-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors"
      >
        <Filter className="h-4 w-4" />
        <span>Filters</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-slate-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Filter Threats</h3>
              <button
                onClick={onToggle}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Platform Filter */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Platform
                </label>
                <select
                  value={filters.platform}
                  onChange={(e) => onFiltersChange({ platform: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                >
                  <option value="all">All Platforms</option>
                  <option value="Reddit">Reddit</option>
                  <option value="Twitter">Twitter</option>
                </select>
              </div>

              {/* Threat Type Filter */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Threat Type
                </label>
                <select
                  value={filters.threatType}
                  onChange={(e) => onFiltersChange({ threatType: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                >
                  <option value="all">All Types</option>
                  {threatTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              {/* IPC Section Filter */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  IPC Section
                </label>
                <select
                  value={filters.ipcSection}
                  onChange={(e) => onFiltersChange({ ipcSection: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                >
                  <option value="all">All Sections</option>
                  {ipcSections.map(section => (
                    <option key={section.section} value={section.section}>
                      {section.section} - {section.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Range Filter */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Date Range
                </label>
                <select
                  value={filters.dateRange}
                  onChange={(e) => onFiltersChange({ dateRange: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">Last 7 Days</option>
                  <option value="month">Last 30 Days</option>
                </select>
              </div>

              {/* Severity Range */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Severity Range: {(filters.severityRange[0] * 100).toFixed(0)}% - {(filters.severityRange[1] * 100).toFixed(0)}%
                </label>
                <div className="flex space-x-4">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={filters.severityRange[0]}
                    onChange={(e) => onFiltersChange({ 
                      severityRange: [parseFloat(e.target.value), filters.severityRange[1]] 
                    })}
                    className="flex-1 accent-teal-500"
                  />
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={filters.severityRange[1]}
                    onChange={(e) => onFiltersChange({ 
                      severityRange: [filters.severityRange[0], parseFloat(e.target.value)] 
                    })}
                    className="flex-1 accent-teal-500"
                  />
                </div>
              </div>

              {/* Resolution Status */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Resolution Status
                </label>
                <div className="flex space-x-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="resolved"
                      checked={filters.resolved === null}
                      onChange={() => onFiltersChange({ resolved: null })}
                      className="mr-2 accent-teal-500"
                    />
                    <span className="text-white">All</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="resolved"
                      checked={filters.resolved === false}
                      onChange={() => onFiltersChange({ resolved: false })}
                      className="mr-2 accent-teal-500"
                    />
                    <span className="text-white">Pending</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="resolved"
                      checked={filters.resolved === true}
                      onChange={() => onFiltersChange({ resolved: true })}
                      className="mr-2 accent-teal-500"
                    />
                    <span className="text-white">Resolved</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => onFiltersChange({
                  platform: 'all',
                  severityRange: [0, 1],
                  threatType: 'all',
                  ipcSection: 'all',
                  dateRange: 'all',
                  resolved: null
                })}
                className="px-4 py-2 text-slate-300 hover:text-white transition-colors"
              >
                Reset Filters
              </button>
              <button
                onClick={onToggle}
                className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-lg transition-colors"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};