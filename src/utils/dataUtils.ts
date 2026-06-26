import type { FilterOptions, PaginatedResult } from '../types';

export function paginate<T>(items: T[], page: number, pageSize: number): PaginatedResult<T> {
  if (page < 1) throw new Error('Page must be >= 1');
  if (pageSize < 1) throw new Error('Page size must be >= 1');

  const total = items.length;
  const startIndex = (page - 1) * pageSize;
  const paginatedItems = items.slice(startIndex, startIndex + pageSize);

  return {
    items: paginatedItems,
    total,
    page,
    pageSize,
    hasMore: startIndex + pageSize < total,
  };
}

export function filterBySearch<T extends Record<string, unknown>>(
  items: T[],
  query: string,
  fields: (keyof T)[]
): T[] {
  if (!query.trim()) return items;

  const lowerQuery = query.toLowerCase();
  return items.filter((item) =>
    fields.some((field) => {
      const value = item[field];
      if (typeof value === 'string') {
        return value.toLowerCase().includes(lowerQuery);
      }
      if (Array.isArray(value)) {
        return value.some(
          (v) => typeof v === 'string' && v.toLowerCase().includes(lowerQuery)
        );
      }
      return false;
    })
  );
}

export function sortItems<T>(
  items: T[],
  sortBy: keyof T,
  sortOrder: 'asc' | 'desc' = 'asc'
): T[] {
  return [...items].sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];

    if (aVal === bVal) return 0;
    if (aVal === null || aVal === undefined) return 1;
    if (bVal === null || bVal === undefined) return -1;

    let comparison: number;
    if (aVal instanceof Date && bVal instanceof Date) {
      comparison = aVal.getTime() - bVal.getTime();
    } else if (typeof aVal === 'string' && typeof bVal === 'string') {
      comparison = aVal.localeCompare(bVal);
    } else if (typeof aVal === 'number' && typeof bVal === 'number') {
      comparison = aVal - bVal;
    } else {
      comparison = String(aVal).localeCompare(String(bVal));
    }

    return sortOrder === 'desc' ? -comparison : comparison;
  });
}

export function groupBy<T>(items: T[], key: keyof T): Record<string, T[]> {
  return items.reduce(
    (acc, item) => {
      const groupKey = String(item[key]);
      if (!acc[groupKey]) {
        acc[groupKey] = [];
      }
      acc[groupKey].push(item);
      return acc;
    },
    {} as Record<string, T[]>
  );
}

export function uniqueBy<T>(items: T[], key: keyof T): T[] {
  const seen = new Set<unknown>();
  return items.filter((item) => {
    const value = item[key];
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}

export function applyFilters<T extends { tags?: string[]; createdAt?: Date }>(
  items: T[],
  options: FilterOptions
): T[] {
  let filtered = [...items];

  if (options.tags && options.tags.length > 0) {
    filtered = filtered.filter(
      (item) =>
        item.tags && options.tags!.some((tag) => item.tags!.includes(tag))
    );
  }

  if (options.dateRange) {
    filtered = filtered.filter(
      (item) =>
        item.createdAt &&
        item.createdAt >= options.dateRange!.start &&
        item.createdAt <= options.dateRange!.end
    );
  }

  return filtered;
}
