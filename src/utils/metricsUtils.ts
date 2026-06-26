import type { Metric, MetricSnapshot } from '../types';

export function calculatePercentChange(current: number, previous: number): number {
  if (previous === 0) {
    return current === 0 ? 0 : 100;
  }
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function determineTrend(current: number, previous: number): 'up' | 'down' | 'stable' {
  const threshold = 0.01;
  const change = calculatePercentChange(current, previous);

  if (Math.abs(change) < threshold) return 'stable';
  return change > 0 ? 'up' : 'down';
}

export function computeAverage(values: number[]): number {
  if (values.length === 0) return 0;
  const sum = values.reduce((acc, val) => acc + val, 0);
  return sum / values.length;
}

export function computeMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}

export function computeStandardDeviation(values: number[]): number {
  if (values.length === 0) return 0;
  const avg = computeAverage(values);
  const squareDiffs = values.map((value) => Math.pow(value - avg, 2));
  const avgSquareDiff = computeAverage(squareDiffs);
  return Math.sqrt(avgSquareDiff);
}

export function findOutliers(values: number[], threshold: number = 2): number[] {
  const avg = computeAverage(values);
  const stdDev = computeStandardDeviation(values);

  if (stdDev === 0) return [];

  return values.filter((value) => Math.abs(value - avg) > threshold * stdDev);
}

export function aggregateMetricSnapshots(snapshots: MetricSnapshot[]): {
  totalChange: number;
  averageValue: number;
  trendDirection: 'up' | 'down' | 'stable';
} {
  if (snapshots.length === 0) {
    return { totalChange: 0, averageValue: 0, trendDirection: 'stable' };
  }

  const values = snapshots.map((s) => s.value);
  const averageValue = computeAverage(values);

  const firstValue = snapshots[0].previousValue;
  const lastValue = snapshots[snapshots.length - 1].value;
  const totalChange = calculatePercentChange(lastValue, firstValue);
  const trendDirection = determineTrend(lastValue, firstValue);

  return { totalChange, averageValue, trendDirection };
}

export function formatMetricValue(value: number, unit: string): string {
  if (unit === '%') {
    return `${value.toFixed(1)}%`;
  }
  if (unit === '$' || unit === 'USD') {
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toFixed(value % 1 === 0 ? 0 : 2);
}

export function getMetricSummary(metrics: Metric[]): {
  improving: number;
  declining: number;
  stable: number;
} {
  return metrics.reduce(
    (acc, metric) => {
      if (metric.trend === 'up') acc.improving++;
      else if (metric.trend === 'down') acc.declining++;
      else acc.stable++;
      return acc;
    },
    { improving: 0, declining: 0, stable: 0 }
  );
}
