import type {Category, TermEntry, ZoomLevel} from '../types';
import {CATEGORIES} from '../data/seedTerms';

export interface TermValidationResult {
  valid: boolean;
  normalized: string;
  error?: string;
}

export interface ParsedSearchQuery {
  textQuery: string;
  tagFilters: string[];
  hasSearchPrefix: boolean;
}

export interface FilterLibraryOptions {
  query?: string;
  category?: Category | 'All';
  activeTag?: string | null;
}

export function normalizeTag(rawTag: string): string {
  return rawTag
    .trim()
    .replace(/^#+/, '')
    .toLowerCase()
    .replace(/\s+/g, '-');
}

export function validateTermInput(input: string): TermValidationResult {
  const normalized = input.trim().replace(/\s+/g, ' ');
  if (normalized.length < 2) {
    return {
      valid: false,
      normalized,
      error: 'Please enter a term (at least 2 characters).',
    };
  }
  if (normalized.length > 80) {
    return {
      valid: false,
      normalized,
      error: 'Please keep the term under 80 characters.',
    };
  }
  return {
    valid: true,
    normalized,
  };
}

export function parseSearchQuery(raw: string): ParsedSearchQuery {
  const trimmed = raw.trim();
  const hasSearchPrefix = /^search:\s*/i.test(trimmed);
  const withoutPrefix = hasSearchPrefix
    ? trimmed.replace(/^search:\s*/i, '').trim()
    : trimmed;

  const tagFilters: string[] = [];
  const textParts: string[] = [];

  for (const token of withoutPrefix.split(/\s+/).filter(Boolean)) {
    if (token.startsWith('#') && token.length > 1) {
      const normalized = normalizeTag(token);
      if (normalized && !tagFilters.includes(normalized)) {
        tagFilters.push(normalized);
      }
    } else {
      textParts.push(token);
    }
  }

  return {
    textQuery: textParts.join(' ').trim(),
    tagFilters,
    hasSearchPrefix,
  };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsWholeWordPhrase(text: string, query: string): boolean {
  if (!text || !query) return false;
  const tokens = query
    .trim()
    .split(/\s+/)
    .map(escapeRegExp)
    .filter(Boolean);
  if (tokens.length === 0) return false;
  const pattern = new RegExp(`\\b${tokens.join('\\s+')}\\b`, 'i');
  return pattern.test(text);
}

function scoreEntryMatch(entry: TermEntry, textQuery: string): number {
  if (!textQuery) return 0;
  const q = textQuery.toLowerCase();
  const termLower = entry.term.toLowerCase();

  if (termLower === q) return 100;
  if (termLower.startsWith(q)) return 80;
  if (termLower.includes(q)) return 60;
  if (entry.tags.some((tag) => normalizeTag(tag).includes(q))) return 45;
  if (containsWholeWordPhrase(entry.definition, textQuery)) return 30;

  const deeperText = [
    entry.functionExplanation ?? '',
    entry.conceptExplanation ?? '',
    entry.bigPicture?.example ?? '',
    entry.bigPicture?.architectureNote ?? '',
  ].join(' ');

  if (containsWholeWordPhrase(deeperText, textQuery)) return 15;
  return -1;
}

export function filterLibraryEntries(
  entries: TermEntry[],
  options: FilterLibraryOptions = {},
): TermEntry[] {
  const {query = '', category = 'All', activeTag = null} = options;
  const parsed = parseSearchQuery(query);
  const requiredTags = [...parsed.tagFilters];

  if (activeTag) {
    const normalizedActive = normalizeTag(activeTag);
    if (normalizedActive && !requiredTags.includes(normalizedActive)) {
      requiredTags.push(normalizedActive);
    }
  }

  const scored = entries
    .filter((entry) => {
      if (category !== 'All' && entry.category !== category) {
        return false;
      }
      if (requiredTags.length > 0) {
        const entryTags = entry.tags.map(normalizeTag);
        const matchesAllTags = requiredTags.every((reqTag) =>
          entryTags.some((t) => t === reqTag || t.includes(reqTag)),
        );
        if (!matchesAllTags) {
          return false;
        }
      }
      return true;
    })
    .map((entry) => ({
      entry,
      score: scoreEntryMatch(entry, parsed.textQuery),
    }))
    .filter((item) => item.score >= 0);

  if (!parsed.textQuery) {
    return scored.map((item) => item.entry);
  }

  return scored
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.entry.term.localeCompare(b.entry.term);
    })
    .map((item) => item.entry);
}

export function isZoomLevelLoaded(entry: TermEntry, level: ZoomLevel): boolean {
  switch (level) {
    case 'definition':
      return Boolean(entry.definition.trim());
    case 'function':
      return Boolean(entry.functionExplanation?.trim());
    case 'concept':
      return Boolean(entry.conceptExplanation?.trim());
    case 'bigPicture':
      return Boolean(
        entry.bigPicture?.example?.trim() && entry.bigPicture?.architectureNote?.trim(),
      );
  }
}

export function getNextZoomLevel(entry: TermEntry): Exclude<ZoomLevel, 'definition'> | null {
  if (!isZoomLevelLoaded(entry, 'function')) return 'function';
  if (!isZoomLevelLoaded(entry, 'concept')) return 'concept';
  if (!isZoomLevelLoaded(entry, 'bigPicture')) return 'bigPicture';
  return null;
}

export function countLoadedZoomLevels(entry: TermEntry): number {
  let count = isZoomLevelLoaded(entry, 'definition') ? 1 : 0;
  if (isZoomLevelLoaded(entry, 'function')) count += 1;
  if (isZoomLevelLoaded(entry, 'concept')) count += 1;
  if (isZoomLevelLoaded(entry, 'bigPicture')) count += 1;
  return count;
}

export function upsertTermEntry(entries: TermEntry[], nextEntry: TermEntry): TermEntry[] {
  const nextTermLower = nextEntry.term.trim().toLowerCase();
  const existingIndex = entries.findIndex(
    (item) => item.id === nextEntry.id || item.term.trim().toLowerCase() === nextTermLower,
  );

  if (existingIndex === -1) {
    return [nextEntry, ...entries];
  }

  return entries.map((item, idx) => (idx === existingIndex ? nextEntry : item));
}

export function collectCategoryCounts(
  entries: TermEntry[],
): Record<'All' | Category, number> {
  const counts: Record<'All' | Category, number> = {
    All: entries.length,
    Foundations: 0,
    Prompting: 0,
    Models: 0,
    Data: 0,
    Architecture: 0,
  };

  for (const entry of entries) {
    if (CATEGORIES.includes(entry.category)) {
      counts[entry.category] += 1;
    }
  }

  return counts;
}
