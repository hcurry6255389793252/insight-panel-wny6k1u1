import type { Note, FilterOptions, PaginatedResult } from '../types';
import { generateId } from '../utils/stringUtils';
import { paginate, filterBySearch, sortItems, applyFilters } from '../utils/dataUtils';

let notes: Note[] = [];

export function createNote(title: string, content: string, tags: string[] = []): Note {
  if (!title.trim()) throw new Error('Note title cannot be empty');
  if (!content.trim()) throw new Error('Note content cannot be empty');

  const now = new Date();
  const note: Note = {
    id: generateId(),
    title: title.trim(),
    content: content.trim(),
    tags,
    createdAt: now,
    updatedAt: now,
    pinned: false,
  };

  notes.push(note);
  return note;
}

export function updateNote(
  id: string,
  updates: Partial<Pick<Note, 'title' | 'content' | 'tags' | 'pinned'>>
): Note {
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) throw new Error(`Note with id "${id}" not found`);

  if (updates.title !== undefined && !updates.title.trim()) {
    throw new Error('Note title cannot be empty');
  }

  notes[index] = {
    ...notes[index],
    ...updates,
    updatedAt: new Date(),
  };

  return notes[index];
}

export function deleteNote(id: string): boolean {
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) return false;
  notes.splice(index, 1);
  return true;
}

export function getNoteById(id: string): Note | undefined {
  return notes.find((n) => n.id === id);
}

export function getNotes(
  options: FilterOptions = {},
  page: number = 1,
  pageSize: number = 10
): PaginatedResult<Note> {
  let filtered = applyFilters(notes, options) as Note[];

  if (options.searchQuery) {
    filtered = filterBySearch(
      filtered as unknown as Record<string, unknown>[],
      options.searchQuery,
      ['title', 'content', 'tags'] as (keyof Record<string, unknown>)[]
    ) as unknown as Note[];
  }

  if (options.sortBy) {
    filtered = sortItems(filtered, options.sortBy as keyof Note, options.sortOrder);
  } else {
    filtered = sortItems(filtered, 'createdAt', 'desc');
  }

  // Pinned notes first
  filtered.sort((a, b) => (a.pinned === b.pinned ? 0 : a.pinned ? -1 : 1));

  return paginate(filtered, page, pageSize);
}

export function getPinnedNotes(): Note[] {
  return notes.filter((n) => n.pinned);
}

export function getNoteTags(): string[] {
  const allTags = notes.flatMap((n) => n.tags);
  return [...new Set(allTags)].sort();
}

export function getNotesCount(): number {
  return notes.length;
}

export function clearNotes(): void {
  notes = [];
}
