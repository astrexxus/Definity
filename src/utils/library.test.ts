import test from 'node:test';
import assert from 'node:assert/strict';
import {SEED_TERMS} from '../data/seedTerms';
import {
  collectCategoryCounts,
  countLoadedZoomLevels,
  filterLibraryEntries,
  getNextZoomLevel,
  isZoomLevelLoaded,
  normalizeTag,
  parseSearchQuery,
  upsertTermEntry,
  validateTermInput,
} from './library';
import type {TermEntry} from '../types';

test('validateTermInput rejects empty/short/long terms and normalizes whitespace', () => {
  assert.equal(validateTermInput('').valid, false);
  assert.equal(validateTermInput(' ').valid, false);
  assert.equal(validateTermInput('A').valid, false);
  assert.equal(validateTermInput('A'.repeat(81)).valid, false);

  const ok = validateTermInput('  Context   Window  ');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalized, 'Context Window');
});

test('normalizeTag strips hashes, trims, lowercases, and hyphenates spaces', () => {
  assert.equal(normalizeTag('  #Language Model '), 'language-model');
  assert.equal(normalizeTag('##RAG'), 'rag');
});

test('parseSearchQuery supports Search: prefix and #tag tokens', () => {
  const parsed = parseSearchQuery('Search: RAG #grounding #Search');
  assert.equal(parsed.hasSearchPrefix, true);
  assert.equal(parsed.textQuery, 'RAG');
  assert.deepEqual(parsed.tagFilters, ['grounding', 'search']);

  const plain = parseSearchQuery('  token  ');
  assert.equal(plain.hasSearchPrefix, false);
  assert.equal(plain.textQuery, 'token');
  assert.deepEqual(plain.tagFilters, []);
});

test('filterLibraryEntries matches Search: RAG, sorts term matches first, and uses word boundaries on prose', () => {
  const ragMatches = filterLibraryEntries(SEED_TERMS, {query: 'Search: RAG'});
  assert.ok(ragMatches.length >= 1);
  assert.equal(ragMatches[0].term, 'RAG');

  // Word-boundary check: "rag" must NOT falsely match "paragraph" inside prose
  const customEntries: TermEntry[] = [
    {
      id: 'c-1',
      term: 'Chunking',
      category: 'Data',
      tags: ['splitting'],
      architectureLayer: 'data-knowledge',
      definition: 'Chunking breaks a long paragraph into small pieces.',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  ];
  assert.equal(filterLibraryEntries(customEntries, {query: 'rag'}).length, 0);
  assert.equal(filterLibraryEntries(customEntries, {query: 'paragraph'}).length, 1);
});

test('filterLibraryEntries filters by category and activeTag together', () => {
  const filtered = filterLibraryEntries(SEED_TERMS, {
    category: 'Data',
    activeTag: '#similarity',
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].term, 'Embeddings');
});

test('zoom progression and counting reflect loaded levels accurately', () => {
  const partial: TermEntry = {
    id: 'partial-1',
    term: 'Context Window',
    category: 'Foundations',
    tags: ['memory'],
    architectureLayer: 'foundations-tokens',
    definition: 'How much text an AI can hold in mind at once.',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  assert.equal(isZoomLevelLoaded(partial, 'definition'), true);
  assert.equal(isZoomLevelLoaded(partial, 'function'), false);
  assert.equal(countLoadedZoomLevels(partial), 1);
  assert.equal(getNextZoomLevel(partial), 'function');

  const withFunction: TermEntry = {...partial, functionExplanation: 'Works like a desk.'};
  assert.equal(countLoadedZoomLevels(withFunction), 2);
  assert.equal(getNextZoomLevel(withFunction), 'concept');

  const seededFull = SEED_TERMS[0];
  assert.equal(countLoadedZoomLevels(seededFull), 4);
  assert.equal(getNextZoomLevel(seededFull), null);
});

test('upsertTermEntry updates matching term case-insensitively and collectCategoryCounts tallies accurately', () => {
  const updatedLlm: TermEntry = {
    ...SEED_TERMS[0],
    definition: 'Updated plain-English definition.',
  };
  const updatedList = upsertTermEntry(SEED_TERMS, updatedLlm);
  assert.equal(updatedList.length, SEED_TERMS.length);
  assert.equal(updatedList[0].definition, 'Updated plain-English definition.');

  const addedList = upsertTermEntry(SEED_TERMS, {
    id: 'new-1',
    term: 'Hallucination',
    category: 'Models',
    tags: ['accuracy'],
    architectureLayer: 'model-core',
    definition: 'When an AI states an invented detail confidently.',
    createdAt: '2026-01-02T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
  });
  assert.equal(addedList.length, SEED_TERMS.length + 1);
  assert.equal(addedList[0].term, 'Hallucination');

  const counts = collectCategoryCounts(addedList);
  assert.equal(counts.All, 8);
  assert.equal(counts.Models, 2);
  assert.equal(counts.Architecture, 2);
});
