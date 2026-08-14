export type ColumnType = 'numeric' | 'date' | 'categorical' | 'boolean' | 'text';

export interface CategoryFrequency {
  value: string;
  count: number;
  percentage: number;
}

export interface ColumnStats {
  min?: number;
  max?: number;
  sum?: number;
  mean?: number;
  median?: number;
  stdDev?: number;
  q1?: number;
  q3?: number;
  distinctCount: number;
  nullCount: number;
  topCategories?: CategoryFrequency[];
  earliestDate?: string;
  latestDate?: string;
}

export interface ColumnProfile {
  name: string;
  type: ColumnType;
  rawType: string;
  sampleValues: (string | number | boolean | null)[];
  stats: ColumnStats;
  isIdOrKey?: boolean;
}

export interface DatasetMeta {
  fileName: string;
  rowCount: number;
  columnCount: number;
  parsedAt: string;
  delimiter: string;
  fileSizeBytes?: number;
  hasHeaders: boolean;
}

export interface ParsedDataset {
  meta: DatasetMeta;
  columns: ColumnProfile[];
  rawRows: Record<string, any>[];
  cleanedRows: Record<string, any>[];
}

export type AggregationType = 'sum' | 'mean' | 'median' | 'count' | 'min' | 'max' | 'distinct';

export type ChartType =
  | 'bar'
  | 'horizontal-bar'
  | 'line'
  | 'area'
  | 'pie'
  | 'donut'
  | 'scatter'
  | 'radar'
  | 'composed'
  | 'histogram';

export type DateGroupingType = 'raw' | 'day' | 'week' | 'month' | 'quarter' | 'year';

export type ValueFormat = 'number' | 'currency' | 'percent' | 'compact' | 'raw';

export interface ChartConfig {
  id: string;
  title: string;
  description?: string;
  type: ChartType;
  xAxis: string;
  yAxis: string | string[];
  secondaryYAxis?: string;
  colorBy?: string;
  aggregation: AggregationType;
  dateGrouping?: DateGroupingType;
  sort?: 'asc' | 'desc' | 'alpha' | 'none';
  topN?: number;
  span?: 'full' | 'half' | 'third';
  valueFormat?: ValueFormat;
  colorPalette?: string[];
}

export interface KpiCardConfig {
  id: string;
  title: string;
  metricColumn: string;
  aggregation: AggregationType;
  format: ValueFormat;
  prefix?: string;
  suffix?: string;
  subtitle?: string;
  accentColor?: string;
}

export interface FilterState {
  searchQuery: string;
  dateRanges: Record<string, { start: string; end: string }>;
  categoricalFilters: Record<string, string[]>;
  numericRanges: Record<string, { min: number; max: number }>;
}

export interface AIInsights {
  datasetTitle: string;
  domain: string;
  executiveSummary: string;
  keyTakeaways: string[];
  anomalyOrRisks: string[];
  recommendedActionItems: string[];
  suggestedQuestions: string[];
}

export interface SampleDatasetOption {
  id: string;
  title: string;
  category: string;
  description: string;
  rowCount: number;
  csvContent: string;
}
