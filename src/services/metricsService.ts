import type { Metric, DateRange } from '../types';
import { generateId } from '../utils/stringUtils';
import { calculatePercentChange, determineTrend, getMetricSummary } from '../utils/metricsUtils';

let metrics: Metric[] = [];

export function createMetric(
  name: string,
  value: number,
  unit: string,
  previousValue?: number
): Metric {
  if (!name.trim()) throw new Error('Metric name cannot be empty');
  if (!unit.trim()) throw new Error('Metric unit cannot be empty');

  const prev = previousValue ?? value;
  const metric: Metric = {
    id: generateId(),
    name: name.trim(),
    value,
    unit: unit.trim(),
    trend: determineTrend(value, prev),
    percentChange: calculatePercentChange(value, prev),
    timestamp: new Date(),
  };

  metrics.push(metric);
  return metric;
}

export function updateMetricValue(id: string, newValue: number): Metric {
  const index = metrics.findIndex((m) => m.id === id);
  if (index === -1) throw new Error(`Metric with id "${id}" not found`);

  const previousValue = metrics[index].value;
  metrics[index] = {
    ...metrics[index],
    value: newValue,
    trend: determineTrend(newValue, previousValue),
    percentChange: calculatePercentChange(newValue, previousValue),
    timestamp: new Date(),
  };

  return metrics[index];
}

export function deleteMetric(id: string): boolean {
  const index = metrics.findIndex((m) => m.id === id);
  if (index === -1) return false;
  metrics.splice(index, 1);
  return true;
}

export function getMetricById(id: string): Metric | undefined {
  return metrics.find((m) => m.id === id);
}

export function getAllMetrics(): Metric[] {
  return [...metrics];
}

export function getMetricsByTrend(trend: 'up' | 'down' | 'stable'): Metric[] {
  return metrics.filter((m) => m.trend === trend);
}

export function getMetricsByDateRange(range: DateRange): Metric[] {
  return metrics.filter(
    (m) => m.timestamp >= range.start && m.timestamp <= range.end
  );
}

export function getMetricsDashboardSummary(): {
  total: number;
  improving: number;
  declining: number;
  stable: number;
  topImprovers: Metric[];
  topDecliners: Metric[];
} {
  const summary = getMetricSummary(metrics);
  const sorted = [...metrics].sort((a, b) => b.percentChange - a.percentChange);

  return {
    total: metrics.length,
    ...summary,
    topImprovers: sorted.filter((m) => m.trend === 'up').slice(0, 5),
    topDecliners: sorted.filter((m) => m.trend === 'down').slice(0, 5),
  };
}

export function getMetricsCount(): number {
  return metrics.length;
}

export function clearMetrics(): void {
  metrics = [];
}
