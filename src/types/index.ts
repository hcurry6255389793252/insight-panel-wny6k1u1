export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  pinned: boolean;
}

export interface Metric {
  id: string;
  name: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  percentChange: number;
  timestamp: Date;
}

export interface DailySummary {
  id: string;
  date: Date;
  highlights: string[];
  notesCount: number;
  metricsSnapshot: MetricSnapshot[];
  mood: 'positive' | 'neutral' | 'negative';
}

export interface MetricSnapshot {
  metricId: string;
  value: number;
  previousValue: number;
}

export interface DateRange {
  start: Date;
  end: Date;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface FilterOptions {
  tags?: string[];
  dateRange?: DateRange;
  searchQuery?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
