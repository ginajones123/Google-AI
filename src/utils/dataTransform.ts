import { FilterState, ChartConfig, ValueFormat, AggregationType, DateGroupingType, ColumnProfile } from '../types';

// Format numbers nicely
export function formatValue(value: any, format: ValueFormat = 'number', prefix = '', suffix = ''): string {
  if (value === null || value === undefined || isNaN(value)) {
    return typeof value === 'string' ? value : 'N/A';
  }

  if (typeof value === 'boolean') {
    return value ? 'True' : 'False';
  }

  const num = Number(value);
  if (isNaN(num)) {
    return String(value);
  }

  let formatted = '';
  switch (format) {
    case 'currency':
      if (Math.abs(num) >= 1_000_000_000) {
        formatted = `$${(num / 1_000_000_000).toFixed(2)}B`;
      } else if (Math.abs(num) >= 1_000_000) {
        formatted = `$${(num / 1_000_000).toFixed(2)}M`;
      } else if (Math.abs(num) >= 1_000) {
        formatted = `$${(num / 1_000).toFixed(1)}k`;
      } else {
        formatted = `$${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      }
      break;

    case 'percent':
      formatted = `${num.toFixed(1)}%`;
      break;

    case 'compact':
      if (Math.abs(num) >= 1_000_000_000) {
        formatted = `${(num / 1_000_000_000).toFixed(2)}B`;
      } else if (Math.abs(num) >= 1_000_000) {
        formatted = `${(num / 1_000_000).toFixed(2)}M`;
      } else if (Math.abs(num) >= 1_000) {
        formatted = `${(num / 1_000).toFixed(1)}k`;
      } else {
        formatted = num.toLocaleString();
      }
      break;

    case 'number':
      formatted = num.toLocaleString(undefined, {
        maximumFractionDigits: Number.isInteger(num) ? 0 : 2,
      });
      break;

    case 'raw':
    default:
      formatted = String(value);
      break;
  }

  return `${prefix}${formatted}${suffix}`;
}

// Filter dataset according to active filters
export function applyFilters(
  rows: Record<string, any>[],
  filters: FilterState
): Record<string, any>[] {
  const { searchQuery, dateRanges, categoricalFilters, numericRanges } = filters;

  return rows.filter((row) => {
    // 1. Global Search Query
    if (searchQuery && searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const match = Object.values(row).some((val) =>
        val !== null && val !== undefined && String(val).toLowerCase().includes(q)
      );
      if (!match) return false;
    }

    // 2. Categorical Filters
    for (const [col, selectedVals] of Object.entries(categoricalFilters)) {
      if (selectedVals && selectedVals.length > 0) {
        const rowVal = String(row[col] ?? '').trim();
        if (!selectedVals.includes(rowVal)) {
          return false;
        }
      }
    }

    // 3. Date Ranges
    for (const [col, range] of Object.entries(dateRanges)) {
      if (range && (range.start || range.end)) {
        const rowVal = row[col];
        if (!rowVal) return false;
        const rowDate = new Date(rowVal).getTime();
        if (isNaN(rowDate)) return false;

        if (range.start) {
          const startDate = new Date(range.start).getTime();
          if (rowDate < startDate) return false;
        }
        if (range.end) {
          const endDate = new Date(range.end).getTime() + 86400000; // include end date day
          if (rowDate > endDate) return false;
        }
      }
    }

    // 4. Numeric Ranges
    for (const [col, range] of Object.entries(numericRanges)) {
      if (range) {
        const rowVal = Number(row[col]);
        if (isNaN(rowVal)) return false;
        if (range.min !== undefined && rowVal < range.min) return false;
        if (range.max !== undefined && rowVal > range.max) return false;
      }
    }

    return true;
  });
}

// Compute single KPI aggregate metric
export function computeKpiValue(
  rows: Record<string, any>[],
  colName: string,
  aggregation: AggregationType
): { value: number | string; count: number } {
  if (!rows.length || !colName) return { value: 0, count: 0 };

  const values: any[] = rows.map((r) => r[colName]).filter((v) => v !== null && v !== undefined);
  if (values.length === 0) return { value: 0, count: 0 };

  if (aggregation === 'count') {
    return { value: rows.length, count: rows.length };
  }

  if (aggregation === 'distinct') {
    const distinct = new Set(values.map(String)).size;
    return { value: distinct, count: rows.length };
  }

  const nums = values.map((v) => Number(v)).filter((v) => !isNaN(v));
  if (nums.length === 0) {
    // If not numeric, return top value
    const freq: Record<string, number> = {};
    for (const v of values) {
      freq[String(v)] = (freq[String(v)] || 0) + 1;
    }
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];
    return { value: top ? top[0] : 'N/A', count: values.length };
  }

  switch (aggregation) {
    case 'sum': {
      const sum = nums.reduce((acc, v) => acc + v, 0);
      return { value: sum, count: nums.length };
    }
    case 'mean': {
      const sum = nums.reduce((acc, v) => acc + v, 0);
      return { value: sum / nums.length, count: nums.length };
    }
    case 'median': {
      nums.sort((a, b) => a - b);
      const mid = Math.floor(nums.length / 2);
      const median = nums.length % 2 === 0 ? (nums[mid - 1] + nums[mid]) / 2 : nums[mid];
      return { value: median, count: nums.length };
    }
    case 'min': {
      return { value: Math.min(...nums), count: nums.length };
    }
    case 'max': {
      return { value: Math.max(...nums), count: nums.length };
    }
    default:
      return { value: nums.reduce((a, b) => a + b, 0), count: nums.length };
  }
}

// Group dates into periods
function formatKeyDate(dateStr: string, grouping: DateGroupingType = 'month'): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');

    if (grouping === 'year') {
      return `${year}`;
    }
    if (grouping === 'quarter') {
      const q = Math.floor(d.getMonth() / 3) + 1;
      return `${year}-Q${q}`;
    }
    if (grouping === 'month') {
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${monthNames[d.getMonth()]} ${year}`;
    }
    if (grouping === 'week') {
      return `Wk of ${month}/${day}/${year}`;
    }
    if (grouping === 'day') {
      return `${year}-${month}-${day}`;
    }
    return `${year}-${month}-${day}`;
  } catch {
    return String(dateStr);
  }
}

// Prepare aggregated data for Recharts
export function prepareChartData(
  rows: Record<string, any>[],
  config: ChartConfig
): Record<string, any>[] {
  const { type, xAxis, yAxis, aggregation, dateGrouping = 'month', sort = 'desc', topN } = config;

  if (!rows || rows.length === 0 || !xAxis) return [];

  // Special Case 1: Scatter plot (Individual data points)
  if (type === 'scatter') {
    const yCol = Array.isArray(yAxis) ? yAxis[0] : yAxis;
    return rows
      .filter((r) => r[xAxis] !== null && r[yCol] !== null && !isNaN(Number(r[xAxis])) && !isNaN(Number(r[yCol])))
      .slice(0, 500) // max points for smooth performance
      .map((r, idx) => ({
        _id: idx,
        x: Number(r[xAxis]),
        y: Number(r[yCol]),
        name: r[config.colorBy || ''] || `Record ${idx + 1}`,
      }));
  }

  // Special Case 2: Histogram
  if (type === 'histogram') {
    const metricCol = Array.isArray(yAxis) ? yAxis[0] : yAxis || xAxis;
    const nums = rows.map((r) => Number(r[metricCol])).filter((v) => !isNaN(v));
    if (nums.length === 0) return [];

    nums.sort((a, b) => a - b);
    const min = nums[0];
    const max = nums[nums.length - 1];
    const binCount = Math.min(10, Math.max(5, Math.round(Math.sqrt(nums.length))));
    const binWidth = (max - min) / binCount || 1;

    const bins: { label: string; count: number; minVal: number; maxVal: number }[] = [];
    for (let i = 0; i < binCount; i++) {
      const bMin = min + i * binWidth;
      const bMax = i === binCount - 1 ? max : min + (i + 1) * binWidth;
      const label = `${formatValue(bMin, 'compact')} - ${formatValue(bMax, 'compact')}`;
      bins.push({ label, count: 0, minVal: bMin, maxVal: bMax });
    }

    for (const val of nums) {
      for (let i = 0; i < binCount; i++) {
        if (val >= bins[i].minVal && (i === binCount - 1 ? val <= bins[i].maxVal : val < bins[i].maxVal)) {
          bins[i].count++;
          break;
        }
      }
    }

    return bins.map((b) => ({
      [xAxis]: b.label,
      count: b.count,
      frequency: b.count,
    }));
  }

  // Standard Aggregation Grouping
  const yCols = Array.isArray(yAxis) ? yAxis : [yAxis];
  const groups = new Map<string, { key: string; rawSortKey: any; rows: Record<string, any>[] }>();

  const isDateX = rows.some((r) => r[xAxis] && typeof r[xAxis] === 'string' && (r[xAxis].includes('-') || r[xAxis].includes('/')));

  for (const row of rows) {
    const rawVal = row[xAxis];
    if (rawVal === null || rawVal === undefined) continue;

    let groupKey = String(rawVal);
    let rawSortKey: any = rawVal;

    if (isDateX) {
      groupKey = formatKeyDate(String(rawVal), dateGrouping);
      rawSortKey = new Date(rawVal).getTime() || rawVal;
    }

    if (!groups.has(groupKey)) {
      groups.set(groupKey, { key: groupKey, rawSortKey, rows: [] });
    }
    groups.get(groupKey)!.rows.push(row);
  }

  const chartData: Record<string, any>[] = [];

  for (const [groupKey, group] of groups.entries()) {
    const dataPoint: Record<string, any> = {
      [xAxis]: groupKey,
      _rawKey: group.rawSortKey,
    };

    for (const yCol of yCols) {
      if (!yCol) continue;
      const values = group.rows.map((r) => Number(r[yCol])).filter((v) => !isNaN(v));

      if (aggregation === 'count') {
        dataPoint[yCol] = group.rows.length;
      } else if (values.length === 0) {
        dataPoint[yCol] = 0;
      } else {
        switch (aggregation) {
          case 'sum':
            dataPoint[yCol] = values.reduce((a, b) => a + b, 0);
            break;
          case 'mean':
            dataPoint[yCol] = values.reduce((a, b) => a + b, 0) / values.length;
            break;
          case 'median': {
            values.sort((a, b) => a - b);
            const mid = Math.floor(values.length / 2);
            dataPoint[yCol] = values.length % 2 === 0 ? (values[mid - 1] + values[mid]) / 2 : values[mid];
            break;
          }
          case 'min':
            dataPoint[yCol] = Math.min(...values);
            break;
          case 'max':
            dataPoint[yCol] = Math.max(...values);
            break;
          default:
            dataPoint[yCol] = values.reduce((a, b) => a + b, 0);
        }
      }
    }

    chartData.push(dataPoint);
  }

  // Sorting
  const primaryY = yCols[0] || '';
  if (sort === 'asc') {
    if (isDateX) {
      chartData.sort((a, b) => (a._rawKey > b._rawKey ? 1 : -1));
    } else {
      chartData.sort((a, b) => (a[primaryY] || 0) - (b[primaryY] || 0));
    }
  } else if (sort === 'desc') {
    if (isDateX) {
      chartData.sort((a, b) => (a._rawKey < b._rawKey ? 1 : -1));
    } else {
      chartData.sort((a, b) => (b[primaryY] || 0) - (a[primaryY] || 0));
    }
  } else if (sort === 'alpha') {
    chartData.sort((a, b) => String(a[xAxis]).localeCompare(String(b[xAxis])));
  }

  // Top N grouping with "Other" bucket for pie/donut charts
  if (topN && topN > 0 && chartData.length > topN) {
    const topItems = chartData.slice(0, topN);
    if (type === 'pie' || type === 'donut') {
      const otherItems = chartData.slice(topN);
      const otherPoint: Record<string, any> = { [xAxis]: 'Other' };
      for (const yCol of yCols) {
        otherPoint[yCol] = otherItems.reduce((acc, item) => acc + (item[yCol] || 0), 0);
      }
      return [...topItems, otherPoint];
    }
    return topItems;
  }

  return chartData;
}

// Compute Pearson correlation matrix across numeric columns
export function computeCorrelationMatrix(
  rows: Record<string, any>[],
  numericCols: ColumnProfile[]
): {
  columns: string[];
  matrix: { col1: string; col2: string; correlation: number }[];
} {
  const cols = numericCols.map((c) => c.name);
  if (cols.length < 2 || rows.length < 2) {
    return { columns: cols, matrix: [] };
  }

  // Pre-calculate means and std deviations
  const stats: Record<string, { mean: number; stdDev: number; values: number[] }> = {};
  for (const col of cols) {
    const vals = rows.map((r) => Number(r[col])).filter((v) => !isNaN(v));
    const mean = vals.reduce((a, b) => a + b, 0) / (vals.length || 1);
    const variance = vals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (vals.length || 1);
    stats[col] = { mean, stdDev: Math.sqrt(variance), values: vals };
  }

  const matrix: { col1: string; col2: string; correlation: number }[] = [];

  for (let i = 0; i < cols.length; i++) {
    for (let j = 0; j < cols.length; j++) {
      const col1 = cols[i];
      const col2 = cols[j];

      if (i === j) {
        matrix.push({ col1, col2, correlation: 1.0 });
        continue;
      }

      let sumCross = 0;
      let count = 0;
      for (const row of rows) {
        const v1 = Number(row[col1]);
        const v2 = Number(row[col2]);
        if (!isNaN(v1) && !isNaN(v2)) {
          sumCross += (v1 - stats[col1].mean) * (v2 - stats[col2].mean);
          count++;
        }
      }

      const denom = (count || 1) * stats[col1].stdDev * stats[col2].stdDev;
      const corr = denom === 0 ? 0 : Math.max(-1, Math.min(1, sumCross / denom));
      matrix.push({ col1, col2, correlation: Number(corr.toFixed(2)) });
    }
  }

  return { columns: cols, matrix };
}
