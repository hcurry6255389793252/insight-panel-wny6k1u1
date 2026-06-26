import { describe, it, expect, beforeEach } from 'vitest';
import {
  createMetric,
  updateMetricValue,
  deleteMetric,
  getMetricById,
  getAllMetrics,
  getMetricsByTrend,
  getMetricsByDateRange,
  getMetricsDashboardSummary,
  getMetricsCount,
  clearMetrics,
} from './metricsService';

describe('metricsService', () => {
  beforeEach(() => {
    clearMetrics();
  });

  describe('createMetric', () => {
    it('creates a metric with basic fields', () => {
      const metric = createMetric('Revenue', 1000, 'USD');
      expect(metric.id).toBeDefined();
      expect(metric.name).toBe('Revenue');
      expect(metric.value).toBe(1000);
      expect(metric.unit).toBe('USD');
      expect(metric.timestamp).toBeInstanceOf(Date);
    });

    it('calculates trend as stable when no previous value', () => {
      const metric = createMetric('Revenue', 1000, 'USD');
      expect(metric.trend).toBe('stable');
      expect(metric.percentChange).toBe(0);
    });

    it('calculates upward trend', () => {
      const metric = createMetric('Revenue', 1200, 'USD', 1000);
      expect(metric.trend).toBe('up');
      expect(metric.percentChange).toBe(20);
    });

    it('calculates downward trend', () => {
      const metric = createMetric('Revenue', 800, 'USD', 1000);
      expect(metric.trend).toBe('down');
      expect(metric.percentChange).toBe(-20);
    });

    it('trims name and unit', () => {
      const metric = createMetric('  Revenue  ', 100, '  USD  ');
      expect(metric.name).toBe('Revenue');
      expect(metric.unit).toBe('USD');
    });

    it('throws for empty name', () => {
      expect(() => createMetric('', 100, 'USD')).toThrow('Metric name cannot be empty');
    });

    it('throws for empty unit', () => {
      expect(() => createMetric('Revenue', 100, '')).toThrow('Metric unit cannot be empty');
    });
  });

  describe('updateMetricValue', () => {
    it('updates metric value and recalculates trend', () => {
      const metric = createMetric('Revenue', 1000, 'USD');
      const updated = updateMetricValue(metric.id, 1200);
      expect(updated.value).toBe(1200);
      expect(updated.trend).toBe('up');
      expect(updated.percentChange).toBe(20);
    });

    it('detects downward change', () => {
      const metric = createMetric('Revenue', 1000, 'USD');
      const updated = updateMetricValue(metric.id, 800);
      expect(updated.trend).toBe('down');
    });

    it('throws for non-existent metric', () => {
      expect(() => updateMetricValue('fake-id', 100)).toThrow('Metric with id "fake-id" not found');
    });
  });

  describe('deleteMetric', () => {
    it('deletes existing metric', () => {
      const metric = createMetric('Revenue', 1000, 'USD');
      expect(deleteMetric(metric.id)).toBe(true);
      expect(getMetricsCount()).toBe(0);
    });

    it('returns false for non-existent metric', () => {
      expect(deleteMetric('fake-id')).toBe(false);
    });
  });

  describe('getMetricById', () => {
    it('returns metric by id', () => {
      const metric = createMetric('Revenue', 1000, 'USD');
      const found = getMetricById(metric.id);
      expect(found).toBeDefined();
      expect(found!.name).toBe('Revenue');
    });

    it('returns undefined for non-existent id', () => {
      expect(getMetricById('fake-id')).toBeUndefined();
    });
  });

  describe('getAllMetrics', () => {
    it('returns all metrics', () => {
      createMetric('A', 100, 'USD');
      createMetric('B', 200, 'EUR');
      const all = getAllMetrics();
      expect(all).toHaveLength(2);
    });

    it('returns a copy (not reference)', () => {
      createMetric('A', 100, 'USD');
      const all = getAllMetrics();
      all.pop();
      expect(getMetricsCount()).toBe(1);
    });
  });

  describe('getMetricsByTrend', () => {
    beforeEach(() => {
      createMetric('Up1', 120, 'USD', 100);
      createMetric('Up2', 150, 'USD', 100);
      createMetric('Down1', 80, 'USD', 100);
      createMetric('Stable1', 100, 'USD', 100);
    });

    it('returns metrics with upward trend', () => {
      const upMetrics = getMetricsByTrend('up');
      expect(upMetrics).toHaveLength(2);
    });

    it('returns metrics with downward trend', () => {
      const downMetrics = getMetricsByTrend('down');
      expect(downMetrics).toHaveLength(1);
    });

    it('returns metrics with stable trend', () => {
      const stableMetrics = getMetricsByTrend('stable');
      expect(stableMetrics).toHaveLength(1);
    });
  });

  describe('getMetricsByDateRange', () => {
    it('filters metrics by date range', () => {
      createMetric('A', 100, 'USD');
      createMetric('B', 200, 'EUR');

      const now = new Date();
      const range = {
        start: new Date(now.getTime() - 1000),
        end: new Date(now.getTime() + 1000),
      };

      const filtered = getMetricsByDateRange(range);
      expect(filtered).toHaveLength(2);
    });

    it('returns empty for out-of-range dates', () => {
      createMetric('A', 100, 'USD');

      const range = {
        start: new Date('2020-01-01'),
        end: new Date('2020-12-31'),
      };

      const filtered = getMetricsByDateRange(range);
      expect(filtered).toHaveLength(0);
    });
  });

  describe('getMetricsDashboardSummary', () => {
    it('returns summary of all metrics', () => {
      createMetric('Up', 120, 'USD', 100);
      createMetric('Down', 80, 'EUR', 100);
      createMetric('Stable', 100, '%', 100);

      const summary = getMetricsDashboardSummary();
      expect(summary.total).toBe(3);
      expect(summary.improving).toBe(1);
      expect(summary.declining).toBe(1);
      expect(summary.stable).toBe(1);
      expect(summary.topImprovers).toHaveLength(1);
      expect(summary.topDecliners).toHaveLength(1);
    });

    it('handles empty metrics', () => {
      const summary = getMetricsDashboardSummary();
      expect(summary.total).toBe(0);
      expect(summary.topImprovers).toHaveLength(0);
      expect(summary.topDecliners).toHaveLength(0);
    });
  });
});
