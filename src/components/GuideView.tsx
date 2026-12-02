import React from 'react';
import {BookOpen, Layers, Search, Smartphone} from 'lucide-react';
import {PWAInstallButton} from './PWAInstallButton';

interface GuideViewProps {
  onStartDefining: () => void;
}

const ZOOM_GUIDE = [
  {
    level: '1. Definition',
    summary: 'Plain-English clarity in 2–3 sentences with zero assumed technical background.',
  },
  {
    level: '2. Function',
    summary: 'How it works in everyday practice, anchored with a simple real-life analogy.',
  },
  {
    level: '3. Concept',
    summary: 'Why it matters, what bottleneck it solves, and how it changed AI software.',
  },
  {
    level: '4. 36k-Foot Big Picture',
    summary:
      'A real product example, an architecture note, and its exact spot on the 5-layer stack.',
  },
];

export const GuideView: React.FC<GuideViewProps> = ({onStartDefining}) => {
  return (
    <section aria-label="Definity Beginner Guide" className="space-y-6">
      <div className="rounded-2xl border border-slate-800/80 bg-[#16161B] p-5 sm:p-7">
        <div className="flex items-center gap-2 font-mono-ui text-xs text-[#7DD3FC]">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>How Definity Works</span>
        </div>
        <h1 className="mt-2 font-typewriter text-2xl font-bold text-[#E6EDF5] sm:text-3xl [text-wrap:balance]">
          Learn AI Terms from One Sentence to 36,000 Feet
        </h1>
        <p className="mt-2.5 max-w-[68ch] font-typewriter text-sm leading-relaxed text-slate-300 sm:text-base">
          Every term you look up is automatically categorized, tagged, saved locally to your
          device, and ready to zoom out step by step whenever you want deeper intuition.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onStartDefining}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#7DD3FC]/50 bg-[#7DD3FC]/16 px-4 py-2 font-mono-ui text-xs font-medium text-[#BAE6FD] hover:bg-[#7DD3FC]/24"
          >
            Look up a new term
          </button>
          <PWAInstallButton />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800/80 bg-[#16161B] p-5 sm:p-6">
          <div className="flex items-center gap-2 font-mono-ui text-xs text-[#BAE6FD]">
            <Layers className="h-4 w-4 text-[#7DD3FC]" aria-hidden="true" />
            <span>The Four Zoom-Out Levels</span>
          </div>
          <ol className="mt-4 space-y-3.5">
            {ZOOM_GUIDE.map((item) => (
              <li
                key={item.level}
                className="rounded-xl border border-slate-800/70 bg-[#121214] p-3.5"
              >
                <p className="font-mono-ui text-xs font-medium text-[#7DD3FC]">
                  {item.level}
                </p>
                <p className="mt-1 font-typewriter text-sm leading-relaxed text-slate-300">
                  {item.summary}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800/80 bg-[#16161B] p-5 sm:p-6">
            <div className="flex items-center gap-2 font-mono-ui text-xs text-[#BAE6FD]">
              <Search className="h-4 w-4 text-[#7DD3FC]" aria-hidden="true" />
              <span>Library Search Tips</span>
            </div>
            <ul className="mt-3.5 space-y-2.5 font-typewriter text-sm leading-relaxed text-slate-300">
              <li>
                • Type <span className="font-mono-ui text-[#BAE6FD]">Search: RAG</span> to jump
                straight to matching terms with exact title matches ranked first.
              </li>
              <li>
                • Type <span className="font-mono-ui text-[#BAE6FD]">#retrieval</span> or tap any
                tag on a term card to filter related concepts.
              </li>
              <li>
                • Combine category tabs with keywords to narrow down Foundations, Prompting,
                Models, Data, or Architecture.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-800/80 bg-[#16161B] p-5 sm:p-6">
            <div className="flex items-center gap-2 font-mono-ui text-xs text-[#BAE6FD]">
              <Smartphone className="h-4 w-4 text-[#7DD3FC]" aria-hidden="true" />
              <span>Install on Mobile &amp; Offline Use</span>
            </div>
            <p className="mt-3 font-typewriter text-sm leading-relaxed text-slate-300">
              Definity is an installable Progressive Web App. All 7 starter terms and every
              definition or zoom level you have already opened stay saved on your device and work
              offline. Looking up brand-new terms uses the connected AI backend when online.
            </p>
            <p className="mt-2.5 font-mono-ui text-xs text-slate-400">
              iOS Safari: tap Share → Add to Home Screen. Android/Chrome: tap Install App when
              prompted or use your browser menu → Install app.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
