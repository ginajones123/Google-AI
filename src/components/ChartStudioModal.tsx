import React, { useState } from 'react';
import {
  X,
  Plus,
  Save,
  BarChart3,
  Sliders,
  LineChart as LineIcon,
  PieChart as PieIcon,
  Activity,
  Layers,
  Sparkles,
} from 'lucide-react';
import {
  ChartConfig,
  ChartType,
  ColumnProfile,
  AggregationType,
  DateGroupingType,
  ValueFormat,
} from '../types';
import { formatColumnTitle, detectValueFormat } from '../utils/dashboardAutoGenerator';

interface ChartStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveChart: (chart: ChartConfig) => void;
  columns: ColumnProfile[];
  initialConfig?: ChartConfig | null;
}

const CHART_TYPE_OPTIONS: { type: ChartType; label: string; icon: any }[] = [
  { type: 'bar', label: 'Bar Chart', icon: BarChart3 },
  { type: 'horizontal-bar', label: 'Horizontal Bar', icon: BarChart3 },
  { type: 'line', label: 'Line Trend', icon: LineIcon },
  { type: 'area', label: 'Area Fill', icon: LineIcon },
  { type: 'donut', label: 'Donut', icon: PieIcon },
  { type: 'pie', label: 'Pie Chart', icon: PieIcon },
  { type: 'composed', label: 'Composed (Bar+Line)', icon: Activity },
  { type: 'scatter', label: 'Scatter Correlation', icon: Sparkles },
  { type: 'histogram', label: 'Histogram', icon: Layers },
];

export const ChartStudioModal: React.FC<ChartStudioModalProps> = ({
  isOpen,
  onClose,
  onSaveChart,
  columns,
  initialConfig,
}) => {
  const numericCols = columns.filter((c) => c.type === 'numeric' && !c.isIdOrKey);
  const categoricalCols = columns.filter((c) => c.type !== 'numeric' || c.stats.distinctCount <= 30);
  const allCols = columns;

  const defaultX = categoricalCols[0]?.name || columns[0]?.name || '';
  const defaultY = numericCols[0]?.name || columns[0]?.name || '';

  const [title, setTitle] = useState(
    initialConfig?.title ||
      `${formatColumnTitle(defaultY)} by ${formatColumnTitle(defaultX)}`
  );
  const [description, setDescription] = useState(initialConfig?.description || '');
  const [type, setType] = useState<ChartType>(initialConfig?.type || 'bar');
  const [xAxis, setXAxis] = useState(initialConfig?.xAxis || defaultX);
  const [yAxis, setYAxis] = useState<string>(
    Array.isArray(initialConfig?.yAxis) ? initialConfig?.yAxis[0] : initialConfig?.yAxis || defaultY
  );
  const [secondaryY, setSecondaryY] = useState<string>(
    Array.isArray(initialConfig?.yAxis) && initialConfig.yAxis[1] ? initialConfig.yAxis[1] : ''
  );
  const [aggregation, setAggregation] = useState<AggregationType>(
    initialConfig?.aggregation || 'sum'
  );
  const [dateGrouping, setDateGrouping] = useState<DateGroupingType>(
    initialConfig?.dateGrouping || 'month'
  );
  const [sort, setSort] = useState<'asc' | 'desc' | 'alpha' | 'none'>(
    initialConfig?.sort || 'desc'
  );
  const [topN, setTopN] = useState<number>(initialConfig?.topN || 10);
  const [span, setSpan] = useState<'full' | 'half'>(initialConfig?.span === 'full' ? 'full' : 'half');
  const [valueFormat, setValueFormat] = useState<ValueFormat>(
    initialConfig?.valueFormat || detectValueFormat(yAxis)
  );

  if (!isOpen) return null;

  const handleXAxisChange = (newX: string) => {
    setXAxis(newX);
    if (!initialConfig) {
      setTitle(`${formatColumnTitle(yAxis)} by ${formatColumnTitle(newX)}`);
    }
  };

  const handleYAxisChange = (newY: string) => {
    setYAxis(newY);
    setValueFormat(detectValueFormat(newY));
    if (!initialConfig) {
      setTitle(`${formatColumnTitle(newY)} by ${formatColumnTitle(xAxis)}`);
    }
  };

  const handleSave = () => {
    const finalYAxis = type === 'composed' && secondaryY ? [yAxis, secondaryY] : yAxis;
    const newConfig: ChartConfig = {
      id: initialConfig?.id || `chart-custom-${Date.now()}`,
      title: title.trim() || `${yAxis} by ${xAxis}`,
      description: description.trim() || undefined,
      type,
      xAxis,
      yAxis: finalYAxis,
      aggregation,
      dateGrouping: isDateX ? dateGrouping : undefined,
      sort,
      topN: topN > 0 ? topN : undefined,
      span,
      valueFormat,
    };
    onSaveChart(newConfig);
    onClose();
  };

  const selectedXCol = columns.find((c) => c.name === xAxis);
  const isDateX = selectedXCol?.type === 'date';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-xl w-full overflow-hidden transition-all">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {initialConfig ? 'Edit Chart Widget' : 'Custom Chart Studio'}
              </h2>
              <p className="text-xs text-slate-500">
                Customize dimensions, aggregation formulas, and chart aesthetics
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body / Settings */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Chart Type Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Select Chart Visualization
            </label>
            <div className="grid grid-cols-3 gap-2">
              {CHART_TYPE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const isSelected = type === opt.type;
                return (
                  <button
                    key={opt.type}
                    type="button"
                    onClick={() => setType(opt.type)}
                    className={`flex items-center space-x-2 p-2.5 rounded-lg border text-xs font-semibold transition-all ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 text-blue-700 shadow-2xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title & Description */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Chart Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none bg-slate-50/50 focus:bg-white transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Subtitle / Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional context note"
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none bg-slate-50/50 focus:bg-white transition-colors"
              />
            </div>
          </div>

          {/* Dimension (X-Axis) and Metric (Y-Axis) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                X-Axis Dimension
              </label>
              <select
                value={xAxis}
                onChange={(e) => handleXAxisChange(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              >
                {allCols.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Y-Axis Metric
              </label>
              <select
                value={yAxis}
                onChange={(e) => handleYAxisChange(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              >
                {allCols.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Secondary Metric for Composed Chart */}
          {type === 'composed' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Secondary Metric (Line overlay)
              </label>
              <select
                value={secondaryY}
                onChange={(e) => setSecondaryY(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              >
                <option value="">None</option>
                {numericCols.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Aggregation and Date Binning */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Aggregation Function
              </label>
              <select
                value={aggregation}
                onChange={(e) => setAggregation(e.target.value as AggregationType)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              >
                <option value="sum">Sum (Total)</option>
                <option value="mean">Average (Mean)</option>
                <option value="median">Median</option>
                <option value="count">Count of Records</option>
                <option value="min">Minimum</option>
                <option value="max">Maximum</option>
              </select>
            </div>

            {isDateX ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Date Binning / Grouping
                </label>
                <select
                  value={dateGrouping}
                  onChange={(e) => setDateGrouping(e.target.value as DateGroupingType)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                >
                  <option value="day">Daily</option>
                  <option value="week">Weekly</option>
                  <option value="month">Monthly</option>
                  <option value="quarter">Quarterly</option>
                  <option value="year">Yearly</option>
                  <option value="raw">Raw Timestamps</option>
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Sort Order
                </label>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as any)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                >
                  <option value="desc">Descending (Highest First)</option>
                  <option value="asc">Ascending (Lowest First)</option>
                  <option value="alpha">Alphabetical</option>
                  <option value="none">Original Order</option>
                </select>
              </div>
            )}
          </div>

          {/* Formatting & Layout Span */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Value Formatting
              </label>
              <select
                value={valueFormat}
                onChange={(e) => setValueFormat(e.target.value as ValueFormat)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              >
                <option value="number">Number (1,234)</option>
                <option value="currency">Currency ($1,234)</option>
                <option value="percent">Percentage (45.2%)</option>
                <option value="compact">Compact (1.2k / 1.5M)</option>
                <option value="raw">Raw / Exact</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Limit Top Categories
              </label>
              <select
                value={topN}
                onChange={(e) => setTopN(Number(e.target.value))}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              >
                <option value="5">Top 5</option>
                <option value="10">Top 10</option>
                <option value="20">Top 20</option>
                <option value="0">All (No Limit)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Card Width
              </label>
              <select
                value={span}
                onChange={(e) => setSpan(e.target.value as any)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              >
                <option value="half">Half Width (1 Col)</option>
                <option value="full">Full Width (2 Col)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-slate-600 hover:text-slate-800 px-3 py-1.5"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center px-4 py-2 text-xs font-semibold rounded-lg text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
          >
            <Save className="w-3.5 h-3.5 mr-1.5" />
            {initialConfig ? 'Save Changes' : 'Add to Dashboard'}
          </button>
        </div>
      </div>
    </div>
  );
};
