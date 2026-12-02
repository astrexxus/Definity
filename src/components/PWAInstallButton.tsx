import React, {useState} from 'react';
import {Download, Share, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({compact = false}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        aria-label="Install Definity app"
        className={`inline-flex items-center justify-center gap-2 rounded-lg border border-[#7DD3FC]/40 bg-[#7DD3FC]/12 font-mono-ui text-xs font-medium text-[#BAE6FD] transition-colors hover:bg-[#7DD3FC]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7DD3FC] whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[40px] px-3 py-1.5' : 'min-h-[44px] px-4 py-2'
        }`}
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="How to install Definity on iOS"
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700/70 bg-[#18181C] font-mono-ui text-xs font-medium text-[#BAE6FD] transition-colors hover:border-[#7DD3FC]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7DD3FC] whitespace-nowrap shrink-0 ${
            compact ? 'min-h-[40px] px-2.5 py-1.5' : 'min-h-[44px] px-3.5 py-2'
          }`}
        >
          <Share className="h-3.5 w-3.5 text-[#7DD3FC]" aria-hidden="true" />
          <span>Install</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <div className="w-full max-w-sm rounded-2xl border border-slate-700/70 bg-[#16161B] p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <h2
                  id="ios-install-title"
                  className="font-typewriter text-lg font-bold text-[#E6EDF5]"
                >
                  Install on iPhone or iPad
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-[#E6EDF5]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-300">
                <li>
                  1. Tap the <strong className="text-[#BAE6FD]">Share</strong> button in Safari&apos;s
                  toolbar.
                </li>
                <li>
                  2. Scroll down and tap{' '}
                  <strong className="text-[#BAE6FD]">Add to Home Screen</strong>.
                </li>
                <li>3. Open Definity from your home screen for full-screen offline study.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-[44px] w-full rounded-lg border border-[#7DD3FC]/40 bg-[#7DD3FC]/15 px-4 py-2 font-mono-ui text-xs font-medium text-[#BAE6FD] transition-colors hover:bg-[#7DD3FC]/25"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
