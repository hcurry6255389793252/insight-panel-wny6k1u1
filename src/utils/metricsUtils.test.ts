import { describe, it, expect } from 'vitest';
import {
  calculatePercentChange,
  determineTrend,
  computeAverage,
  computeMedian,
  computeStandardDeviation,
  findOutliers,
  aggregateMetricSnapshots,
  formatMetricValue,
  getMetricSummary,
} from './metricsUtils';
import type { Metric, MetricSnapshot } from '../types';

describe('metricsUtils', () => {
  describe('calculatePercentChange', () => {
    it('calculates positive change', () => {
      expect(calculatePercentChange(120, 100)).toBe(20);
    });

    it('calculates negative change', () => {
      expect(calculatePercentChange(80, 100)).toBe(-20);
    });

    it('returns 0 for no change', () => {
      expect(calculatePercentChange(100, 100)).toBe(0);
    });

    it('returns 100 when previous is 0 and current is non-zero', () => {
      expect(calculatePercentChange(50, 0)).toBe(100);
    });

    it('returns 0 when both are 0', () => {
      expect(calculatePercentChange(0, 0)).toBe(0);
    });

    it('handles negative values', () => {
      expect(calculatePercentChange(-50, -100)).toBe(50);
    });
  });

  describe('determineTrend', () => {
    it('returns "up" for significant positive change', () => {
      expect(determineTrend(110, 100)).toBe('up');
    });

    it('returns "down" for significant negative change', () => {
      expect(determineTrend(90, 100)).toBe('down');
    });

    it('returns "stable" for negligible change', () => {
      expect(determineTrend(100.005, 100)).toBe('stable');
    });

    it('returns "stable" for same value', () => {
      expect(determineTrend(100, 100)).toBe('stable');
    });
  });

  describe('computeAverage', () => {
    it('computes average of positive numbers', () => {
      expect(computeAverage([10, 20, 30])).toBe(20);
    });

    it('returns 0 for empty array', () => {
      expect(computeAverage([])).toBe(0);
    });

    it('handles single element', () => {
      expect(computeAverage([42])).toBe(42);
    });

    it('handles decimals', () => {
      expect(computeAverage([1, 2, 3])).toBeCloseTo(2);
    });
  });

  describe('computeMedian', () => {
    it('computes median for odd count', () => {
      expect(computeMedian([1, 3, 5, 7, 9])).toBe(5);
    });

    it('computes median for even count', () => {
      expect(computeMedian([1, 3, 5, 7])).toBe(4);
    });

    it('returns 0 for empty array', () => {
      expect(computeMedian([])).toBe(0);
    });

    it('handles unsorted input', () => {
      expect(computeMedian([9, 1, 5, 3, 7])).toBe(5);
    });

    it('handles single element', () => {
      expect(computeMedian([42])).toBe(42);
    });
  });

  describe('computeStandardDeviation', () => {
    it('returns 0 for empty array', () => {
      expect(computeStandardDeviation([])).toBe(0);
    });

    it('returns 0 for identical values', () => {
      expect(computeStandardDeviation([5, 5, 5, 5])).toBe(0);
    });

    it('computes correct standard deviation', () => {
      const result = computeStandardDeviation([2, 4, 4, 4, 5, 5, 7, 9]);
      expect(result).toBeCloseTo(2, 0);
    });
  });

  describe('findOutliers', () => {
    it('identifies outliers beyond 2 std devs', () => {
      const values = [10, 10, 10, 10, 10, 10, 100];
      const outliers = findOutliers(values, 2);
      expect(outliers).toContain(100);
    });

    it('returns empty array when no outliers', () => {
      const values = [10, 11, 10, 11, 10];
      const outliers = findOutliers(values, 2);
      expect(outliers).toHaveLength(0);
    });

    it('returns empty for empty input', () => {
      expect(findOutliers([], 2)).toHaveLength(0);
    });

    it('returns empty when all values are the same', () => {
      expect(findOutliers([5, 5, 5, 5], 2)).toHaveLength(0);
    });
  });

  describe('aggregateMetricSnapshots', () => {
    it('aggregates multiple snapshots', () => {
      const snapshots: MetricSnapshot[] = [
        { metricId: '1', value: 110, previousValue: 100 },
        { metricId: '2', value: 120, previousValue: 110 },
        { metricId: '3', value: 130, previousValue: 120 },
      ];
      const result = aggregateMetricSnapshots(snapshots);
      expect(result.averageValue).toBe(120);
      expect(result.totalChange).toBe(30);
      expect(result.trendDirection).toBe('up');
    });

    it('returns defaults for empty snapshots', () => {
      const result = aggregateMetricSnapshots([]);
      expect(result.totalChange).toBe(0);
      expect(result.averageValue).toBe(0);
      expect(result.trendDirection).toBe('stable');
    });

    it('detects downward trend', () => {
      const snapshots: MetricSnapshot[] = [
        { metricId: '1', value: 80, previousValue: 100 },
        { metricId: '2', value: 70, previousValue: 80 },
      ];
      const result = aggregateMetricSnapshots(snapshots);
      expect(result.trendDirection).toBe('down');
    });
  });

  describe('formatMetricValue', () => {
    it('formats percentage', () => {
      expect(formatMetricValue(75.5, '%')).toBe('75.5%');
    });

    it('formats USD currency', () => {
      expect(formatMetricValue(1234.56, '$')).toBe('$1,234.56');
    });

    it('formats USD with unit name', () => {
      expect(formatMetricValue(1234.56, 'USD')).toBe('$1,234.56');
    });

    it('formats millions', () => {
      expect(formatMetricValue(1500000, 'users')).toBe('1.5M');
    });

    it('formats thousands', () => {
      expect(formatMetricValue(2500, 'views')).toBe('2.5K');
    });

    it('formats small integers', () => {
      expect(formatMetricValue(42, 'items')).toBe('42');
    });

    it('formats small decimals', () => {
      expect(formatMetricValue(3.14, 'score')).toBe('3.14');
    });
  });

  describe('getMetricSummary', () => {
    it('counts metrics by trend', () => {
      const metrics: Metric[] = [
        { id: '1', name: 'A', value: 10, unit: '', trend: 'up', percentChange: 5, timestamp: new Date() },
        { id: '2', name: 'B', value: 10, unit: '', trend: 'down', percentChange: -3, timestamp: new Date() },
        { id: '3', name: 'C', value: 10, unit: '', trend: 'up', percentChange: 10, timestamp: new Date() },
        { id: '4', name: 'D', value: 10, unit: '', trend: 'stable', percentChange: 0, timestamp: new Date() },
      ];
      const result = getMetricSummary(metrics);
      expect(result.improving).toBe(2);
      expect(result.declining).toBe(1);
      expect(result.stable).toBe(1);
    });

    it('handles empty metrics array', () => {
      const result = getMetricSummary([]);
      expect(result.improving).toBe(0);
      expect(result.declining).toBe(0);
      expect(result.stable).toBe(0);
    });
  });
});
