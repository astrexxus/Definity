import React from 'react';
import {BookOpen, Compass, Layers, Library, Plus} from 'lucide-react';
import type {AppView} from '../types';
import {DefinityLogo} from './DefinityLogo';
import {PWAInstallButton} from './PWAInstallButton';

interface HeaderProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  onFocusDefine: () => void;
  libraryCount: number;
}

const NAV_ITEMS: Array<{id: AppView; label: string; mobileLabel: string; icon: React.ComponentType<{className?: string}>}> = [
  {id: 'dictionary', label: 'Dictionary', mobileLabel: 'Dictionary', icon: BookOpen},
  {id: 'library', label: 'Library', mobileLabel: 'Library', icon: Library},
  {id: 'map', label: '36k-Foot Map', mobileLabel: '36k Map', icon: Layers},
  {id: 'guide', label: 'Guide', mobileLabel: 'Guide', icon: Compass},
];

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onChangeView,
  onFocusDefine,
  libraryCount,
}) => {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#121214]/92 backdrop-blur-md pt-safe">
        <div className="mx-auto flex h-[52px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 md:h-16 md:gap-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => onChangeView('dictionary')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7DD3FC] whitespace-nowrap shrink-0"
          >
            <DefinityLogo className="h-7 w-7 shrink-0" />
            <span className="font-typewriter text-lg font-bold tracking-tight text-[#E6EDF5]">
              Definity
            </span>
          </button>

          {/* Zone 2: Desktop single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 font-mono-ui text-xs"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeView(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7DD3FC] ${
                    isActive
                      ? 'text-[#BAE6FD]'
                      : 'text-slate-400 hover:text-[#E6EDF5]'
                  }`}
                >
                  <span>
                    {item.label}
                    {item.id === 'library' ? ` (${libraryCount})` : ''}
                  </span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#7DD3FC]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary action (+ optional install trigger when prompt is available) */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={onFocusDefine}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#7DD3FC]/40 bg-[#7DD3FC]/14 px-3.5 py-2 font-mono-ui text-xs font-medium text-[#BAE6FD] transition-colors hover:bg-[#7DD3FC]/22 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7DD3FC] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Define Term</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Thumb-Zone Navigation Bar (<= 15% aggregate sticky cap) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800/90 bg-[#121214]/95 backdrop-blur-md pb-safe md:hidden"
      >
        <div className="grid h-[60px] grid-cols-4 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 px-1 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#7DD3FC] ${
                  isActive ? 'text-[#7DD3FC]' : 'text-slate-400 hover:text-[#E6EDF5]'
                }`}
              >
                <Icon className="h-[20px] w-[20px] shrink-0" aria-hidden="true" />
                <span className="font-mono-ui text-[10px] font-medium tracking-tight whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
