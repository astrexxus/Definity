import React from 'react';
import {ArrowUpRight, Layers} from 'lucide-react';
import {ARCHITECTURE_LAYERS} from '../data/seedTerms';
import type {TermEntry} from '../types';
import {countLoadedZoomLevels} from '../utils/library';

interface ArchitectureMapViewProps {
  entries: TermEntry[];
  activeTermId: string;
  onSelectTerm: (id: string) => void;
}

export const ArchitectureMapView: React.FC<ArchitectureMapViewProps> = ({
  entries,
  activeTermId,
  onSelectTerm,
}) => {
  return (
    <section aria-label="36,000-Foot AI Architecture Map" className="space-y-6">
      <div className="rounded-2xl border border-slate-800/80 bg-[#16161B] p-5 sm:p-6">
        <div className="flex items-center gap-2 font-mono-ui text-xs text-[#7DD3FC]">
          <Layers className="h-4 w-4" aria-hidden="true" />
          <span>36,000-Foot Systems Overview</span>
        </div>
        <h1 className="mt-2 font-typewriter text-2xl font-bold text-[#E6EDF5] sm:text-3xl [text-wrap:balance]">
          How Every AI Concept Fits Together
        </h1>
        <p className="mt-2 max-w-[68ch] font-typewriter text-sm leading-relaxed text-slate-300 sm:text-base">
          Modern AI systems work in five stacked layers—from the screen where you type a prompt
          at 36,000 feet down to the raw tokens on the Ground Floor. Select any term below to
          inspect it in the Dictionary.
        </p>
      </div>

      <ol className="space-y-4">
        {ARCHITECTURE_LAYERS.map((layer) => {
          const layerTerms = entries.filter(
            (entry) => entry.architectureLayer === layer.id,
          );
          return (
            <li
              key={layer.id}
              className="rounded-2xl border border-slate-800/80 bg-[#16161B] p-5 sm:p-6"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono-ui text-xs">
                    <span className="font-medium text-[#7DD3FC]">{layer.altitudeLabel}</span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span className="text-slate-400">{layer.shortRole}</span>
                  </div>
                  <h2 className="mt-1.5 font-typewriter text-xl font-bold text-[#E6EDF5]">
                    {layer.name}
                  </h2>
                  <p className="mt-1.5 max-w-[68ch] font-typewriter text-sm leading-relaxed text-slate-300">
                    {layer.description}
                  </p>
                </div>
                <span className="shrink-0 font-mono-ui text-xs text-slate-400">
                  {layerTerms.length} {layerTerms.length === 1 ? 'term' : 'terms'}
                </span>
              </div>

              {layerTerms.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-800/70 pt-4">
                  {layerTerms.map((term) => {
                    const isFocused = term.id === activeTermId;
                    return (
                      <button
                        key={term.id}
                        type="button"
                        onClick={() => onSelectTerm(term.id)}
                        className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 font-mono-ui text-xs transition-colors ${
                          isFocused
                            ? 'border-[#7DD3FC]/55 bg-[#7DD3FC]/15 text-[#BAE6FD]'
                            : 'border-slate-800 bg-[#18181C] text-[#E6EDF5] hover:border-[#7DD3FC]/40 hover:text-[#BAE6FD]'
                        }`}
                      >
                        <span className="font-typewriter text-sm font-bold">
                          {term.term}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {countLoadedZoomLevels(term)}/4
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-4 border-t border-slate-800/70 pt-3 font-mono-ui text-xs text-slate-500">
                  No terms saved in this layer yet. Look up a new AI term to populate it.
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
};
