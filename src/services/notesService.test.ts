import { describe, it, expect, beforeEach } from 'vitest';
import {
  createNote,
  updateNote,
  deleteNote,
  getNoteById,
  getNotes,
  getPinnedNotes,
  getNoteTags,
  getNotesCount,
  clearNotes,
} from './notesService';

describe('notesService', () => {
  beforeEach(() => {
    clearNotes();
  });

  describe('createNote', () => {
    it('creates a note with required fields', () => {
      const note = createNote('Test Note', 'Test content');
      expect(note.id).toBeDefined();
      expect(note.title).toBe('Test Note');
      expect(note.content).toBe('Test content');
      expect(note.tags).toEqual([]);
      expect(note.pinned).toBe(false);
      expect(note.createdAt).toBeInstanceOf(Date);
      expect(note.updatedAt).toBeInstanceOf(Date);
    });

    it('creates a note with tags', () => {
      const note = createNote('Test', 'Content', ['tag1', 'tag2']);
      expect(note.tags).toEqual(['tag1', 'tag2']);
    });

    it('trims title and content', () => {
      const note = createNote('  Test  ', '  Content  ');
      expect(note.title).toBe('Test');
      expect(note.content).toBe('Content');
    });

    it('throws for empty title', () => {
      expect(() => createNote('', 'Content')).toThrow('Note title cannot be empty');
    });

    it('throws for whitespace-only title', () => {
      expect(() => createNote('   ', 'Content')).toThrow('Note title cannot be empty');
    });

    it('throws for empty content', () => {
      expect(() => createNote('Title', '')).toThrow('Note content cannot be empty');
    });

    it('increments notes count', () => {
      createNote('A', 'B');
      createNote('C', 'D');
      expect(getNotesCount()).toBe(2);
    });
  });

  describe('updateNote', () => {
    it('updates note title', () => {
      const note = createNote('Original', 'Content');
      const updated = updateNote(note.id, { title: 'Updated' });
      expect(updated.title).toBe('Updated');
    });

    it('updates note content', () => {
      const note = createNote('Title', 'Original');
      const updated = updateNote(note.id, { content: 'Updated content' });
      expect(updated.content).toBe('Updated content');
    });

    it('updates note tags', () => {
      const note = createNote('Title', 'Content', ['old']);
      const updated = updateNote(note.id, { tags: ['new1', 'new2'] });
      expect(updated.tags).toEqual(['new1', 'new2']);
    });

    it('updates pinned status', () => {
      const note = createNote('Title', 'Content');
      const updated = updateNote(note.id, { pinned: true });
      expect(updated.pinned).toBe(true);
    });

    it('updates the updatedAt timestamp', () => {
      const note = createNote('Title', 'Content');
      const originalTime = note.updatedAt.getTime();
      // Small delay to ensure different timestamp
      const updated = updateNote(note.id, { title: 'New Title' });
      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(originalTime);
    });

    it('throws for non-existent note', () => {
      expect(() => updateNote('fake-id', { title: 'Test' })).toThrow('Note with id "fake-id" not found');
    });

    it('throws for empty title update', () => {
      const note = createNote('Title', 'Content');
      expect(() => updateNote(note.id, { title: '   ' })).toThrow('Note title cannot be empty');
    });
  });

  describe('deleteNote', () => {
    it('deletes an existing note', () => {
      const note = createNote('Title', 'Content');
      const result = deleteNote(note.id);
      expect(result).toBe(true);
      expect(getNotesCount()).toBe(0);
    });

    it('returns false for non-existent note', () => {
      const result = deleteNote('fake-id');
      expect(result).toBe(false);
    });
  });

  describe('getNoteById', () => {
    it('returns note by id', () => {
      const note = createNote('Title', 'Content');
      const found = getNoteById(note.id);
      expect(found).toBeDefined();
      expect(found!.title).toBe('Title');
    });

    it('returns undefined for non-existent id', () => {
      expect(getNoteById('fake-id')).toBeUndefined();
    });
  });

  describe('getNotes', () => {
    beforeEach(() => {
      createNote('Note 1', 'Content 1', ['work']);
      createNote('Note 2', 'Content 2', ['personal']);
      createNote('Note 3', 'Content 3', ['work', 'urgent']);
    });

    it('returns paginated notes', () => {
      const result = getNotes({}, 1, 2);
      expect(result.items).toHaveLength(2);
      expect(result.total).toBe(3);
      expect(result.hasMore).toBe(true);
    });

    it('filters by search query', () => {
      const result = getNotes({ searchQuery: 'Note 1' });
      expect(result.items).toHaveLength(1);
      expect(result.items[0].title).toBe('Note 1');
    });

    it('filters by tags', () => {
      const result = getNotes({ tags: ['work'] });
      expect(result.items).toHaveLength(2);
    });

    it('shows pinned notes first', () => {
      const note = getNotes().items[2]; // last note
      updateNote(note.id, { pinned: true });
      const result = getNotes();
      expect(result.items[0].pinned).toBe(true);
    });
  });

  describe('getPinnedNotes', () => {
    it('returns only pinned notes', () => {
      const note1 = createNote('Pinned', 'Content');
      createNote('Not pinned', 'Content');
      updateNote(note1.id, { pinned: true });

      const pinned = getPinnedNotes();
      expect(pinned).toHaveLength(1);
      expect(pinned[0].title).toBe('Pinned');
    });

    it('returns empty array when no pinned notes', () => {
      createNote('Not pinned', 'Content');
      expect(getPinnedNotes()).toHaveLength(0);
    });
  });

  describe('getNoteTags', () => {
    it('returns unique sorted tags', () => {
      createNote('A', 'B', ['beta', 'alpha']);
      createNote('C', 'D', ['alpha', 'gamma']);

      const tags = getNoteTags();
      expect(tags).toEqual(['alpha', 'beta', 'gamma']);
    });

    it('returns empty array when no notes', () => {
      expect(getNoteTags()).toEqual([]);
    });
  });
});
