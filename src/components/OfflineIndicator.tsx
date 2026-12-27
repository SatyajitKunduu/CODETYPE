import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-sm border border-gold-deep bg-paper px-3.5 py-2 text-xs font-medium text-ink shadow-md"
    >
      <WifiOff className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
      <span>Offline mode — practicing from local archive</span>
    </div>
  );
};
