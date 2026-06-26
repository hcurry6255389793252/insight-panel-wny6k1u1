import { describe, it, expect, beforeEach } from 'vitest';
import {
  createSummary,
  updateSummary,
  deleteSummary,
  getSummaryById,
  getSummaryByDate,
  getSummariesByDateRange,
  getRecentSummaries,
  getMoodDistribution,
  getWeeklyOverview,
  getSummariesCount,
  clearSummaries,
} from './summaryService';
import type { MetricSnapshot } from '../types';

describe('summaryService', () => {
  beforeEach(() => {
    clearSummaries();
  });

  const mockSnapshots: MetricSnapshot[] = [
    { metricId: '1', value: 110, previousValue: 100 },
    { metricId: '2', value: 90, previousValue: 100 },
  ];

  describe('createSummary', () => {
    it('creates a summary with all fields', () => {
      const summary = createSummary(
        new Date('2024-03-15'),
        ['Completed feature X', 'Fixed bug Y'],
        5,
        mockSnapshots,
        'positive'
      );

      expect(summary.id).toBeDefined();
      expect(summary.highlights).toHaveLength(2);
      expect(summary.notesCount).toBe(5);
      expect(summary.metricsSnapshot).toHaveLength(2);
      expect(summary.mood).toBe('positive');
    });

    it('normalizes date to start of day', () => {
      const summary = createSummary(
        new Date('2024-03-15T15:30:00Z'),
        ['Test'],
        0,
        [],
        'neutral'
      );
      expect(summary.date.getHours()).toBe(0);
      expect(summary.date.getMinutes()).toBe(0);
    });

    it('throws for empty highlights', () => {
      expect(() =>
        createSummary(new Date(), [], 0, [], 'neutral')
      ).toThrow('Summaries must have at least one highlight');
    });

    it('throws for negative notes count', () => {
      expect(() =>
        createSummary(new Date(), ['Test'], -1, [], 'neutral')
      ).toThrow('Notes count cannot be negative');
    });

    it('throws for duplicate date', () => {
      const date = new Date('2024-03-15');
      createSummary(date, ['First'], 0, [], 'neutral');
      expect(() =>
        createSummary(date, ['Second'], 0, [], 'positive')
      ).toThrow('already exists');
    });
  });

  describe('updateSummary', () => {
    it('updates highlights', () => {
      const summary = createSummary(new Date('2024-03-15'), ['Original'], 0, [], 'neutral');
      const updated = updateSummary(summary.id, { highlights: ['Updated'] });
      expect(updated.highlights).toEqual(['Updated']);
    });

    it('updates mood', () => {
      const summary = createSummary(new Date('2024-03-15'), ['Test'], 0, [], 'neutral');
      const updated = updateSummary(summary.id, { mood: 'positive' });
      expect(updated.mood).toBe('positive');
    });

    it('throws for non-existent summary', () => {
      expect(() => updateSummary('fake-id', { mood: 'positive' })).toThrow(
        'Summary with id "fake-id" not found'
      );
    });

    it('throws for empty highlights update', () => {
      const summary = createSummary(new Date('2024-03-15'), ['Test'], 0, [], 'neutral');
      expect(() => updateSummary(summary.id, { highlights: [] })).toThrow(
        'Summaries must have at least one highlight'
      );
    });
  });

  describe('deleteSummary', () => {
    it('deletes existing summary', () => {
      const summary = createSummary(new Date('2024-03-15'), ['Test'], 0, [], 'neutral');
      expect(deleteSummary(summary.id)).toBe(true);
      expect(getSummariesCount()).toBe(0);
    });

    it('returns false for non-existent summary', () => {
      expect(deleteSummary('fake-id')).toBe(false);
    });
  });

  describe('getSummaryById', () => {
    it('returns summary by id', () => {
      const summary = createSummary(new Date('2024-03-15'), ['Test'], 0, [], 'neutral');
      const found = getSummaryById(summary.id);
      expect(found).toBeDefined();
      expect(found!.highlights).toEqual(['Test']);
    });

    it('returns undefined for non-existent id', () => {
      expect(getSummaryById('fake-id')).toBeUndefined();
    });
  });

  describe('getSummaryByDate', () => {
    it('finds summary by date', () => {
      createSummary(new Date('2024-03-15'), ['Test'], 0, [], 'neutral');
      const found = getSummaryByDate(new Date('2024-03-15T10:00:00'));
      expect(found).toBeDefined();
      expect(found!.highlights).toEqual(['Test']);
    });

    it('returns undefined for date without summary', () => {
      expect(getSummaryByDate(new Date('2024-03-20'))).toBeUndefined();
    });
  });

  describe('getSummariesByDateRange', () => {
    beforeEach(() => {
      createSummary(new Date('2024-03-10'), ['Day 10'], 1, [], 'positive');
      createSummary(new Date('2024-03-12'), ['Day 12'], 2, [], 'neutral');
      createSummary(new Date('2024-03-15'), ['Day 15'], 3, [], 'negative');
    });

    it('returns summaries within range', () => {
      const result = getSummariesByDateRange({
        start: new Date('2024-03-11'),
        end: new Date('2024-03-14'),
      });
      expect(result).toHaveLength(1);
      expect(result[0].highlights).toEqual(['Day 12']);
    });

    it('returns sorted by date descending', () => {
      const result = getSummariesByDateRange({
        start: new Date('2024-03-09'),
        end: new Date('2024-03-16'),
      });
      expect(result[0].highlights).toEqual(['Day 15']);
      expect(result[2].highlights).toEqual(['Day 10']);
    });
  });

  describe('getRecentSummaries', () => {
    beforeEach(() => {
      createSummary(new Date('2024-03-10'), ['Day 10'], 1, [], 'positive');
      createSummary(new Date('2024-03-11'), ['Day 11'], 2, [], 'neutral');
      createSummary(new Date('2024-03-12'), ['Day 12'], 3, [], 'negative');
    });

    it('returns specified number of recent summaries', () => {
      const result = getRecentSummaries(2);
      expect(result).toHaveLength(2);
      expect(result[0].highlights).toEqual(['Day 12']);
    });

    it('defaults to 7', () => {
      const result = getRecentSummaries();
      expect(result).toHaveLength(3); // only 3 available
    });
  });

  describe('getMoodDistribution', () => {
    beforeEach(() => {
      createSummary(new Date('2024-03-10'), ['A'], 0, [], 'positive');
      createSummary(new Date('2024-03-11'), ['B'], 0, [], 'positive');
      createSummary(new Date('2024-03-12'), ['C'], 0, [], 'neutral');
      createSummary(new Date('2024-03-13'), ['D'], 0, [], 'negative');
    });

    it('returns mood counts', () => {
      const dist = getMoodDistribution();
      expect(dist.positive).toBe(2);
      expect(dist.neutral).toBe(1);
      expect(dist.negative).toBe(1);
    });

    it('filters by date range', () => {
      const dist = getMoodDistribution({
        start: new Date('2024-03-11'),
        end: new Date('2024-03-12'),
      });
      expect(dist.positive).toBe(1);
      expect(dist.neutral).toBe(1);
      expect(dist.negative).toBe(0);
    });
  });

  describe('getWeeklyOverview', () => {
    it('returns weekly overview with summaries', () => {
      const weekStart = new Date('2024-03-10'); // Sunday
      createSummary(new Date('2024-03-10'), ['Sun'], 2, mockSnapshots, 'positive');
      createSummary(new Date('2024-03-11'), ['Mon'], 3, mockSnapshots, 'positive');
      createSummary(new Date('2024-03-12'), ['Tue'], 1, [], 'neutral');

      const overview = getWeeklyOverview(weekStart);
      expect(overview.summaries).toHaveLength(3);
      expect(overview.totalNotes).toBe(6);
      expect(overview.dominantMood).toBe('positive');
      expect(overview.completeness).toBeCloseTo((3 / 7) * 100, 0);
    });

    it('handles week with no summaries', () => {
      const weekStart = new Date('2024-04-01');
      const overview = getWeeklyOverview(weekStart);
      expect(overview.summaries).toHaveLength(0);
      expect(overview.totalNotes).toBe(0);
      expect(overview.completeness).toBe(0);
    });
  });
});
