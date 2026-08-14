import Papa from 'papaparse';
import { ColumnProfile, ColumnType, ColumnStats, ParsedDataset, DatasetMeta } from '../types';

// Helper to strip currency symbols, commas, percent signs
export function cleanNumericString(val: any): { isNum: boolean; numVal: number } {
  if (val === null || val === undefined) return { isNum: false, numVal: 0 };
  if (typeof val === 'number') {
    return isNaN(val) ? { isNum: false, numVal: 0 } : { isNum: true, numVal: val };
  }
  if (typeof val !== 'string') return { isNum: false, numVal: 0 };

  const str = val.trim();
  if (str === '' || str === 'NA' || str === 'N/A' || str === 'null' || str === 'undefined' || str === '-') {
    return { isNum: false, numVal: 0 };
  }

  // Check currency or percentage
  // e.g. "$1,234.50", "45.5%", "€99.00", "(500.00)"
  let sanitized = str.replace(/[$€£¥₹,\s]/g, '');
  if (sanitized.startsWith('(') && sanitized.endsWith(')')) {
    sanitized = '-' + sanitized.slice(1, -1);
  }
  if (sanitized.endsWith('%')) {
    sanitized = sanitized.slice(0, -1);
  }

  if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(sanitized)) {
    const parsed = Number(sanitized);
    if (!isNaN(parsed) && isFinite(parsed)) {
      return { isNum: true, numVal: parsed };
    }
  }

  return { isNum: false, numVal: 0 };
}

// Helper to check if string is a valid date
export function checkDateString(val: any): { isDate: boolean; isoDate: string } {
  if (!val || typeof val !== 'string') return { isDate: false, isoDate: '' };
  const str = val.trim();
  if (str.length < 4 || str.length > 35) return { isDate: false, isoDate: '' };

  // Skip pure numbers unless it looks like a 4 digit year between 1900 and 2100
  if (/^\d+$/.test(str)) {
    if (str.length === 4) {
      const yr = parseInt(str, 10);
      if (yr >= 1950 && yr <= 2050) {
        return { isDate: true, isoDate: `${yr}-01-01` };
      }
    }
    return { isDate: false, isoDate: '' };
  }

  // Common date formats: YYYY-MM-DD, MM/DD/YYYY, DD/MM/YYYY, etc.
  const parsedTimestamp = Date.parse(str);
  if (!isNaN(parsedTimestamp)) {
    const d = new Date(parsedTimestamp);
    // Check if the year is realistic for datasets (1970 - 2060)
    const yr = d.getFullYear();
    if (yr >= 1970 && yr <= 2060) {
      return { isDate: true, isoDate: d.toISOString() };
    }
  }

  return { isDate: false, isoDate: '' };
}

export function inferColumnType(
  values: any[],
  colName: string
): { type: ColumnType; isIdOrKey: boolean } {
  const nonNulls = values.filter((v) => v !== null && v !== undefined && String(v).trim() !== '');
  if (nonNulls.length === 0) return { type: 'text', isIdOrKey: false };

  const total = nonNulls.length;
  let numCount = 0;
  let dateCount = 0;
  let boolCount = 0;

  for (const v of nonNulls) {
    if (typeof v === 'boolean') {
      boolCount++;
      continue;
    }
    const str = String(v).trim().toLowerCase();
    if (str === 'true' || str === 'false' || str === 'yes' || str === 'no') {
      boolCount++;
      continue;
    }

    const { isNum } = cleanNumericString(v);
    if (isNum) {
      numCount++;
      continue;
    }

    const { isDate } = checkDateString(v);
    if (isDate) {
      dateCount++;
      continue;
    }
  }

  const nameLower = colName.toLowerCase();
  const isIdName = nameLower.endsWith('_id') || nameLower.endsWith('id') || nameLower === 'id' || nameLower.includes('uuid') || nameLower.includes('guid');

  if (boolCount / total >= 0.85) {
    return { type: 'boolean', isIdOrKey: false };
  }

  // If mostly numbers
  if (numCount / total >= 0.8) {
    // If it's pure consecutive ID, mark as text/ID if distinct matches total and col name is ID
    const distinct = new Set(nonNulls.map(String)).size;
    if (isIdName && distinct === total && total > 5) {
      return { type: 'text', isIdOrKey: true };
    }
    return { type: 'numeric', isIdOrKey: false };
  }

  // If mostly dates
  if (dateCount / total >= 0.75 || (nameLower.includes('date') && dateCount / total >= 0.5)) {
    return { type: 'date', isIdOrKey: false };
  }

  // Categorical vs freeform text
  const distinctCount = new Set(nonNulls.map(String)).size;
  const avgLen = nonNulls.reduce((acc, v) => acc + String(v).length, 0) / total;

  if (distinctCount === total && isIdName) {
    return { type: 'text', isIdOrKey: true };
  }

  // If distinct values is small (<= 50 or < 30% of total rows) and avg length is short, it's categorical
  if ((distinctCount <= 50 || distinctCount / total < 0.35) && avgLen < 60) {
    return { type: 'categorical', isIdOrKey: false };
  }

  return { type: 'text', isIdOrKey: isIdName };
}

export function computeColumnStats(
  values: any[],
  type: ColumnType
): ColumnStats {
  const totalCount = values.length;
  const validValues = values.filter((v) => v !== null && v !== undefined && String(v).trim() !== '');
  const nullCount = totalCount - validValues.length;
  const distinctSet = new Set(validValues.map(String));
  const distinctCount = distinctSet.size;

  const stats: ColumnStats = {
    distinctCount,
    nullCount,
  };

  if (type === 'numeric') {
    const nums: number[] = [];
    for (const v of validValues) {
      const { isNum, numVal } = cleanNumericString(v);
      if (isNum) nums.push(numVal);
    }

    if (nums.length > 0) {
      nums.sort((a, b) => a - b);
      const sum = nums.reduce((acc, val) => acc + val, 0);
      const min = nums[0];
      const max = nums[nums.length - 1];
      const mean = sum / nums.length;
      
      const mid = Math.floor(nums.length / 2);
      const median = nums.length % 2 === 0 ? (nums[mid - 1] + nums[mid]) / 2 : nums[mid];
      
      const q1Index = Math.floor(nums.length * 0.25);
      const q3Index = Math.floor(nums.length * 0.75);
      const q1 = nums[q1Index];
      const q3 = nums[q3Index];

      const variance = nums.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / nums.length;
      const stdDev = Math.sqrt(variance);

      stats.min = min;
      stats.max = max;
      stats.sum = sum;
      stats.mean = mean;
      stats.median = median;
      stats.stdDev = stdDev;
      stats.q1 = q1;
      stats.q3 = q3;
    }
  } else if (type === 'categorical' || type === 'boolean' || type === 'text') {
    const freqMap = new Map<string, number>();
    for (const v of validValues) {
      const s = String(v).trim();
      freqMap.set(s, (freqMap.get(s) || 0) + 1);
    }
    const sorted = Array.from(freqMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([value, count]) => ({
        value,
        count,
        percentage: validValues.length > 0 ? (count / validValues.length) * 100 : 0,
      }));
    stats.topCategories = sorted;
  } else if (type === 'date') {
    const timestamps: number[] = [];
    for (const v of validValues) {
      const { isDate, isoDate } = checkDateString(v);
      if (isDate) {
        timestamps.push(new Date(isoDate).getTime());
      }
    }
    if (timestamps.length > 0) {
      timestamps.sort((a, b) => a - b);
      stats.earliestDate = new Date(timestamps[0]).toISOString().split('T')[0];
      stats.latestDate = new Date(timestamps[timestamps.length - 1]).toISOString().split('T')[0];
    }
  }

  return stats;
}

export function parseCSVData(
  csvString: string,
  fileName: string = 'dataset.csv',
  fileSizeBytes: number = 0
): Promise<ParsedDataset> {
  return new Promise((resolve, reject) => {
    // Clean BOM marker if present
    let content = csvString;
    if (content.charCodeAt(0) === 0xfeff) {
      content = content.slice(1);
    }

    Papa.parse(content, {
      header: true,
      skipEmptyLines: 'greedy',
      dynamicTyping: false, // We do our own careful typed inference
      complete: (results) => {
        if (!results.data || results.data.length === 0) {
          reject(new Error('CSV file is empty or could not be parsed.'));
          return;
        }

        const rawRows = results.data as Record<string, any>[];
        // Clean column headers
        const rawHeaders = Object.keys(rawRows[0] || {}).map((h) => h.trim()).filter((h) => h.length > 0);

        if (rawHeaders.length === 0) {
          reject(new Error('No valid columns found in CSV header.'));
          return;
        }

        // Determine column profiles
        const columns: ColumnProfile[] = rawHeaders.map((colName) => {
          const colValues = rawRows.map((r) => r[colName]);
          const { type, isIdOrKey } = inferColumnType(colValues, colName);
          const stats = computeColumnStats(colValues, type);
          const sampleValues = colValues.slice(0, 5);

          return {
            name: colName,
            type,
            rawType: type,
            sampleValues,
            stats,
            isIdOrKey,
          };
        });

        // Generate cleaned and normalized row values for high performance rendering
        const cleanedRows = rawRows.map((row, idx) => {
          const cleanRow: Record<string, any> = { _id: idx + 1 };
          for (const col of columns) {
            const rawVal = row[col.name];
            if (rawVal === null || rawVal === undefined || String(rawVal).trim() === '') {
              cleanRow[col.name] = null;
            } else if (col.type === 'numeric') {
              const { isNum, numVal } = cleanNumericString(rawVal);
              cleanRow[col.name] = isNum ? numVal : null;
            } else if (col.type === 'date') {
              const { isDate, isoDate } = checkDateString(rawVal);
              cleanRow[col.name] = isDate ? isoDate : String(rawVal).trim();
            } else if (col.type === 'boolean') {
              const s = String(rawVal).trim().toLowerCase();
              cleanRow[col.name] = s === 'true' || s === 'yes' || s === '1';
            } else {
              cleanRow[col.name] = String(rawVal).trim();
            }
          }
          return cleanRow;
        });

        const meta: DatasetMeta = {
          fileName,
          rowCount: cleanedRows.length,
          columnCount: columns.length,
          parsedAt: new Date().toISOString(),
          delimiter: results.meta.delimiter || ',',
          fileSizeBytes: fileSizeBytes || content.length,
          hasHeaders: true,
        };

        resolve({
          meta,
          columns,
          rawRows,
          cleanedRows,
        });
      },
      error: (err) => {
        reject(new Error(`CSV Parsing error: ${err.message}`));
      },
    });
  });
}
