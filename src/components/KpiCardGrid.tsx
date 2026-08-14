import React from 'react';
import {
  TrendingUp,
  DollarSign,
  Users,
  Activity,
  Layers,
  Percent,
  Hash,
  Sparkles,
} from 'lucide-react';
import { KpiCardConfig, ValueFormat } from '../types';
import { computeKpiValue, formatValue } from '../utils/dataTransform';

interface KpiCardGridProps {
  cards: KpiCardConfig[];
  filteredRows: Record<string, any>[];
  totalRows: number;
}

const ACCENT_STYLES: Record<string, { ring: string; iconBg: string; text: string }> = {
  blue: {
    ring: 'border-slate-200 hover:border-blue-300',
    iconBg: 'bg-blue-50 text-blue-600',
    text: 'text-blue-600',
  },
  emerald: {
    ring: 'border-slate-200 hover:border-emerald-300',
    iconBg: 'bg-emerald-50 text-emerald-600',
    text: 'text-emerald-600',
  },
  indigo: {
    ring: 'border-slate-200 hover:border-blue-300',
    iconBg: 'bg-blue-50 text-blue-600',
    text: 'text-blue-600',
  },
  amber: {
    ring: 'border-slate-200 hover:border-amber-300',
    iconBg: 'bg-amber-50 text-amber-600',
    text: 'text-amber-600',
  },
  purple: {
    ring: 'border-slate-200 hover:border-purple-300',
    iconBg: 'bg-purple-50 text-purple-600',
    text: 'text-purple-600',
  },
};

export const KpiCardGrid: React.FC<KpiCardGridProps> = ({
  cards,
  filteredRows,
  totalRows,
}) => {
  if (!cards.length) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card, idx) => {
        const { value } = computeKpiValue(filteredRows, card.metricColumn, card.aggregation);
        const formattedDisplay = formatValue(value, card.format, card.prefix, card.suffix);
        const style = ACCENT_STYLES[card.accentColor || 'blue'] || ACCENT_STYLES.blue;

        // Pick icon based on format / aggregation
        const renderIcon = () => {
          if (card.format === 'currency') return <DollarSign className="w-4 h-4" />;
          if (card.format === 'percent') return <Percent className="w-4 h-4" />;
          if (card.aggregation === 'count' || card.aggregation === 'distinct')
            return <Layers className="w-4 h-4" />;
          if (card.aggregation === 'mean') return <Activity className="w-4 h-4" />;
          return <TrendingUp className="w-4 h-4" />;
        };

        return (
          <div
            key={card.id || `kpi-${idx}`}
            className={`rounded-xl border ${style.ring} bg-white p-4 sm:p-5 shadow-xs transition-all flex flex-col justify-between`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider truncate pr-2">
                {card.title}
              </span>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${style.iconBg}`}>
                {renderIcon()}
              </div>
            </div>

            <div className="my-1">
              <div className="text-2xl font-bold text-slate-900 tracking-tight truncate">
                {formattedDisplay}
              </div>
            </div>

            <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span className="truncate max-w-[190px]">
                {card.subtitle || `${card.aggregation.toUpperCase()} of ${card.metricColumn}`}
              </span>
              <span className="font-mono text-[10px] text-slate-400 shrink-0 ml-1">
                {card.metricColumn}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
