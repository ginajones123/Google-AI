import React from 'react';
import {
  Database,
  BarChart,
  Hash,
  Calendar,
  Layers,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react';
import { ColumnProfile, ColumnType } from '../types';
import { formatValue } from '../utils/dataTransform';

interface ColumnStatsDrawerProps {
  columns: ColumnProfile[];
  totalRows: number;
}

export const ColumnStatsDrawer: React.FC<ColumnStatsDrawerProps> = ({
  columns,
  totalRows,
}) => {
  const getQualityBadge = (nullCount: number) => {
    const completeness = totalRows > 0 ? ((totalRows - nullCount) / totalRows) * 100 : 100;
    if (completeness === 100) {
      return (
        <span className="inline-flex items-center text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
          <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
          100% Complete
        </span>
      );
    }
    if (completeness >= 90) {
      return (
        <span className="inline-flex items-center text-[10px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
          <AlertTriangle className="w-3 h-3 mr-1 text-amber-600" />
          {completeness.toFixed(1)}% ({nullCount} missing)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center text-[10px] font-medium text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
        <AlertTriangle className="w-3 h-3 mr-1 text-rose-600" />
        {completeness.toFixed(1)}% ({nullCount} missing)
      </span>
    );
  };

  const getTypeIcon = (type: ColumnType) => {
    switch (type) {
      case 'numeric':
        return <Hash className="w-4 h-4 text-blue-600" />;
      case 'date':
        return <Calendar className="w-4 h-4 text-blue-600" />;
      case 'categorical':
      case 'boolean':
        return <Layers className="w-4 h-4 text-blue-600" />;
      default:
        return <Database className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Column Profiles & Statistical Metrics
          </h2>
          <p className="text-xs text-slate-500">
            Comprehensive distributions, data quality checks, and mathematical summary metrics for {columns.length} columns
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {columns.map((col) => {
          const { stats } = col;
          return (
            <div
              key={col.name}
              className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col justify-between"
            >
              {/* Header */}
              <div>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                      {getTypeIcon(col.type)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <span className="text-sm font-bold text-slate-900">
                          {col.name}
                        </span>
                        {col.isIdOrKey && (
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-50 text-amber-700 border border-amber-200">
                            ID/Key
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                        {col.type}
                      </span>
                    </div>
                  </div>

                  {getQualityBadge(stats.nullCount)}
                </div>

                {/* Body: Depending on Type */}
                {col.type === 'numeric' && (
                  <div className="mt-3 space-y-2 text-xs">
                    <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200/60 font-mono">
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">MEAN</div>
                        <div className="font-bold text-slate-800 truncate">
                          {stats.mean !== undefined ? formatValue(stats.mean, 'compact') : 'N/A'}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">MEDIAN</div>
                        <div className="font-bold text-slate-800 truncate">
                          {stats.median !== undefined ? formatValue(stats.median, 'compact') : 'N/A'}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">STD DEV</div>
                        <div className="font-bold text-slate-800 truncate">
                          {stats.stdDev !== undefined ? formatValue(stats.stdDev, 'compact') : 'N/A'}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-1 text-[11px] pt-1">
                      <div className="text-slate-500">
                        Min: <span className="font-semibold text-slate-800 font-mono">{stats.min?.toLocaleString()}</span>
                      </div>
                      <div className="text-slate-500">
                        Q1: <span className="font-semibold text-slate-800 font-mono">{stats.q1?.toLocaleString()}</span>
                      </div>
                      <div className="text-slate-500">
                        Q3: <span className="font-semibold text-slate-800 font-mono">{stats.q3?.toLocaleString()}</span>
                      </div>
                      <div className="text-slate-500">
                        Max: <span className="font-semibold text-slate-800 font-mono">{stats.max?.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                )}

                {(col.type === 'categorical' || col.type === 'boolean' || col.type === 'text') && (
                  <div className="mt-3 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                      <span>Top Frequency Categories:</span>
                      <span className="font-semibold text-slate-700">
                        {stats.distinctCount} distinct values
                      </span>
                    </div>

                    {stats.topCategories && stats.topCategories.length > 0 ? (
                      <div className="space-y-1.5">
                        {stats.topCategories.slice(0, 4).map((cat) => (
                          <div key={cat.value} className="space-y-0.5">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="truncate max-w-[200px] text-slate-700 font-medium">
                                {cat.value || '(Empty)'}
                              </span>
                              <span className="text-slate-500 font-mono text-[10px]">
                                {cat.count} ({cat.percentage.toFixed(1)}%)
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-600 rounded-full"
                                style={{ width: `${Math.max(3, cat.percentage)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-400 italic">
                        High unique cardinality string values.
                      </div>
                    )}
                  </div>
                )}

                {col.type === 'date' && (
                  <div className="mt-3 space-y-2 text-xs">
                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/60 flex items-center justify-between">
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">EARLIEST</div>
                        <div className="font-bold text-slate-800 font-mono">
                          {stats.earliestDate || 'N/A'}
                        </div>
                      </div>
                      <div className="text-slate-300">→</div>
                      <div className="text-right">
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">LATEST</div>
                        <div className="font-bold text-slate-800 font-mono">
                          {stats.latestDate || 'N/A'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Sample preview */}
              <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 flex items-center space-x-1">
                <span className="text-slate-400 shrink-0 font-medium">Sample:</span>
                <span className="font-mono text-slate-600 truncate">
                  {col.sampleValues.slice(0, 3).map(String).join(' , ')}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
