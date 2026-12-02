import React from 'react';
import {AlertCircle, ArrowRight, Loader2, Search} from 'lucide-react';
import {QUICK_PICK_TERMS} from '../data/seedTerms';

interface TermLookupBarProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (value: string) => void;
  onSubmit: (termToDefine?: string) => void;
  isLoading: boolean;
  error: string | null;
}

export const TermLookupBar: React.FC<TermLookupBarProps> = ({
  inputRef,
  value,
  onChange,
  onSubmit,
  isLoading,
  error,
}) => {
  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <section aria-label="Look up an AI term" className="rounded-xl border border-slate-800/80 bg-[#16161B] p-4 sm:p-5">
      <form onSubmit={handleFormSubmit} noValidate>
        <label
          htmlFor="term-lookup-input"
          className="block font-mono-ui text-xs text-slate-400"
        >
          Look up any AI word, phrase, or acronym
        </label>
        <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="term-lookup-input"
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="e.g. Context Window, AI Agent..."
              maxLength={80}
              disabled={isLoading}
              className="min-h-[44px] w-full rounded-lg border border-slate-700/70 bg-[#121214] pl-10 pr-4 font-mono-ui text-sm text-[#E6EDF5] placeholder:text-slate-500 focus:border-[#7DD3FC] focus:outline-none disabled:opacity-60"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#7DD3FC]/50 bg-[#7DD3FC]/16 px-5 py-2 font-mono-ui text-xs font-medium text-[#BAE6FD] transition-colors hover:bg-[#7DD3FC]/25 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Defining...</span>
              </>
            ) : (
              <>
                <span>Define</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-950/30 px-3.5 py-2.5 font-mono-ui text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-3.5 flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
        <span className="font-mono-ui text-xs text-slate-400 shrink-0">Try:</span>
        {QUICK_PICK_TERMS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            disabled={isLoading}
            onClick={() => {
              onChange(suggestion);
              onSubmit(suggestion);
            }}
            className="min-h-[40px] rounded-md border border-slate-800 bg-[#18181C] px-2.5 py-1 font-mono-ui text-xs text-slate-300 transition-colors hover:border-[#7DD3FC]/40 hover:text-[#BAE6FD] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </section>
  );
};
