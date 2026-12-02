import React from 'react';
import {RotateCcw, Search, X} from 'lucide-react';
import {CATEGORIES} from '../data/seedTerms';
import type {Category, TermEntry} from '../types';
import {countLoadedZoomLevels} from '../utils/library';

interface LibrarySidebarProps {
  entries: TermEntry[];
  filteredEntries: TermEntry[];
  activeTermId: string;
  searchQuery: string;
  selectedCategory: Category | 'All';
  activeTag: string | null;
  categoryCounts: Record<'All' | Category, number>;
  onSearchChange: (value: string) => void;
  onSelectCategory: (category: Category | 'All') => void;
  onClearTag: () => void;
  onResetFilters: () => void;
  onSelectTerm: (id: string) => void;
}

export const LibrarySidebar: React.FC<LibrarySidebarProps> = ({
  filteredEntries,
  activeTermId,
  searchQuery,
  selectedCategory,
  activeTag,
  categoryCounts,
  onSearchChange,
  onSelectCategory,
  onClearTag,
  onResetFilters,
  onSelectTerm,
}) => {
  return (
    <aside
      aria-label="Personal Concept Library"
      className="rounded-2xl border border-slate-800/80 bg-[#16161B] p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-typewriter text-lg font-bold text-[#E6EDF5]">
          Your Library
        </h2>
        <span className="font-mono-ui text-xs text-slate-400">
          {filteredEntries.length} shown
        </span>
      </div>

      {/* Search Bar supporting Search: <query> and #tag */}
      <div className="relative mt-3">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <label htmlFor="sidebar-library-search" className="sr-only">
          Search saved terms
        </label>
        <input
          id="sidebar-library-search"
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search: RAG or #tag"
          className="min-h-[42px] w-full rounded-lg border border-slate-800 bg-[#121214] pl-9 pr-8 font-mono-ui text-xs text-[#E6EDF5] placeholder:text-slate-500 focus:border-[#7DD3FC] focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear library search"
            className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:text-[#E6EDF5]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
        {(['All', ...CATEGORIES] as const).map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`min-h-[34px] rounded-md border px-2.5 py-1 font-mono-ui text-[11px] transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-[#7DD3FC]/50 bg-[#7DD3FC]/14 text-[#BAE6FD]'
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
        <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-[#7DD3FC]/35 bg-[#7DD3FC]/10 px-3 py-2 font-mono-ui text-xs text-[#BAE6FD]">
          <span>Filtered by #{activeTag}</span>
          <button
            type="button"
            onClick={onClearTag}
            className="text-[#7DD3FC] underline-offset-2 hover:underline"
          >
            Clear
          </button>
        </div>
      )}

      {/* Term List */}
      <div className="mt-4 space-y-1.5">
        {filteredEntries.length === 0 ? (
          <div className="rounded-xl border border-slate-800/80 bg-[#121214] p-4 text-center">
            <p className="font-typewriter text-sm text-slate-300">
              No saved terms match your current filters.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-[#18181C] px-3 py-1.5 font-mono-ui text-xs text-[#BAE6FD] hover:border-[#7DD3FC]/50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          </div>
        ) : (
          filteredEntries.map((item) => {
            const isActive = item.id === activeTermId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTerm(item.id)}
                className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                  isActive
                    ? 'border-[#7DD3FC]/45 bg-[#18181C] text-[#BAE6FD]'
                    : 'border-slate-800/70 bg-[#121214]/70 text-[#E6EDF5] hover:border-slate-700 hover:bg-[#18181C]/70'
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate font-typewriter text-sm font-bold">{item.term}</p>
                  <p className="truncate font-mono-ui text-[11px] text-slate-400">
                    {item.category}
                  </p>
                </div>
                <span className="shrink-0 font-mono-ui text-[11px] text-slate-400">
                  {countLoadedZoomLevels(item)}/4
                </span>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
};
