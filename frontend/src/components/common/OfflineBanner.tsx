import { WifiOff, RefreshCw } from 'lucide-react';

interface OfflineBannerProps {
  queueLength: number;
  isSyncing: boolean;
}

export default function OfflineBanner({ queueLength, isSyncing }: OfflineBannerProps) {
  return (
    <div className="bg-warning/10 border-b border-warning/20 px-4 py-2 flex items-center gap-2 text-sm">
      {isSyncing ? (
        <RefreshCw className="w-4 h-4 text-warning animate-spin flex-shrink-0" />
      ) : (
        <WifiOff className="w-4 h-4 text-warning flex-shrink-0" />
      )}
      <span className="text-warning font-medium">
        {isSyncing
          ? 'Syncing data...'
          : `Offline mode${queueLength > 0 ? ` · ${queueLength} action${queueLength > 1 ? 's' : ''} queued` : ''}`}
      </span>
    </div>
  );
}
