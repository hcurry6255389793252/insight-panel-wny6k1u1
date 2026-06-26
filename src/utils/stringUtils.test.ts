import { describe, it, expect } from 'vitest';
import {
  truncate,
  slugify,
  capitalize,
  titleCase,
  extractTags,
  highlightMatch,
  generateId,
  wordCount,
  stripHtml,
} from './stringUtils';

describe('stringUtils', () => {
  describe('truncate', () => {
    it('returns original text if shorter than maxLength', () => {
      expect(truncate('hello', 10)).toBe('hello');
    });

    it('truncates text and adds suffix', () => {
      expect(truncate('hello world', 8)).toBe('hello...');
    });

    it('uses custom suffix', () => {
      expect(truncate('hello world', 9, '…')).toBe('hello wo…');
    });

    it('handles exact length', () => {
      expect(truncate('hello', 5)).toBe('hello');
    });
  });

  describe('slugify', () => {
    it('converts to lowercase slug', () => {
      expect(slugify('Hello World')).toBe('hello-world');
    });

    it('removes special characters', () => {
      expect(slugify('Hello! @World#')).toBe('hello-world');
    });

    it('replaces multiple spaces with single dash', () => {
      expect(slugify('hello   world')).toBe('hello-world');
    });

    it('trims leading and trailing dashes', () => {
      expect(slugify(' -hello world- ')).toBe('hello-world');
    });

    it('handles underscores', () => {
      expect(slugify('hello_world')).toBe('hello-world');
    });
  });

  describe('capitalize', () => {
    it('capitalizes first letter', () => {
      expect(capitalize('hello')).toBe('Hello');
    });

    it('returns empty string for empty input', () => {
      expect(capitalize('')).toBe('');
    });

    it('handles single character', () => {
      expect(capitalize('h')).toBe('H');
    });

    it('preserves rest of string', () => {
      expect(capitalize('hELLO')).toBe('HELLO');
    });
  });

  describe('titleCase', () => {
    it('capitalizes each word', () => {
      expect(titleCase('hello world')).toBe('Hello World');
    });

    it('handles single word', () => {
      expect(titleCase('hello')).toBe('Hello');
    });

    it('handles already title cased', () => {
      expect(titleCase('Hello World')).toBe('Hello World');
    });
  });

  describe('extractTags', () => {
    it('extracts hashtags from text', () => {
      const result = extractTags('Hello #world and #test');
      expect(result).toEqual(['world', 'test']);
    });

    it('returns empty array for no tags', () => {
      expect(extractTags('Hello world')).toEqual([]);
    });

    it('handles tags with hyphens', () => {
      const result = extractTags('#my-tag is here');
      expect(result).toEqual(['my-tag']);
    });

    it('handles multiple tags together', () => {
      const result = extractTags('#one #two #three');
      expect(result).toEqual(['one', 'two', 'three']);
    });
  });

  describe('highlightMatch', () => {
    it('wraps matching text in mark tags', () => {
      expect(highlightMatch('Hello World', 'World')).toBe('Hello <mark>World</mark>');
    });

    it('is case-insensitive', () => {
      expect(highlightMatch('Hello World', 'hello')).toBe('<mark>Hello</mark> World');
    });

    it('returns original for empty query', () => {
      expect(highlightMatch('Hello World', '')).toBe('Hello World');
    });

    it('escapes regex special characters', () => {
      expect(highlightMatch('price is $10.00', '$10.00')).toBe('price is <mark>$10.00</mark>');
    });

    it('highlights multiple occurrences', () => {
      expect(highlightMatch('ha ha ha', 'ha')).toBe('<mark>ha</mark> <mark>ha</mark> <mark>ha</mark>');
    });
  });

  describe('generateId', () => {
    it('generates a string id', () => {
      const id = generateId();
      expect(typeof id).toBe('string');
      expect(id.length).toBeGreaterThan(0);
    });

    it('generates unique ids', () => {
      const ids = new Set(Array.from({ length: 100 }, () => generateId()));
      expect(ids.size).toBe(100);
    });

    it('contains a hyphen separator', () => {
      const id = generateId();
      expect(id).toContain('-');
    });
  });

  describe('wordCount', () => {
    it('counts words in a sentence', () => {
      expect(wordCount('hello world foo')).toBe(3);
    });

    it('returns 0 for empty string', () => {
      expect(wordCount('')).toBe(0);
    });

    it('returns 0 for whitespace only', () => {
      expect(wordCount('   ')).toBe(0);
    });

    it('handles multiple spaces between words', () => {
      expect(wordCount('hello   world')).toBe(2);
    });
  });

  describe('stripHtml', () => {
    it('removes HTML tags', () => {
      expect(stripHtml('<p>Hello <b>World</b></p>')).toBe('Hello World');
    });

    it('returns plain text unchanged', () => {
      expect(stripHtml('Hello World')).toBe('Hello World');
    });

    it('handles self-closing tags', () => {
      expect(stripHtml('Hello<br/>World')).toBe('HelloWorld');
    });

    it('handles empty string', () => {
      expect(stripHtml('')).toBe('');
    });
  });
});
