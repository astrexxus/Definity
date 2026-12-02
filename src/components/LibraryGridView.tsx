import React from 'react';
import {ArrowUpRight, RotateCcw, Search, X} from 'lucide-react';
import {CATEGORIES} from '../data/seedTerms';
import type {Category, TermEntry} from '../types';
import {countLoadedZoomLevels} from '../utils/library';

interface LibraryGridViewProps {
  filteredEntries: TermEntry[];
  searchQuery: string;
  selectedCategory: Category | 'All';
  activeTag: string | null;
  categoryCounts: Record<'All' | Category, number>;
  onSearchChange: (value: string) => void;
  onSelectCategory: (category: Category | 'All') => void;
  onSelectTag: (tag: string) => void;
  onClearTag: () => void;
  onResetFilters: () => void;
  onSelectTerm: (id: string) => void;
}

export const LibraryGridView: React.FC<LibraryGridViewProps> = ({
  filteredEntries,
  searchQuery,
  selectedCategory,
  activeTag,
  categoryCounts,
  onSearchChange,
  onSelectCategory,
  onSelectTag,
  onClearTag,
  onResetFilters,
  onSelectTerm,
}) => {
  return (
    <section aria-label="Full Personal Concept Library" className="space-y-6">
      <div className="rounded-2xl border border-slate-800/80 bg-[#16161B] p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-typewriter text-2xl font-bold text-[#E6EDF5] sm:text-3xl [text-wrap:balance]">
            Personal AI Library
          </h1>
          <span className="font-mono-ui text-xs text-slate-400">
            {filteredEntries.length} of {categoryCounts.All} terms
          </span>
        </div>

        <p className="mt-2 max-w-[65ch] font-typewriter text-sm leading-relaxed text-slate-300">
          Browse every saved term offline. Try typing{' '}
          <span className="font-mono-ui text-[#BAE6FD]">Search: RAG</span> or{' '}
          <span className="font-mono-ui text-[#BAE6FD]">#search</span> to filter quickly.
        </p>

        {/* Search Input */}
        <div className="relative mt-4">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <label htmlFor="grid-library-search" className="sr-only">
            Search your saved AI library
          </label>
          <input
            id="grid-library-search"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search: RAG, #retrieval, or any keyword..."
            className="min-h-[44px] w-full rounded-lg border border-slate-700/70 bg-[#121214] pl-10 pr-10 font-mono-ui text-sm text-[#E6EDF5] placeholder:text-slate-500 focus:border-[#7DD3FC] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:text-[#E6EDF5]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div
          className="mt-4 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter library by category"
        >
          {(['All', ...CATEGORIES] as const).map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`min-h-[40px] rounded-lg border px-3 py-1.5 font-mono-ui text-xs transition-colors whitespace-nowrap ${
                  isActive
                    ? 'border-[#7DD3FC]/50 bg-[#7DD3FC]/15 text-[#BAE6FD]'
                    : 'border-slate-800 bg-[#18181C] text-slate-400 hover:text-[#E6EDF5]'
                }`}
              >
                {cat} ({categoryCounts[cat]})
              </button>
            );
          })}
        </div>

        {/* Active Tag Banner */}
        {activeTag && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[#7DD3FC]/35 bg-[#7DD3FC]/10 px-4 py-2.5 font-mono-ui text-xs text-[#BAE6FD]">
            <span>Filtering by tag #{activeTag}</span>
            <button
              type="button"
              onClick={onClearTag}
              className="min-h-[32px] font-medium text-[#7DD3FC] underline-offset-4 hover:underline"
            >
              Clear tag
            </button>
          </div>
        )}
      </div>

      {/* Results Grid or Empty State */}
      {filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-slate-800/80 bg-[#16161B] p-8 text-center">
          <p className="font-typewriter text-lg text-[#E6EDF5]">
            No concepts matched your filter.
          </p>
          <p className="mt-1.5 font-mono-ui text-xs text-slate-400">
            Clear your search text, category, or tag filter to see all saved entries.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#7DD3FC]/45 bg-[#7DD3FC]/14 px-4 py-2 font-mono-ui text-xs font-medium text-[#BAE6FD] hover:bg-[#7DD3FC]/24"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset all filters</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEntries.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800/80 bg-[#16161B] p-5 transition-colors hover:border-slate-700"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono-ui text-[11px] text-slate-400">
                  <span>{item.category}</span>
                  <span>{countLoadedZoomLevels(item)}/4 depth</span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTerm(item.id)}
                  className="mt-2.5 flex w-full items-start justify-between gap-2 text-left group"
                >
                  <h2 className="font-typewriter text-xl font-bold text-[#E6EDF5] group-hover:text-[#BAE6FD]">
                    {item.term}
                  </h2>
                  <ArrowUpRight
                    className="mt-1 h-4 w-4 shrink-0 text-slate-500 transition-colors group-hover:text-[#7DD3FC]"
                    aria-hidden="true"
                  />
                </button>
                <p className="mt-2 line-clamp-3 font-typewriter text-sm leading-relaxed text-slate-300">
                  {item.definition}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-800/70 pt-3">
                {item.tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onSelectTag(tag)}
                    className="min-h-[30px] font-mono-ui text-[11px] text-slate-400 hover:text-[#7DD3FC]"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
