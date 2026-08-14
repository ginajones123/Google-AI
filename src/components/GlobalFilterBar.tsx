import React, { useState } from 'react';
import {
  Search,
  Filter,
  X,
  RotateCcw,
  Calendar,
  Layers,
  ChevronDown,
  Hash,
  Check,
} from 'lucide-react';
import { FilterState, ColumnProfile } from '../types';

interface GlobalFilterBarProps {
  columns: ColumnProfile[];
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  totalRows: number;
  filteredRows: number;
}

export const GlobalFilterBar: React.FC<GlobalFilterBarProps> = ({
  columns,
  filters,
  setFilters,
  totalRows,
  filteredRows,
}) => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  // Available categorical filter columns (columns with <= 25 distinct categories)
  const filterableCategorical = columns.filter(
    (c) =>
      (c.type === 'categorical' || c.type === 'boolean' || (c.type === 'text' && !c.isIdOrKey)) &&
      c.stats.distinctCount >= 2 &&
      c.stats.distinctCount <= 30
  );

  // Available date filter columns
  const dateColumns = columns.filter((c) => c.type === 'date');

  // Active filter count
  const activeCategoricalCount: number = Object.values(filters.categoricalFilters).reduce<number>(
    (acc, vals: any) => acc + (Array.isArray(vals) && vals.length > 0 ? 1 : 0),
    0
  );
  const activeDateCount: number = Object.values(filters.dateRanges).reduce<number>(
    (acc, range: any) => acc + (range && (range.start || range.end) ? 1 : 0),
    0
  );
  const activeNumericCount: number = Object.values(filters.numericRanges).reduce<number>(
    (acc, range: any) => acc + (range && (range.min !== undefined || range.max !== undefined) ? 1 : 0),
    0
  );
  const hasActiveFilters =
    filters.searchQuery.trim() !== '' ||
    activeCategoricalCount > 0 ||
    activeDateCount > 0 ||
    activeNumericCount > 0;

  const handleResetAll = () => {
    setFilters({
      searchQuery: '',
      dateRanges: {},
      categoricalFilters: {},
      numericRanges: {},
    });
    setOpenDropdown(null);
  };

  const toggleCategoryValue = (colName: string, value: string) => {
    setFilters((prev) => {
      const currentList = prev.categoricalFilters[colName] || [];
      const exists = currentList.includes(value);
      const nextList = exists
        ? currentList.filter((v) => v !== value)
        : [...currentList, value];

      return {
        ...prev,
        categoricalFilters: {
          ...prev.categoricalFilters,
          [colName]: nextList,
        },
      };
    });
  };

  const handleDateChange = (colName: string, type: 'start' | 'end', val: string) => {
    setFilters((prev) => ({
      ...prev,
      dateRanges: {
        ...prev.dateRanges,
        [colName]: {
          ...(prev.dateRanges[colName] || { start: '', end: '' }),
          [type]: val,
        },
      },
    }));
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-3.5 mb-6">
      {/* Top row: search + quick filter pills + reset */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Search input */}
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))
            }
            placeholder="Search all records, categories, terms..."
            className="w-full text-xs pl-9 pr-8 py-2 rounded-lg border border-slate-200 bg-slate-50/70 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
          />
          {filters.searchQuery && (
            <button
              onClick={() => setFilters((prev) => ({ ...prev, searchQuery: '' }))}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Categorical Dropdowns */}
          {filterableCategorical.slice(0, 4).map((col) => {
            const selectedVals = filters.categoricalFilters[col.name] || [];
            const isOpen = openDropdown === col.name;
            const topCategories = col.stats.topCategories || [];

            return (
              <div key={col.name} className="relative">
                <button
                  onClick={() => setOpenDropdown(isOpen ? null : col.name)}
                  className={`inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    selectedVals.length > 0
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                  <span className="truncate max-w-[120px]">{col.name}</span>
                  {selectedVals.length > 0 && (
                    <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                      {selectedVals.length}
                    </span>
                  )}
                  <ChevronDown className="w-3 h-3 ml-1.5 text-slate-400" />
                </button>

                {isOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      onClick={() => setOpenDropdown(null)}
                    />
                    <div className="absolute right-0 mt-1 z-30 w-56 bg-white rounded-xl shadow-xl border border-slate-200 p-2 max-h-60 overflow-y-auto">
                      <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-100 px-1">
                        <span className="text-[11px] font-semibold text-slate-700">
                          Filter by {col.name}
                        </span>
                        {selectedVals.length > 0 && (
                          <button
                            onClick={() =>
                              setFilters((prev) => ({
                                ...prev,
                                categoricalFilters: {
                                  ...prev.categoricalFilters,
                                  [col.name]: [],
                                },
                              }))
                            }
                            className="text-[10px] text-blue-600 hover:underline font-medium"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <div className="space-y-1">
                        {topCategories.map((cat) => {
                          const isChecked = selectedVals.includes(cat.value);
                          return (
                            <div
                              key={cat.value}
                              onClick={() => toggleCategoryValue(col.name, cat.value)}
                              className="flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-slate-50 cursor-pointer text-xs text-slate-700"
                            >
                              <div className="flex items-center space-x-2 truncate pr-2">
                                <div
                                  className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                                    isChecked
                                      ? 'bg-blue-600 border-blue-600 text-white'
                                      : 'border-slate-300 bg-white'
                                  }`}
                                >
                                  {isChecked && <Check className="w-2.5 h-2.5" />}
                                </div>
                                <span className="truncate">{cat.value || '(Empty)'}</span>
                              </div>
                              <span className="text-[10px] text-slate-400 font-mono shrink-0">
                                {cat.count}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}

          {/* Date Range Dropdown if date columns exist */}
          {dateColumns.slice(0, 1).map((col) => {
            const range = filters.dateRanges[col.name] || { start: '', end: '' };
            const hasDateFilter = Boolean(range.start || range.end);
            const isOpen = openDropdown === `date-${col.name}`;

            return (
              <div key={col.name} className="relative">
                <button
                  onClick={() => setOpenDropdown(isOpen ? null : `date-${col.name}`)}
                  className={`inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    hasDateFilter
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                  <span className="truncate max-w-[120px]">{col.name}</span>
                  {hasDateFilter && (
                    <span className="ml-1.5 w-2 h-2 rounded-full bg-blue-600" />
                  )}
                  <ChevronDown className="w-3 h-3 ml-1.5 text-slate-400" />
                </button>

                {isOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      onClick={() => setOpenDropdown(null)}
                    />
                    <div className="absolute right-0 mt-1 z-30 w-64 bg-white rounded-xl shadow-xl border border-slate-200 p-3">
                      <div className="text-[11px] font-semibold text-slate-700 mb-2">
                        Filter Date Range ({col.name})
                      </div>
                      <div className="space-y-2 text-xs">
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-0.5">Start Date</label>
                          <input
                            type="date"
                            value={range.start}
                            onChange={(e) => handleDateChange(col.name, 'start', e.target.value)}
                            className="w-full text-xs p-1.5 rounded border border-slate-200 outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-0.5">End Date</label>
                          <input
                            type="date"
                            value={range.end}
                            onChange={(e) => handleDateChange(col.name, 'end', e.target.value)}
                            className="w-full text-xs p-1.5 rounded border border-slate-200 outline-none focus:border-blue-500"
                          />
                        </div>
                        {hasDateFilter && (
                          <button
                            onClick={() =>
                              setFilters((prev) => ({
                                ...prev,
                                dateRanges: {
                                  ...prev.dateRanges,
                                  [col.name]: { start: '', end: '' },
                                },
                              }))
                            }
                            className="w-full py-1 text-center text-[11px] text-blue-600 hover:underline font-medium pt-1"
                          >
                            Clear Date Filter
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}

          {/* Reset Filters */}
          {hasActiveFilters && (
            <button
              onClick={handleResetAll}
              className="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1" />
              Reset All
            </button>
          )}
        </div>

        {/* Row Match Status */}
        <div className="text-xs text-slate-500 font-medium">
          Showing{' '}
          <span className="text-slate-900 font-semibold">
            {filteredRows.toLocaleString()}
          </span>{' '}
          of {totalRows.toLocaleString()} records
          {totalRows > 0 && (
            <span className="text-slate-400 ml-1">
              ({Math.round((filteredRows / totalRows) * 100)}%)
            </span>
          )}
        </div>
      </div>

      {/* Active Filter Badges Bar */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-1.5 mt-2.5 pt-2.5 border-t border-slate-100">
          <span className="text-[11px] text-slate-400 font-medium mr-1">Active Slices:</span>
          {filters.searchQuery && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
              Search: "{filters.searchQuery}"
              <button
                onClick={() => setFilters((p) => ({ ...p, searchQuery: '' }))}
                className="ml-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {Object.entries(filters.categoricalFilters).map(([col, vals]: [string, string[]]) =>
            (vals || []).map((v) => (
              <span
                key={`${col}-${v}`}
                className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200"
              >
                {col}: {v}
                <button
                  onClick={() => toggleCategoryValue(col, v)}
                  className="ml-1 text-blue-500 hover:text-blue-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))
          )}

          {Object.entries(filters.dateRanges).map(([col, r]: [string, { start: string; end: string }]) => {
            if (!r || (!r.start && !r.end)) return null;
            return (
              <span
                key={`date-${col}`}
                className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200"
              >
                {col}: {r.start || '...'} → {r.end || '...'}
                <button
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      dateRanges: {
                        ...prev.dateRanges,
                        [col]: { start: '', end: '' },
                      },
                    }))
                  }
                  className="ml-1 text-blue-500 hover:text-blue-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};
