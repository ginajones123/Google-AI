import React, { useState, useMemo } from 'react';
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Eye,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Filter,
  Check,
  RotateCcw,
} from 'lucide-react';
import { ColumnProfile, ColumnType, ValueFormat } from '../types';
import { formatValue } from '../utils/dataTransform';

interface DataTableExplorerProps {
  columns: ColumnProfile[];
  rows: Record<string, any>[];
  totalRowCount: number;
  onColumnTypeChange?: (colName: string, newType: ColumnType) => void;
  fileName: string;
}

export const DataTableExplorer: React.FC<DataTableExplorerProps> = ({
  columns,
  rows,
  totalRowCount,
  onColumnTypeChange,
  fileName,
}) => {
  const [tableSearch, setTableSearch] = useState('');
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [hiddenCols, setHiddenCols] = useState<string[]>([]);
  const [showColPicker, setShowColPicker] = useState(false);

  const visibleColumns = useMemo(
    () => columns.filter((c) => !hiddenCols.includes(c.name)),
    [columns, hiddenCols]
  );

  // Filter table rows by local table search
  const filteredRows = useMemo(() => {
    if (!tableSearch.trim()) return rows;
    const q = tableSearch.toLowerCase();
    return rows.filter((r) =>
      visibleColumns.some((col) => {
        const val = r[col.name];
        return val !== null && val !== undefined && String(val).toLowerCase().includes(q);
      })
    );
  }, [rows, tableSearch, visibleColumns]);

  // Sort rows
  const sortedRows = useMemo(() => {
    if (!sortCol) return filteredRows;
    const colProfile = columns.find((c) => c.name === sortCol);
    const isNum = colProfile?.type === 'numeric';

    return [...filteredRows].sort((a, b) => {
      const vA = a[sortCol];
      const vB = b[sortCol];

      if (vA === null || vA === undefined) return 1;
      if (vB === null || vB === undefined) return -1;

      if (isNum) {
        return sortDir === 'asc' ? Number(vA) - Number(vB) : Number(vB) - Number(vA);
      }
      return sortDir === 'asc'
        ? String(vA).localeCompare(String(vB))
        : String(vB).localeCompare(String(vA));
    });
  }, [filteredRows, sortCol, sortDir, columns]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const paginatedRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, page, pageSize]);

  const handleSort = (colName: string) => {
    if (sortCol === colName) {
      if (sortDir === 'asc') {
        setSortDir('desc');
      } else {
        setSortCol(null);
        setSortDir('asc');
      }
    } else {
      setSortCol(colName);
      setSortDir('asc');
    }
  };

  const toggleColumnHide = (colName: string) => {
    setHiddenCols((prev) =>
      prev.includes(colName) ? prev.filter((c) => c !== colName) : [...prev, colName]
    );
  };

  const handleExportCSV = () => {
    if (!sortedRows.length) return;
    const headers = visibleColumns.map((c) => c.name);
    const csvContent = [
      headers.join(','),
      ...sortedRows.map((r) =>
        headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fileName.replace(/\.csv$/, '')}-filtered-export.csv`;
    link.click();
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Table Toolbar */}
      <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
        <div className="flex items-center space-x-3 flex-1 min-w-[240px] max-w-md">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={tableSearch}
              onChange={(e) => {
                setTableSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search in visible table..."
              className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Column Visibility Toggle */}
          <div className="relative">
            <button
              onClick={() => setShowColPicker(!showColPicker)}
              className="inline-flex items-center px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs transition-colors"
            >
              <Eye className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
              Columns ({visibleColumns.length}/{columns.length})
            </button>

            {showColPicker && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setShowColPicker(false)}
                />
                <div className="absolute right-0 mt-1 z-30 w-56 bg-white rounded-xl shadow-xl border border-slate-200 p-2.5 max-h-72 overflow-y-auto">
                  <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-100 px-1">
                    <span className="text-[11px] font-semibold text-slate-800">
                      Toggle Columns
                    </span>
                    <button
                      onClick={() => setHiddenCols([])}
                      className="text-[10px] text-blue-600 hover:underline font-medium"
                    >
                      Show All
                    </button>
                  </div>
                  <div className="space-y-1">
                    {columns.map((col) => {
                      const isVisible = !hiddenCols.includes(col.name);
                      return (
                        <div
                          key={col.name}
                          onClick={() => toggleColumnHide(col.name)}
                          className="flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-slate-50 cursor-pointer text-xs text-slate-700"
                        >
                          <span className="truncate pr-2">{col.name}</span>
                          <div
                            className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                              isVisible
                                ? 'bg-blue-600 border-blue-600 text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {isVisible && <Check className="w-2.5 h-2.5" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Export to CSV */}
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-600 tracking-wider">
              <th className="py-3 px-3 w-12 text-center text-slate-400 font-mono">#</th>
              {visibleColumns.map((col) => {
                const isSorted = sortCol === col.name;
                return (
                  <th
                    key={col.name}
                    onClick={() => handleSort(col.name)}
                    className="py-3 px-3.5 cursor-pointer hover:bg-slate-100/70 transition-colors select-none whitespace-nowrap"
                  >
                    <div className="flex items-center space-x-1.5">
                      <span className="font-semibold text-slate-800">{col.name}</span>
                      <span className="text-[10px] font-normal px-1.5 py-0.2 rounded bg-slate-200/70 text-slate-600">
                        {col.type}
                      </span>
                      {isSorted ? (
                        sortDir === 'asc' ? (
                          <ArrowUp className="w-3 h-3 text-blue-600" />
                        ) : (
                          <ArrowDown className="w-3 h-3 text-blue-600" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-400 opacity-40 hover:opacity-100" />
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-normal">
            {paginatedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleColumns.length + 1}
                  className="py-12 text-center text-slate-400 text-xs"
                >
                  No matching records found in this view.
                </td>
              </tr>
            ) : (
              paginatedRows.map((row, idx) => {
                const rowIndex = (page - 1) * pageSize + idx + 1;
                return (
                  <tr
                    key={row._id || `row-${idx}`}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    <td className="py-2.5 px-3 text-center text-[11px] font-mono text-slate-400 bg-slate-50/30">
                      {rowIndex}
                    </td>
                    {visibleColumns.map((col) => {
                      const val = row[col.name];
                      const isNull = val === null || val === undefined;

                      let formatted = '';
                      if (isNull) {
                        formatted = '—';
                      } else if (col.type === 'numeric') {
                        formatted = formatValue(
                          val,
                          col.name.toLowerCase().includes('rate') || col.name.toLowerCase().includes('pct')
                            ? 'percent'
                            : col.name.toLowerCase().includes('price') || col.name.toLowerCase().includes('revenue') || col.name.toLowerCase().includes('cost') || col.name.toLowerCase().includes('profit')
                            ? 'currency'
                            : 'number'
                        );
                      } else if (col.type === 'boolean') {
                        formatted = val ? 'True' : 'False';
                      } else {
                        formatted = String(val);
                      }

                      return (
                        <td
                          key={col.name}
                          className={`py-2.5 px-3.5 truncate max-w-xs ${
                            isNull ? 'text-slate-300 italic' : ''
                          } ${col.type === 'numeric' ? 'font-mono text-right' : ''}`}
                        >
                          {formatted}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex items-center space-x-2">
          <span>Rows per page:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="text-xs p-1 rounded-md border border-slate-200 bg-white outline-none"
          >
            <option value="10">10</option>
            <option value="15">15</option>
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </select>
          <span className="text-slate-400">|</span>
          <span>
            Showing {(page - 1) * pageSize + 1}–
            {Math.min(page * pageSize, sortedRows.length)} of {sortedRows.length} rows
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-medium text-slate-700 px-1">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
