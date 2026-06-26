import { describe, it, expect } from 'vitest';
import {
  paginate,
  filterBySearch,
  sortItems,
  groupBy,
  uniqueBy,
  applyFilters,
} from './dataUtils';

describe('dataUtils', () => {
  describe('paginate', () => {
    const items = Array.from({ length: 25 }, (_, i) => ({ id: i + 1 }));

    it('returns first page correctly', () => {
      const result = paginate(items, 1, 10);
      expect(result.items).toHaveLength(10);
      expect(result.total).toBe(25);
      expect(result.page).toBe(1);
      expect(result.pageSize).toBe(10);
      expect(result.hasMore).toBe(true);
    });

    it('returns last page correctly', () => {
      const result = paginate(items, 3, 10);
      expect(result.items).toHaveLength(5);
      expect(result.hasMore).toBe(false);
    });

    it('returns empty items for page beyond data', () => {
      const result = paginate(items, 5, 10);
      expect(result.items).toHaveLength(0);
      expect(result.hasMore).toBe(false);
    });

    it('throws for page < 1', () => {
      expect(() => paginate(items, 0, 10)).toThrow('Page must be >= 1');
    });

    it('throws for pageSize < 1', () => {
      expect(() => paginate(items, 1, 0)).toThrow('Page size must be >= 1');
    });

    it('handles single item pages', () => {
      const result = paginate(items, 1, 1);
      expect(result.items).toHaveLength(1);
      expect(result.hasMore).toBe(true);
    });
  });

  describe('filterBySearch', () => {
    const items = [
      { id: 1, title: 'Hello World', tags: ['greeting', 'test'] },
      { id: 2, title: 'Goodbye Moon', tags: ['farewell'] },
      { id: 3, title: 'hello again', tags: ['greeting'] },
    ];

    it('filters by string field', () => {
      const result = filterBySearch(items, 'hello', ['title']);
      expect(result).toHaveLength(2);
    });

    it('is case-insensitive', () => {
      const result = filterBySearch(items, 'HELLO', ['title']);
      expect(result).toHaveLength(2);
    });

    it('filters by array field', () => {
      const result = filterBySearch(items, 'greeting', ['tags']);
      expect(result).toHaveLength(2);
    });

    it('returns all items for empty query', () => {
      const result = filterBySearch(items, '', ['title']);
      expect(result).toHaveLength(3);
    });

    it('returns all items for whitespace query', () => {
      const result = filterBySearch(items, '   ', ['title']);
      expect(result).toHaveLength(3);
    });

    it('returns empty array for no matches', () => {
      const result = filterBySearch(items, 'xyz', ['title']);
      expect(result).toHaveLength(0);
    });

    it('searches multiple fields', () => {
      const result = filterBySearch(items, 'farewell', ['title', 'tags']);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(2);
    });
  });

  describe('sortItems', () => {
    const items = [
      { name: 'Charlie', age: 30 },
      { name: 'Alice', age: 25 },
      { name: 'Bob', age: 35 },
    ];

    it('sorts strings ascending', () => {
      const result = sortItems(items, 'name', 'asc');
      expect(result[0].name).toBe('Alice');
      expect(result[2].name).toBe('Charlie');
    });

    it('sorts strings descending', () => {
      const result = sortItems(items, 'name', 'desc');
      expect(result[0].name).toBe('Charlie');
      expect(result[2].name).toBe('Alice');
    });

    it('sorts numbers ascending', () => {
      const result = sortItems(items, 'age', 'asc');
      expect(result[0].age).toBe(25);
      expect(result[2].age).toBe(35);
    });

    it('sorts numbers descending', () => {
      const result = sortItems(items, 'age', 'desc');
      expect(result[0].age).toBe(35);
      expect(result[2].age).toBe(25);
    });

    it('does not mutate original array', () => {
      sortItems(items, 'name', 'asc');
      expect(items[0].name).toBe('Charlie');
    });

    it('handles null values', () => {
      const withNull = [{ v: 'a' }, { v: null }, { v: 'b' }] as { v: string | null }[];
      const result = sortItems(withNull, 'v', 'asc');
      expect(result[2].v).toBeNull();
    });

    it('handles Date values', () => {
      const dates = [
        { d: new Date('2024-03-15') },
        { d: new Date('2024-01-01') },
        { d: new Date('2024-06-30') },
      ];
      const result = sortItems(dates, 'd', 'asc');
      expect(result[0].d.getMonth()).toBe(0); // January
      expect(result[2].d.getMonth()).toBe(5); // June
    });
  });

  describe('groupBy', () => {
    const items = [
      { category: 'A', value: 1 },
      { category: 'B', value: 2 },
      { category: 'A', value: 3 },
      { category: 'B', value: 4 },
      { category: 'C', value: 5 },
    ];

    it('groups items by key', () => {
      const result = groupBy(items, 'category');
      expect(Object.keys(result)).toHaveLength(3);
      expect(result['A']).toHaveLength(2);
      expect(result['B']).toHaveLength(2);
      expect(result['C']).toHaveLength(1);
    });

    it('handles empty array', () => {
      const result = groupBy([], 'category');
      expect(Object.keys(result)).toHaveLength(0);
    });
  });

  describe('uniqueBy', () => {
    const items = [
      { id: 1, name: 'Alice' },
      { id: 2, name: 'Bob' },
      { id: 1, name: 'Alice Duplicate' },
      { id: 3, name: 'Charlie' },
    ];

    it('removes duplicates based on key', () => {
      const result = uniqueBy(items, 'id');
      expect(result).toHaveLength(3);
    });

    it('keeps first occurrence', () => {
      const result = uniqueBy(items, 'id');
      const alice = result.find((i) => i.id === 1);
      expect(alice?.name).toBe('Alice');
    });

    it('handles empty array', () => {
      const result = uniqueBy([], 'id');
      expect(result).toHaveLength(0);
    });
  });

  describe('applyFilters', () => {
    const items = [
      { tags: ['work', 'urgent'], createdAt: new Date('2024-03-10') },
      { tags: ['personal'], createdAt: new Date('2024-03-15') },
      { tags: ['work'], createdAt: new Date('2024-03-20') },
    ];

    it('filters by tags', () => {
      const result = applyFilters(items, { tags: ['urgent'] });
      expect(result).toHaveLength(1);
    });

    it('filters by date range', () => {
      const result = applyFilters(items, {
        dateRange: {
          start: new Date('2024-03-12'),
          end: new Date('2024-03-18'),
        },
      });
      expect(result).toHaveLength(1);
    });

    it('combines tag and date filters', () => {
      const result = applyFilters(items, {
        tags: ['work'],
        dateRange: {
          start: new Date('2024-03-01'),
          end: new Date('2024-03-12'),
        },
      });
      expect(result).toHaveLength(1);
    });

    it('returns all items with no filters', () => {
      const result = applyFilters(items, {});
      expect(result).toHaveLength(3);
    });
  });
});
