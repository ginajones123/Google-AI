import React from 'react';
import { TrendingUp, HelpCircle } from 'lucide-react';
import { ColumnProfile } from '../types';
import { computeCorrelationMatrix } from '../utils/dataTransform';

interface CorrelationMatrixProps {
  columns: ColumnProfile[];
  rows: Record<string, any>[];
}

export const CorrelationMatrix: React.FC<CorrelationMatrixProps> = ({
  columns,
  rows,
}) => {
  const numericCols = columns.filter((c) => c.type === 'numeric' && !c.isIdOrKey);

  if (numericCols.length < 2) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
        <TrendingUp className="w-8 h-8 mx-auto mb-2 text-slate-400" />
        <p className="font-medium text-slate-700">At least 2 numeric columns are required</p>
        <p className="text-slate-400 mt-1">
          This dataset contains {numericCols.length} numeric columns.
        </p>
      </div>
    );
  }

  const { matrix } = computeCorrelationMatrix(rows, numericCols);

  const getCorrColor = (val: number) => {
    if (val === 1) return 'bg-blue-600 text-white font-bold';
    if (val >= 0.7) return 'bg-blue-500 text-white font-semibold';
    if (val >= 0.4) return 'bg-blue-100 text-blue-800 font-medium';
    if (val >= 0.1) return 'bg-blue-50/80 text-blue-700';
    if (val > -0.1) return 'bg-slate-50 text-slate-600';
    if (val > -0.4) return 'bg-rose-50 text-rose-700';
    if (val > -0.7) return 'bg-rose-100 text-rose-800 font-medium';
    return 'bg-rose-500 text-white font-semibold';
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Pearson Correlation Matrix
          </h2>
          <p className="text-xs text-slate-500">
            Linear relationship strengths between continuous numeric variables (-1.00 to +1.00)
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="p-2.5 border-b border-slate-200 text-left font-semibold text-slate-400">
                Variables
              </th>
              {numericCols.map((col) => (
                <th
                  key={col.name}
                  className="p-2.5 border-b border-slate-200 text-center font-semibold text-slate-700 truncate max-w-[120px]"
                  title={col.name}
                >
                  {col.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {numericCols.map((rowCol) => (
              <tr key={rowCol.name} className="border-b border-slate-100">
                <td className="p-2.5 font-semibold text-slate-800 bg-slate-50/50 truncate max-w-[140px]">
                  {rowCol.name}
                </td>
                {numericCols.map((colCol) => {
                  const entry = matrix.find(
                    (m) => m.col1 === rowCol.name && m.col2 === colCol.name
                  );
                  const corrVal = entry ? entry.correlation : 0;
                  return (
                    <td key={`${rowCol.name}-${colCol.name}`} className="p-1 text-center">
                      <div
                        className={`py-2 px-1 rounded-md text-xs font-mono transition-all ${getCorrColor(
                          corrVal
                        )}`}
                      >
                        {corrVal > 0 && corrVal !== 1 ? `+${corrVal.toFixed(2)}` : corrVal.toFixed(2)}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <div className="flex items-center space-x-2">
          <span className="font-semibold text-slate-700">Strength Key:</span>
          <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-rose-500 text-white font-mono text-[10px]">
            -1.00 Strong Inverse
          </span>
          <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[10px]">
            0.00 Neutral
          </span>
          <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-blue-600 text-white font-mono text-[10px]">
            +1.00 Strong Positive
          </span>
        </div>
      </div>
    </div>
  );
};
