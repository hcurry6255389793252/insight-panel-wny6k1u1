import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePagination } from './usePagination';

describe('usePagination', () => {
  const items = Array.from({ length: 25 }, (_, i) => i + 1);

  it('returns first page of items', () => {
    const { result } = renderHook(() => usePagination(items, 10));
    expect(result.current.pageItems).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(result.current.currentPage).toBe(1);
    expect(result.current.totalPages).toBe(3);
  });

  it('reports hasNextPage and hasPrevPage correctly', () => {
    const { result } = renderHook(() => usePagination(items, 10));
    expect(result.current.hasNextPage).toBe(true);
    expect(result.current.hasPrevPage).toBe(false);
  });

  it('navigates to next page', () => {
    const { result } = renderHook(() => usePagination(items, 10));

    act(() => {
      result.current.nextPage();
    });

    expect(result.current.currentPage).toBe(2);
    expect(result.current.pageItems).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
  });

  it('navigates to previous page', () => {
    const { result } = renderHook(() => usePagination(items, 10));

    act(() => {
      result.current.goToPage(2);
    });
    act(() => {
      result.current.prevPage();
    });

    expect(result.current.currentPage).toBe(1);
  });

  it('does not go past last page', () => {
    const { result } = renderHook(() => usePagination(items, 10));

    act(() => {
      result.current.goToPage(3);
    });
    act(() => {
      result.current.nextPage();
    });

    expect(result.current.currentPage).toBe(3);
    expect(result.current.hasNextPage).toBe(false);
  });

  it('does not go before first page', () => {
    const { result } = renderHook(() => usePagination(items, 10));

    act(() => {
      result.current.prevPage();
    });

    expect(result.current.currentPage).toBe(1);
  });

  it('goToPage clamps to valid range', () => {
    const { result } = renderHook(() => usePagination(items, 10));

    act(() => {
      result.current.goToPage(100);
    });
    expect(result.current.currentPage).toBe(3);

    act(() => {
      result.current.goToPage(-5);
    });
    expect(result.current.currentPage).toBe(1);
  });

  it('setPageSize resets to page 1', () => {
    const { result } = renderHook(() => usePagination(items, 10));

    act(() => {
      result.current.goToPage(2);
    });
    act(() => {
      result.current.setPageSize(5);
    });

    expect(result.current.currentPage).toBe(1);
    expect(result.current.pageSize).toBe(5);
    expect(result.current.totalPages).toBe(5);
  });

  it('handles empty items', () => {
    const { result } = renderHook(() => usePagination([], 10));
    expect(result.current.pageItems).toEqual([]);
    expect(result.current.totalPages).toBe(1);
    expect(result.current.hasNextPage).toBe(false);
  });
});
