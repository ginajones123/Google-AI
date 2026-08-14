import React from 'react';
import {
  BarChart3,
  Upload,
  Sparkles,
  Table,
  SlidersHorizontal,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  Database,
  Grid,
  TrendingUp,
} from 'lucide-react';
import { ParsedDataset } from '../types';

interface NavbarProps {
  dataset: ParsedDataset | null;
  activeTab: 'dashboard' | 'table' | 'profiler' | 'correlations' | 'ai';
  setActiveTab: (tab: 'dashboard' | 'table' | 'profiler' | 'correlations' | 'ai') => void;
  onOpenUpload: () => void;
  onOpenAddChart: () => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
  filteredRowCount: number;
  onExportFilteredCSV: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  dataset,
  activeTab,
  setActiveTab,
  onOpenUpload,
  onOpenAddChart,
  onResetFilters,
  hasActiveFilters,
  filteredRowCount,
  onExportFilteredCSV,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-2xs">
      {/* Top Banner Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Dataset Info */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs font-bold">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-slate-900 text-base tracking-tight">
                  Interactive CSV Dashboard
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                  Studio
                </span>
              </div>
              {dataset && (
                <div className="flex items-center space-x-2 text-xs text-slate-500">
                  <span className="font-medium text-slate-700 truncate max-w-[160px] sm:max-w-[240px]">
                    {dataset.meta.fileName}
                  </span>
                  <span>•</span>
                  <span>
                    {hasActiveFilters ? (
                      <span className="text-blue-600 font-semibold">
                        {filteredRowCount.toLocaleString()} / {dataset.meta.rowCount.toLocaleString()} rows
                      </span>
                    ) : (
                      `${dataset.meta.rowCount.toLocaleString()} rows`
                    )}
                  </span>
                  <span>•</span>
                  <span>{dataset.meta.columnCount} columns</span>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {dataset && (
              <>
                <button
                  id="btn-add-chart"
                  onClick={onOpenAddChart}
                  className="hidden md:inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-2xs transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
                  Add Custom Chart
                </button>

                <button
                  id="btn-export-csv"
                  onClick={onExportFilteredCSV}
                  title="Export currently filtered data to CSV"
                  className="hidden sm:inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-2xs transition-colors"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
                  Export Data
                </button>
              </>
            )}

            <button
              id="btn-load-csv"
              onClick={onOpenUpload}
              className="inline-flex items-center px-3.5 py-1.5 text-xs font-semibold rounded-lg text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
            >
              <Upload className="w-3.5 h-3.5 mr-1.5" />
              {dataset ? 'Change CSV' : 'Upload CSV'}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      {dataset && (
        <div className="border-t border-slate-200/80 bg-slate-50/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex space-x-1 sm:space-x-2 overflow-x-auto py-1.5 scrollbar-none" aria-label="Tabs">
              <button
                id="tab-dashboard"
                onClick={() => setActiveTab('dashboard')}
                className={`inline-flex items-center px-3 py-1.5 text-xs rounded-md whitespace-nowrap transition-colors ${
                  activeTab === 'dashboard'
                    ? 'bg-white text-blue-700 shadow-2xs border border-slate-200 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 font-medium'
                }`}
              >
                <Grid className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
                Interactive Dashboard
              </button>

              <button
                id="tab-table"
                onClick={() => setActiveTab('table')}
                className={`inline-flex items-center px-3 py-1.5 text-xs rounded-md whitespace-nowrap transition-colors ${
                  activeTab === 'table'
                    ? 'bg-white text-blue-700 shadow-2xs border border-slate-200 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 font-medium'
                }`}
              >
                <Table className="w-3.5 h-3.5 mr-1.5 text-slate-600" />
                Data Explorer
                {hasActiveFilters && (
                  <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-700 text-[10px] font-semibold">
                    Filtered
                  </span>
                )}
              </button>

              <button
                id="tab-profiler"
                onClick={() => setActiveTab('profiler')}
                className={`inline-flex items-center px-3 py-1.5 text-xs rounded-md whitespace-nowrap transition-colors ${
                  activeTab === 'profiler'
                    ? 'bg-white text-blue-700 shadow-2xs border border-slate-200 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 font-medium'
                }`}
              >
                <Database className="w-3.5 h-3.5 mr-1.5 text-slate-600" />
                Column Statistics & Quality
              </button>

              <button
                id="tab-correlations"
                onClick={() => setActiveTab('correlations')}
                className={`inline-flex items-center px-3 py-1.5 text-xs rounded-md whitespace-nowrap transition-colors ${
                  activeTab === 'correlations'
                    ? 'bg-white text-blue-700 shadow-2xs border border-slate-200 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 font-medium'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5 mr-1.5 text-slate-600" />
                Correlation Matrix
              </button>

              <button
                id="tab-ai-analyst"
                onClick={() => setActiveTab('ai')}
                className={`inline-flex items-center px-3 py-1.5 text-xs rounded-md whitespace-nowrap transition-colors ${
                  activeTab === 'ai'
                    ? 'bg-white text-blue-700 shadow-2xs border border-slate-200 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 font-medium'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
                AI Intelligence & Q&A
              </button>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
};
