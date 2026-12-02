import React from 'react';
import {AlertCircle, ArrowUpRight, Check, Layers, Loader2, Maximize2} from 'lucide-react';
import {ARCHITECTURE_LAYERS} from '../data/seedTerms';
import type {Category, TermEntry, ZoomLevel} from '../types';
import {
  countLoadedZoomLevels,
  getNextZoomLevel,
  isZoomLevelLoaded,
} from '../utils/library';

interface TermCardProps {
  entry: TermEntry;
  activeZoom: ZoomLevel;
  onSelectZoom: (level: ZoomLevel) => void;
  onExpandZoom: (level: Exclude<ZoomLevel, 'definition'>) => void;
  expandingLevel: Exclude<ZoomLevel, 'definition'> | null;
  expandError: string | null;
  onSelectCategory: (category: Category) => void;
  onSelectTag: (tag: string) => void;
  onOpenFullMap: () => void;
}

const ZOOM_TABS: Array<{id: ZoomLevel; step: string; label: string}> = [
  {id: 'definition', step: '1', label: 'Definition'},
  {id: 'function', step: '2', label: 'Function'},
  {id: 'concept', step: '3', label: 'Concept'},
  {id: 'bigPicture', step: '4', label: '36k Big Picture'},
];

const ZOOM_LABELS: Record<Exclude<ZoomLevel, 'definition'>, string> = {
  function: 'Level 2: Function',
  concept: 'Level 3: Concept',
  bigPicture: 'Level 4: 36k-Foot Big Picture',
};

export const TermCard: React.FC<TermCardProps> = ({
  entry,
  activeZoom,
  onSelectZoom,
  onExpandZoom,
  expandingLevel,
  expandError,
  onSelectCategory,
  onSelectTag,
  onOpenFullMap,
}) => {
  const loadedCount = countLoadedZoomLevels(entry);
  const nextLevel = getNextZoomLevel(entry);
  const activeLayerMeta = ARCHITECTURE_LAYERS.find(
    (layer) => layer.id === entry.architectureLayer,
  );
  const currentLevelLoaded = isZoomLevelLoaded(entry, activeZoom);

  return (
    <article
      aria-label={`Dictionary entry for ${entry.term}`}
      className="rounded-2xl border border-slate-800/80 bg-[#16161B] p-5 sm:p-7"
    >
      {/* Clean unboxed metadata kicker + clickable category */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-ui text-xs text-slate-400">
        <button
          type="button"
          onClick={() => onSelectCategory(entry.category)}
          className="min-h-[32px] font-medium text-[#7DD3FC] underline-offset-4 hover:text-[#BAE6FD] hover:underline"
        >
          {entry.category}
        </button>
        <span aria-hidden="true">·</span>
        <span>{loadedCount}/4 depth cached</span>
        {activeLayerMeta && (
          <>
            <span aria-hidden="true">·</span>
            <span>
              {activeLayerMeta.altitudeLabel} — {activeLayerMeta.name}
            </span>
          </>
        )}
      </div>

      {/* Term Title */}
      <h1 className="mt-3 font-typewriter text-3xl font-bold tracking-tight text-[#E6EDF5] sm:text-4xl [text-wrap:balance]">
        {entry.term}
      </h1>

      {/* Clickable #tag filters (clean unboxed text links, zero capsule pills) */}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1">
        {entry.tags.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => onSelectTag(tag)}
            className="min-h-[32px] font-mono-ui text-xs text-slate-400 transition-colors hover:text-[#7DD3FC]"
          >
            #{tag}
          </button>
        ))}
      </div>

      {/* 4-Tab Zoom-Out Depth Switcher */}
      <div
        role="tablist"
        aria-label="Zoom-out explanation depth"
        className="mt-6 grid grid-cols-2 gap-2 rounded-xl border border-slate-800/80 bg-[#121214] p-1.5 sm:grid-cols-4"
      >
        {ZOOM_TABS.map((tab) => {
          const isSelected = activeZoom === tab.id;
          const isLoaded = isZoomLevelLoaded(entry, tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectZoom(tab.id)}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 font-mono-ui text-xs transition-colors whitespace-nowrap ${
                isSelected
                  ? 'border border-[#7DD3FC]/40 bg-[#18181C] font-medium text-[#BAE6FD]'
                  : 'border border-transparent text-slate-400 hover:bg-[#18181C]/60 hover:text-[#E6EDF5]'
              }`}
            >
              <span>
                {tab.step}. {tab.label}
              </span>
              {isLoaded && (
                <Check
                  className={`h-3 w-3 shrink-0 ${
                    isSelected ? 'text-[#7DD3FC]' : 'text-slate-500'
                  }`}
                  aria-label="Loaded"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Main Focal Prose Area */}
      <div className="mt-6 min-h-[120px]">
        {activeZoom === 'definition' && (
          <div>
            <p className="font-mono-ui text-xs text-[#7DD3FC]">
              Level 1 — Plain-English Definition
            </p>
            <p className="mt-2.5 max-w-[68ch] font-typewriter text-base leading-[1.7] text-[#E6EDF5] sm:text-[17px]">
              {entry.definition}
            </p>
          </div>
        )}

        {activeZoom === 'function' && (
          <div>
            <p className="font-mono-ui text-xs text-[#7DD3FC]">
              Level 2 — How It Works in Practice
            </p>
            {currentLevelLoaded ? (
              <p className="mt-2.5 max-w-[68ch] font-typewriter text-base leading-[1.7] text-[#E6EDF5] sm:text-[17px]">
                {entry.functionExplanation}
              </p>
            ) : (
              <UnloadedLevelPrompt
                level="function"
                label="Generate Level 2: Function"
                description="See how this works step-by-step using an everyday analogy."
                isLoading={expandingLevel === 'function'}
                onExpand={() => onExpandZoom('function')}
              />
            )}
          </div>
        )}

        {activeZoom === 'concept' && (
          <div>
            <p className="font-mono-ui text-xs text-[#7DD3FC]">
              Level 3 — Why It Matters (Core Concept)
            </p>
            {currentLevelLoaded ? (
              <p className="mt-2.5 max-w-[68ch] font-typewriter text-base leading-[1.7] text-[#E6EDF5] sm:text-[17px]">
                {entry.conceptExplanation}
              </p>
            ) : (
              <UnloadedLevelPrompt
                level="concept"
                label="Generate Level 3: Concept"
                description="Understand the bigger problem this concept solves in modern AI."
                isLoading={expandingLevel === 'concept'}
                onExpand={() => onExpandZoom('concept')}
              />
            )}
          </div>
        )}

        {activeZoom === 'bigPicture' && (
          <div>
            <p className="font-mono-ui text-xs text-[#7DD3FC]">
              Level 4 — 36,000-Foot Big Picture
            </p>
            {currentLevelLoaded && entry.bigPicture ? (
              <div className="mt-3 space-y-5">
                <div className="rounded-xl border border-slate-800/80 bg-[#18181C] p-4 sm:p-5">
                  <h2 className="font-mono-ui text-xs font-medium text-[#BAE6FD]">
                    Real-World Example
                  </h2>
                  <p className="mt-2 max-w-[68ch] font-typewriter text-base leading-[1.65] text-[#E6EDF5]">
                    {entry.bigPicture.example}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800/80 bg-[#18181C] p-4 sm:p-5">
                  <h2 className="font-mono-ui text-xs font-medium text-[#BAE6FD]">
                    How It Connects Across the AI Stack
                  </h2>
                  <p className="mt-2 max-w-[68ch] font-typewriter text-base leading-[1.65] text-[#E6EDF5]">
                    {entry.bigPicture.architectureNote}
                  </p>
                </div>

                {/* Inline 5-Layer Architecture Locator */}
                <div className="rounded-xl border border-slate-800/80 bg-[#121214] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-mono-ui text-xs font-medium text-[#E6EDF5]">
                      <Layers className="h-4 w-4 text-[#7DD3FC]" aria-hidden="true" />
                      <span>Where {entry.term} lives in the 5-layer stack</span>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenFullMap}
                      className="inline-flex min-h-[36px] items-center gap-1 font-mono-ui text-xs text-[#7DD3FC] hover:text-[#BAE6FD] hover:underline"
                    >
                      <span>Open full 36k-Foot Map</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <ol className="mt-3 space-y-1.5">
                    {ARCHITECTURE_LAYERS.map((layer) => {
                      const isCurrent = layer.id === entry.architectureLayer;
                      return (
                        <li
                          key={layer.id}
                          className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 font-mono-ui text-xs ${
                            isCurrent
                              ? 'border-[#7DD3FC]/50 bg-[#7DD3FC]/12 text-[#BAE6FD]'
                              : 'border-slate-800/70 bg-[#16161B]/70 text-slate-400'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-24 shrink-0 text-[11px] opacity-80">
                              {layer.altitudeLabel}
                            </span>
                            <span className={isCurrent ? 'font-medium text-[#E6EDF5]' : ''}>
                              {layer.name}
                            </span>
                          </div>
                          {isCurrent && (
                            <span className="font-mono-ui text-[11px] font-medium text-[#7DD3FC]">
                              Current Layer
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            ) : (
              <UnloadedLevelPrompt
                level="bigPicture"
                label="Generate Level 4: 36k-Foot Big Picture"
                description="Unlock a real-world example and see where this sits in the 5-layer AI stack."
                isLoading={expandingLevel === 'bigPicture'}
                onExpand={() => onExpandZoom('bigPicture')}
              />
            )}
          </div>
        )}
      </div>

      {expandError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-950/30 px-3.5 py-2.5 font-mono-ui text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
          <span>{expandError}</span>
        </div>
      )}

      {/* Progressive Zoom-Out CTA when further levels remain */}
      {nextLevel && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-5">
          <span className="font-mono-ui text-xs text-slate-400">
            Ready to zoom out one step further?
          </span>
          <button
            type="button"
            disabled={expandingLevel !== null}
            onClick={() => onExpandZoom(nextLevel)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#7DD3FC]/45 bg-[#7DD3FC]/14 px-4 py-2 font-mono-ui text-xs font-medium text-[#BAE6FD] transition-colors hover:bg-[#7DD3FC]/24 disabled:opacity-60"
          >
            {expandingLevel === nextLevel ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Zooming out...</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Expand to {ZOOM_LABELS[nextLevel]}</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Compact Recap of Closer Levels when zoomed out past Level 1 */}
      {activeZoom !== 'definition' && (
        <div className="mt-6 border-t border-slate-800/80 pt-5">
          <h2 className="font-mono-ui text-xs text-slate-400">Closer context recap</h2>
          <div className="mt-3 space-y-3">
            <div className="rounded-lg border border-slate-800/70 bg-[#121214] p-3.5">
              <p className="font-mono-ui text-[11px] text-slate-400">1. Definition</p>
              <p className="mt-1 font-typewriter text-sm leading-relaxed text-slate-300">
                {entry.definition}
              </p>
            </div>
            {(activeZoom === 'concept' || activeZoom === 'bigPicture') &&
              entry.functionExplanation && (
                <div className="rounded-lg border border-slate-800/70 bg-[#121214] p-3.5">
                  <p className="font-mono-ui text-[11px] text-slate-400">2. Function</p>
                  <p className="mt-1 font-typewriter text-sm leading-relaxed text-slate-300">
                    {entry.functionExplanation}
                  </p>
                </div>
              )}
            {activeZoom === 'bigPicture' && entry.conceptExplanation && (
              <div className="rounded-lg border border-slate-800/70 bg-[#121214] p-3.5">
                <p className="font-mono-ui text-[11px] text-slate-400">3. Concept</p>
                <p className="mt-1 font-typewriter text-sm leading-relaxed text-slate-300">
                  {entry.conceptExplanation}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </article>
  );
};

interface UnloadedLevelPromptProps {
  level: Exclude<ZoomLevel, 'definition'>;
  label: string;
  description: string;
  isLoading: boolean;
  onExpand: () => void;
}

const UnloadedLevelPrompt: React.FC<UnloadedLevelPromptProps> = ({
  label,
  description,
  isLoading,
  onExpand,
}) => (
  <div className="mt-3 rounded-xl border border-slate-800 bg-[#121214] p-5">
    <p className="font-typewriter text-sm leading-relaxed text-slate-300">{description}</p>
    <button
      type="button"
      disabled={isLoading}
      onClick={onExpand}
      className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#7DD3FC]/45 bg-[#7DD3FC]/14 px-4 py-2 font-mono-ui text-xs font-medium text-[#BAE6FD] transition-colors hover:bg-[#7DD3FC]/24 disabled:opacity-60"
    >
      {isLoading ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          <span>Generating explanation...</span>
        </>
      ) : (
        <>
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  </div>
);
