import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ComposedChart,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts';
import {
  Maximize2,
  Minimize2,
  Download,
  Trash2,
  Sliders,
  BarChart2,
  LineChart as LineIcon,
  PieChart as PieIcon,
  Layers,
  Sparkles,
} from 'lucide-react';
import { ChartConfig, ValueFormat } from '../types';
import { prepareChartData, formatValue } from '../utils/dataTransform';

interface ChartRendererProps {
  config: ChartConfig;
  rows: Record<string, any>[];
  onEdit?: (config: ChartConfig) => void;
  onDelete?: (id: string) => void;
}

const DEFAULT_PALETTE = [
  '#2563eb', // Corporate Blue 600
  '#0ea5e9', // Sky 500
  '#10b981', // Emerald 500
  '#f59e0b', // Amber 500
  '#6366f1', // Indigo 500
  '#64748b', // Slate 500
  '#06b6d4', // Cyan 500
  '#8b5cf6', // Violet 500
  '#14b8a6', // Teal 500
  '#f43f5e', // Rose 500
];

export const ChartRenderer: React.FC<ChartRendererProps> = ({
  config,
  rows,
  onEdit,
  onDelete,
}) => {
  const [chartType, setChartType] = useState(config.type);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const activeConfig: ChartConfig = {
    ...config,
    type: chartType,
  };

  const chartData = prepareChartData(rows, activeConfig);
  const yCols = Array.isArray(config.yAxis) ? config.yAxis : [config.yAxis];
  const palette = config.colorPalette || DEFAULT_PALETTE;

  // Custom tooltip formatter
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/95 text-white p-3 rounded-xl shadow-xl border border-slate-700 text-xs backdrop-blur-xs">
          <div className="font-semibold text-slate-200 mb-1 border-b border-slate-800 pb-1">
            {label || payload[0]?.payload?.[config.xAxis] || payload[0]?.payload?.name}
          </div>
          <div className="space-y-1">
            {payload.map((entry: any, index: number) => {
              const val = entry.value;
              const formatted = formatValue(val, config.valueFormat || 'number');
              return (
                <div key={`tooltip-${index}`} className="flex items-center justify-between space-x-4">
                  <span className="flex items-center space-x-1.5 text-slate-300">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: entry.color || entry.fill }}
                    />
                    <span className="font-medium">{entry.name || 'Value'}:</span>
                  </span>
                  <span className="font-bold text-white font-mono">{formatted}</span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    return null;
  };

  const handleExportCSV = () => {
    if (!chartData.length) return;
    const headers = Object.keys(chartData[0]).filter((h) => !h.startsWith('_'));
    const csvRows = [
      headers.join(','),
      ...chartData.map((row) =>
        headers.map((h) => `"${String(row[h] ?? '').replace(/"/g, '""')}"`).join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${config.title.toLowerCase().replace(/\s+/g, '-')}-data.csv`;
    link.click();
  };

  const renderChartGraphic = () => {
    if (!chartData.length) {
      return (
        <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-xs">
          <Layers className="w-8 h-8 mb-2 opacity-40" />
          <span>No data points match current filter criteria.</span>
        </div>
      );
    }

    const chartHeight = isFullscreen ? 500 : 280;

    switch (chartType) {
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey={config.xAxis}
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                angle={chartData.length > 8 ? -25 : 0}
                textAnchor={chartData.length > 8 ? 'end' : 'middle'}
              />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => formatValue(v, 'compact')}
              />
              <Tooltip content={<CustomTooltip />} />
              {yCols.length > 1 && <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />}
              {yCols.map((col, idx) => (
                <Line
                  key={col}
                  type="monotone"
                  dataKey={col}
                  stroke={palette[idx % palette.length]}
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: palette[idx % palette.length] }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        );

      case 'area':
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 25 }}>
              <defs>
                {yCols.map((col, idx) => (
                  <linearGradient
                    key={`grad-${col}`}
                    id={`area-grad-${config.id}-${idx}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor={palette[idx % palette.length]} stopOpacity={0.4} />
                    <stop offset="95%" stopColor={palette[idx % palette.length]} stopOpacity={0.0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey={config.xAxis}
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                angle={chartData.length > 8 ? -25 : 0}
                textAnchor={chartData.length > 8 ? 'end' : 'middle'}
              />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => formatValue(v, 'compact')}
              />
              <Tooltip content={<CustomTooltip />} />
              {yCols.length > 1 && <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />}
              {yCols.map((col, idx) => (
                <Area
                  key={col}
                  type="monotone"
                  dataKey={col}
                  stroke={palette[idx % palette.length]}
                  strokeWidth={2}
                  fill={`url(#area-grad-${config.id}-${idx})`}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'horizontal-bar':
        return (
          <ResponsiveContainer width="100%" height={Math.max(chartHeight, chartData.length * 32)}>
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 10, right: 20, left: 40, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
              <XAxis
                type="number"
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => formatValue(v, 'compact')}
              />
              <YAxis
                type="category"
                dataKey={config.xAxis}
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                width={80}
              />
              <Tooltip content={<CustomTooltip />} />
              {yCols.map((col, idx) => (
                <Bar
                  key={col}
                  dataKey={col}
                  fill={palette[idx % palette.length]}
                  radius={[0, 6, 6, 0]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );

      case 'pie':
      case 'donut': {
        const pieYCol = yCols[0] || 'count';
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
              <Pie
                data={chartData}
                dataKey={pieYCol}
                nameKey={config.xAxis}
                cx="50%"
                cy="50%"
                innerRadius={chartType === 'donut' ? 60 : 0}
                outerRadius={95}
                paddingAngle={chartType === 'donut' ? 3 : 0}
              >
                {chartData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={palette[index % palette.length]}
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        );
      }

      case 'composed':
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey={config.xAxis}
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                angle={chartData.length > 8 ? -25 : 0}
                textAnchor={chartData.length > 8 ? 'end' : 'middle'}
              />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => formatValue(v, 'compact')}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              {yCols[0] && (
                <Bar
                  dataKey={yCols[0]}
                  fill={palette[0]}
                  radius={[6, 6, 0, 0]}
                />
              )}
              {yCols[1] && (
                <Line
                  type="monotone"
                  dataKey={yCols[1]}
                  stroke={palette[1]}
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        );

      case 'scatter':
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <ScatterChart margin={{ top: 10, right: 10, left: 10, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                type="number"
                dataKey="x"
                name={config.xAxis}
                stroke="#64748b"
                fontSize={11}
                tickFormatter={(v) => formatValue(v, 'compact')}
              />
              <YAxis
                type="number"
                dataKey="y"
                name={yCols[0]}
                stroke="#64748b"
                fontSize={11}
                tickFormatter={(v) => formatValue(v, 'compact')}
              />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                content={({ active, payload }: any) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white p-2.5 rounded-xl text-xs">
                        <div className="font-semibold text-slate-200 mb-1">{data.name}</div>
                        <div>
                          {config.xAxis}: {formatValue(data.x, 'number')}
                        </div>
                        <div>
                          {yCols[0]}: {formatValue(data.y, config.valueFormat || 'number')}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Scatter name="Points" data={chartData} fill={palette[0]} />
            </ScatterChart>
          </ResponsiveContainer>
        );

      case 'histogram':
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey={config.xAxis}
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                angle={chartData.length > 5 ? -20 : 0}
                textAnchor={chartData.length > 5 ? 'end' : 'middle'}
              />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill={palette[0]} radius={[6, 6, 0, 0]} name="Frequency Count" />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'bar':
      default:
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey={config.xAxis}
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                angle={chartData.length > 6 ? -25 : 0}
                textAnchor={chartData.length > 6 ? 'end' : 'middle'}
              />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => formatValue(v, 'compact')}
              />
              <Tooltip content={<CustomTooltip />} />
              {yCols.length > 1 && <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />}
              {yCols.map((col, idx) => (
                <Bar
                  key={col}
                  dataKey={col}
                  fill={palette[idx % palette.length]}
                  radius={[6, 6, 0, 0]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );
    }
  };

  const containerClasses = isFullscreen
    ? 'fixed inset-4 sm:inset-10 z-50 bg-white rounded-xl p-6 shadow-2xl border border-slate-200 flex flex-col justify-between'
    : `bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs transition-all ${
        config.span === 'full' ? 'col-span-1 lg:col-span-2' : 'col-span-1'
      }`;

  return (
    <>
      {isFullscreen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs"
          onClick={() => setIsFullscreen(false)}
        />
      )}

      <div className={containerClasses}>
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="pr-2">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              {config.title}
            </h3>
            {config.description && (
              <p className="text-xs text-slate-500 mt-0.5">{config.description}</p>
            )}
          </div>

          {/* Quick Chart Type Switcher & Controls */}
          <div className="flex items-center space-x-1 shrink-0">
            {/* Type Switcher Buttons */}
            <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200/60">
              <button
                onClick={() => setChartType('bar')}
                title="Bar Chart"
                className={`p-1 rounded-md transition-colors ${
                  chartType === 'bar' || chartType === 'horizontal-bar'
                    ? 'bg-white shadow-2xs text-blue-600 font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setChartType('line')}
                title="Line Trend"
                className={`p-1 rounded-md transition-colors ${
                  chartType === 'line' || chartType === 'area'
                    ? 'bg-white shadow-2xs text-blue-600 font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <LineIcon className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setChartType('donut')}
                title="Donut Composition"
                className={`p-1 rounded-md transition-colors ${
                  chartType === 'donut' || chartType === 'pie'
                    ? 'bg-white shadow-2xs text-blue-600 font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <PieIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Edit in Studio */}
            {onEdit && (
              <button
                onClick={() => onEdit(config)}
                title="Customize in Chart Studio"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <Sliders className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Export data */}
            <button
              onClick={handleExportCSV}
              title="Download Chart CSV"
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>

            {/* Delete */}
            {onDelete && (
              <button
                onClick={() => onDelete(config.id)}
                title="Remove Chart"
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Graphic */}
        <div className="pt-2">{renderChartGraphic()}</div>

        {/* Footer info */}
        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <span>X: {config.xAxis}</span>
          <span>
            {config.aggregation.toUpperCase()} of {Array.isArray(config.yAxis) ? config.yAxis.join(', ') : config.yAxis}
          </span>
        </div>
      </div>
    </>
  );
};
