import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  formatDate,
  getRelativeTime,
  isWithinDateRange,
  getDaysBetween,
  startOfDay,
  endOfDay,
  getWeekRange,
  getMonthRange,
} from './dateUtils';

describe('dateUtils', () => {
  describe('formatDate', () => {
    const date = new Date('2024-03-15T10:30:00Z');

    it('formats date in short format by default', () => {
      const result = formatDate(date, 'short');
      expect(result).toMatch(/03\/15\/2024/);
    });

    it('formats date in long format', () => {
      const result = formatDate(date, 'long');
      expect(result).toContain('2024');
      expect(result).toContain('March');
      expect(result).toContain('15');
    });

    it('formats date in ISO format', () => {
      const result = formatDate(date, 'iso');
      expect(result).toBe('2024-03-15T10:30:00.000Z');
    });

    it('throws for invalid date', () => {
      expect(() => formatDate(new Date('invalid'), 'short')).toThrow('Invalid date provided');
    });

    it('uses short format when no format specified', () => {
      const result = formatDate(date);
      expect(result).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    });
  });

  describe('getRelativeTime', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2024-03-15T12:00:00Z'));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('returns "just now" for less than 60 seconds ago', () => {
      const date = new Date('2024-03-15T11:59:30Z');
      expect(getRelativeTime(date)).toBe('just now');
    });

    it('returns minutes ago', () => {
      const date = new Date('2024-03-15T11:55:00Z');
      expect(getRelativeTime(date)).toBe('5 minutes ago');
    });

    it('returns singular minute', () => {
      const date = new Date('2024-03-15T11:59:00Z');
      expect(getRelativeTime(date)).toBe('1 minute ago');
    });

    it('returns hours ago', () => {
      const date = new Date('2024-03-15T09:00:00Z');
      expect(getRelativeTime(date)).toBe('3 hours ago');
    });

    it('returns singular hour', () => {
      const date = new Date('2024-03-15T11:00:00Z');
      expect(getRelativeTime(date)).toBe('1 hour ago');
    });

    it('returns days ago', () => {
      const date = new Date('2024-03-13T12:00:00Z');
      expect(getRelativeTime(date)).toBe('2 days ago');
    });

    it('returns weeks ago', () => {
      const date = new Date('2024-02-29T12:00:00Z');
      expect(getRelativeTime(date)).toBe('2 weeks ago');
    });

    it('returns months ago', () => {
      const date = new Date('2024-01-15T12:00:00Z');
      expect(getRelativeTime(date)).toBe('2 months ago');
    });

    it('returns years ago', () => {
      const date = new Date('2022-03-15T12:00:00Z');
      expect(getRelativeTime(date)).toBe('2 years ago');
    });
  });

  describe('isWithinDateRange', () => {
    const range = {
      start: new Date('2024-03-01'),
      end: new Date('2024-03-31'),
    };

    it('returns true for date within range', () => {
      expect(isWithinDateRange(new Date('2024-03-15'), range)).toBe(true);
    });

    it('returns true for date at range start', () => {
      expect(isWithinDateRange(new Date('2024-03-01'), range)).toBe(true);
    });

    it('returns true for date at range end', () => {
      expect(isWithinDateRange(new Date('2024-03-31'), range)).toBe(true);
    });

    it('returns false for date before range', () => {
      expect(isWithinDateRange(new Date('2024-02-28'), range)).toBe(false);
    });

    it('returns false for date after range', () => {
      expect(isWithinDateRange(new Date('2024-04-01'), range)).toBe(false);
    });
  });

  describe('getDaysBetween', () => {
    it('returns correct number of days between two dates', () => {
      const start = new Date('2024-03-01');
      const end = new Date('2024-03-10');
      expect(getDaysBetween(start, end)).toBe(9);
    });

    it('returns 0 for same day', () => {
      const date = new Date('2024-03-01');
      expect(getDaysBetween(date, date)).toBe(0);
    });

    it('handles month boundaries', () => {
      const start = new Date('2024-02-28');
      const end = new Date('2024-03-01');
      expect(getDaysBetween(start, end)).toBe(2);
    });
  });

  describe('startOfDay', () => {
    it('sets time to midnight', () => {
      const date = new Date('2024-03-15T15:30:45.123Z');
      const result = startOfDay(date);
      expect(result.getHours()).toBe(0);
      expect(result.getMinutes()).toBe(0);
      expect(result.getSeconds()).toBe(0);
      expect(result.getMilliseconds()).toBe(0);
    });

    it('does not mutate the original date', () => {
      const date = new Date('2024-03-15T15:30:45.123Z');
      startOfDay(date);
      expect(date.getHours()).toBe(15);
    });
  });

  describe('endOfDay', () => {
    it('sets time to end of day', () => {
      const date = new Date('2024-03-15T10:00:00Z');
      const result = endOfDay(date);
      expect(result.getHours()).toBe(23);
      expect(result.getMinutes()).toBe(59);
      expect(result.getSeconds()).toBe(59);
      expect(result.getMilliseconds()).toBe(999);
    });

    it('does not mutate the original date', () => {
      const date = new Date('2024-03-15T10:00:00Z');
      endOfDay(date);
      expect(date.getHours()).toBe(10);
    });
  });

  describe('getWeekRange', () => {
    it('returns range starting on Sunday and ending on Saturday', () => {
      const date = new Date('2024-03-13'); // Wednesday
      const range = getWeekRange(date);
      expect(range.start.getDay()).toBe(0); // Sunday
      expect(range.end.getDay()).toBe(6); // Saturday
    });

    it('range spans exactly 7 days', () => {
      const date = new Date('2024-03-15');
      const range = getWeekRange(date);
      const days = getDaysBetween(range.start, range.end);
      expect(days).toBe(6);
    });
  });

  describe('getMonthRange', () => {
    it('returns correct range for March 2024', () => {
      const date = new Date('2024-03-15');
      const range = getMonthRange(date);
      expect(range.start.getDate()).toBe(1);
      expect(range.start.getMonth()).toBe(2); // March is 2 (0-based)
      expect(range.end.getDate()).toBe(31);
    });

    it('handles February correctly in leap year', () => {
      const date = new Date('2024-02-15');
      const range = getMonthRange(date);
      expect(range.end.getDate()).toBe(29);
    });

    it('handles February correctly in non-leap year', () => {
      const date = new Date('2023-02-15');
      const range = getMonthRange(date);
      expect(range.end.getDate()).toBe(28);
    });
  });
});
