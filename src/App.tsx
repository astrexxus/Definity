import {useEffect, useMemo, useRef, useState} from 'react';
import {ArchitectureMapView} from './components/ArchitectureMapView';
import {GuideView} from './components/GuideView';
import {Header} from './components/Header';
import {LibraryGridView} from './components/LibraryGridView';
import {LibrarySidebar} from './components/LibrarySidebar';
import {OfflineIndicator} from './components/OfflineIndicator';
import {TermCard} from './components/TermCard';
import {TermLookupBar} from './components/TermLookupBar';
import {SEED_TERMS} from './data/seedTerms';
import type {
  AppView,
  ArchitectureLayerId,
  BigPictureContent,
  Category,
  TermEntry,
  ZoomLevel,
} from './types';
import {
  collectCategoryCounts,
  filterLibraryEntries,
  isZoomLevelLoaded,
  normalizeTag,
  upsertTermEntry,
  validateTermInput,
} from './utils/library';

const LIBRARY_STORAGE_KEY = 'definity.library.v1';
const ACTIVE_TERM_STORAGE_KEY = 'definity.activeTermId.v1';

function loadInitialLibrary(): TermEntry[] {
  try {
    const raw = window.localStorage.getItem(LIBRARY_STORAGE_KEY);
    if (!raw) return SEED_TERMS;
    const parsed = JSON.parse(raw) as TermEntry[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return SEED_TERMS;
    }
    return parsed;
  } catch {
    return SEED_TERMS;
  }
}

function loadInitialActiveTermId(entries: TermEntry[]): string {
  try {
    const savedId = window.localStorage.getItem(ACTIVE_TERM_STORAGE_KEY);
    if (savedId && entries.some((item) => item.id === savedId)) {
      return savedId;
    }
  } catch {
    // Ignore storage read issues
  }
  return entries[0]?.id ?? SEED_TERMS[0].id;
}

export default function App() {
  const [library, setLibrary] = useState<TermEntry[]>(() => loadInitialLibrary());
  const [activeTermId, setActiveTermId] = useState<string>(() =>
    loadInitialActiveTermId(loadInitialLibrary()),
  );
  const [activeView, setActiveView] = useState<AppView>('dictionary');
  const [activeZoom, setActiveZoom] = useState<ZoomLevel>('definition');

  const [lookupInput, setLookupInput] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const [expandingLevel, setExpandingLevel] = useState<Exclude<
    ZoomLevel,
    'definition'
  > | null>(null);
  const [expandError, setExpandError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const lookupInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(library));
    } catch {
      // Ignore storage quota errors
    }
  }, [library]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ACTIVE_TERM_STORAGE_KEY, activeTermId);
    } catch {
      // Ignore storage quota errors
    }
  }, [activeTermId]);

  const activeEntry = useMemo(
    () => library.find((item) => item.id === activeTermId) ?? library[0] ?? SEED_TERMS[0],
    [library, activeTermId],
  );

  const categoryCounts = useMemo(() => collectCategoryCounts(library), [library]);

  const filteredEntries = useMemo(
    () =>
      filterLibraryEntries(library, {
        query: searchQuery,
        category: selectedCategory,
        activeTag,
      }),
    [library, searchQuery, selectedCategory, activeTag],
  );

  const handleSelectTerm = (id: string) => {
    setActiveTermId(id);
    setActiveZoom('definition');
    setExpandError(null);
    setActiveView('dictionary');
  };

  const handleFocusDefine = () => {
    setActiveView('dictionary');
    setLookupError(null);
    window.setTimeout(() => {
      lookupInputRef.current?.focus();
    }, 30);
  };

  const handleDefineTerm = async (termOverride?: string) => {
    const rawValue = termOverride ?? lookupInput;
    const validation = validateTermInput(rawValue);
    if (!validation.valid) {
      setLookupError(validation.error ?? 'Please enter a valid term.');
      return;
    }

    setLookupError(null);

    // If the exact term is already saved locally, focus it right away (works offline too)
    const existing = library.find(
      (item) => item.term.toLowerCase() === validation.normalized.toLowerCase(),
    );
    if (existing) {
      setActiveTermId(existing.id);
      setActiveZoom('definition');
      setLookupInput('');
      setActiveView('dictionary');
      return;
    }

    setLookupLoading(true);
    try {
      const response = await fetch('/api/define', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({term: validation.normalized}),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        term?: string;
        category?: Category;
        tags?: string[];
        architectureLayer?: ArchitectureLayerId;
        definition?: string;
      };

      if (!response.ok || !payload.definition) {
        setLookupError(
          payload.error || 'Could not define that term right now. Please try again.',
        );
        return;
      }

      const now = new Date().toISOString();
      const newEntry: TermEntry = {
        id: `term-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        term: payload.term || validation.normalized,
        category: payload.category || 'Foundations',
        tags: Array.isArray(payload.tags) ? payload.tags.map(normalizeTag) : [],
        architectureLayer: payload.architectureLayer || 'model-core',
        definition: payload.definition,
        createdAt: now,
        updatedAt: now,
      };

      setLibrary((prev) => upsertTermEntry(prev, newEntry));
      setActiveTermId(newEntry.id);
      setActiveZoom('definition');
      setExpandError(null);
      setLookupInput('');
    } catch {
      setLookupError(
        'Network unavailable. New terms require an internet connection, while saved terms remain available offline.',
      );
    } finally {
      setLookupLoading(false);
    }
  };

  const handleExpandZoom = async (level: Exclude<ZoomLevel, 'definition'>) => {
    if (!activeEntry) return;
    setExpandError(null);

    if (isZoomLevelLoaded(activeEntry, level)) {
      setActiveZoom(level);
      return;
    }

    setExpandingLevel(level);
    try {
      const response = await fetch('/api/expand', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          term: activeEntry.term,
          category: activeEntry.category,
          definition: activeEntry.definition,
          level,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        level?: string;
        content?: string | BigPictureContent;
      };

      if (!response.ok || !payload.content) {
        setExpandError(
          payload.error || 'Could not zoom out further right now. Please retry.',
        );
        return;
      }

      const now = new Date().toISOString();
      const updated: TermEntry = {
        ...activeEntry,
        updatedAt: now,
        ...(level === 'function' && typeof payload.content === 'string'
          ? {functionExplanation: payload.content}
          : {}),
        ...(level === 'concept' && typeof payload.content === 'string'
          ? {conceptExplanation: payload.content}
          : {}),
        ...(level === 'bigPicture' && typeof payload.content === 'object'
          ? {bigPicture: payload.content}
          : {}),
      };

      setLibrary((prev) => upsertTermEntry(prev, updated));
      setActiveZoom(level);
    } catch {
      setExpandError(
        'Unable to reach the AI backend right now. Previously cached zoom levels remain available offline.',
      );
    } finally {
      setExpandingLevel(null);
    }
  };

  const handleFilterByCategory = (category: Category | 'All') => {
    setSelectedCategory(category);
    if (activeView === 'dictionary') {
      // Keep sidebar synced; if on mobile without sidebar visible, switch to library view
      if (window.innerWidth < 1024) {
        setActiveView('library');
      }
    }
  };

  const handleFilterByTag = (tag: string) => {
    setActiveTag(normalizeTag(tag));
    if (window.innerWidth < 1024) {
      setActiveView('library');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setActiveTag(null);
  };

  return (
    <div className="min-h-screen bg-[#121214] text-[#E6EDF5] pb-24 md:pb-12">
      <Header
        activeView={activeView}
        onChangeView={setActiveView}
        onFocusDefine={handleFocusDefine}
        libraryCount={library.length}
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {activeView === 'dictionary' && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
            <div className="min-w-0 space-y-6">
              <TermLookupBar
                inputRef={lookupInputRef}
                value={lookupInput}
                onChange={(val) => {
                  setLookupInput(val);
                  if (lookupError) setLookupError(null);
                }}
                onSubmit={handleDefineTerm}
                isLoading={lookupLoading}
                error={lookupError}
              />

              <TermCard
                entry={activeEntry}
                activeZoom={activeZoom}
                onSelectZoom={(lvl) => {
                  setActiveZoom(lvl);
                  setExpandError(null);
                }}
                onExpandZoom={handleExpandZoom}
                expandingLevel={expandingLevel}
                expandError={expandError}
                onSelectCategory={handleFilterByCategory}
                onSelectTag={handleFilterByTag}
                onOpenFullMap={() => setActiveView('map')}
              />
            </div>

            <div className="hidden lg:block lg:sticky lg:top-24">
              <LibrarySidebar
                entries={library}
                filteredEntries={filteredEntries}
                activeTermId={activeEntry.id}
                searchQuery={searchQuery}
                selectedCategory={selectedCategory}
                activeTag={activeTag}
                categoryCounts={categoryCounts}
                onSearchChange={setSearchQuery}
                onSelectCategory={setSelectedCategory}
                onClearTag={() => setActiveTag(null)}
                onResetFilters={handleResetFilters}
                onSelectTerm={handleSelectTerm}
              />
            </div>
          </div>
        )}

        {activeView === 'library' && (
          <LibraryGridView
            filteredEntries={filteredEntries}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            activeTag={activeTag}
            categoryCounts={categoryCounts}
            onSearchChange={setSearchQuery}
            onSelectCategory={setSelectedCategory}
            onSelectTag={(tag) => setActiveTag(normalizeTag(tag))}
            onClearTag={() => setActiveTag(null)}
            onResetFilters={handleResetFilters}
            onSelectTerm={handleSelectTerm}
          />
        )}

        {activeView === 'map' && (
          <ArchitectureMapView
            entries={library}
            activeTermId={activeEntry.id}
            onSelectTerm={handleSelectTerm}
          />
        )}

        {activeView === 'guide' && <GuideView onStartDefining={handleFocusDefine} />}
      </main>

      <OfflineIndicator />
    </div>
  );
}
