import React from 'react';
import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-4 right-4 z-50 mx-auto flex max-w-md items-center gap-2.5 rounded-lg border border-amber-400/40 bg-[#18181C]/95 px-3.5 py-2.5 font-mono-ui text-xs text-amber-200 shadow-xl backdrop-blur-md md:bottom-5 md:left-auto md:right-5"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
      <span>Offline mode — browsing saved &amp; seeded terms locally.</span>
    </div>
  );
};
