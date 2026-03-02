import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import HistoryMedicineCard from './HistoryMedicineCard';
import { getHistory, type HistoryEntry } from '../../hooks/useQueries';

interface HistoryScreenProps {
  onRestart: (entry: HistoryEntry) => void;
}

export default function HistoryScreen({ onRestart }: HistoryScreenProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setHistory(getHistory().sort((a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime()));
  }, []);

  const completed = history.filter(h => h.completionStatus === 'completed');
  const stopped = history.filter(h => h.completionStatus === 'stopped');
  const missed = history.filter(h => h.completionStatus === 'frequently_missed');

  return (
    <div className="flex flex-col min-h-full pb-24 page-transition">
      <div className="px-5 pt-6 pb-4">
        <h1 className="font-display text-2xl font-bold text-foreground">Medicine History</h1>
        <p className="text-muted-foreground text-base mt-0.5">Your past medicine cycles</p>
      </div>

      {history.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 py-16 px-5 text-center">
          <img
            src="/assets/generated/empty-state.dim_400x400.png"
            alt="No history"
            className="w-40 h-40 object-contain mb-4 opacity-80"
          />
          <p className="font-display text-lg font-bold text-foreground">No history yet</p>
          <p className="text-muted-foreground text-base mt-1 max-w-xs">
            Completed medicine cycles will appear here
          </p>
        </div>
      ) : (
        <div className="px-5 space-y-6">
          {completed.length > 0 && (
            <Section title="✅ Completed Successfully" entries={completed} onRestart={onRestart} />
          )}
          {stopped.length > 0 && (
            <Section title="⏸ Stopped Midway" entries={stopped} onRestart={onRestart} />
          )}
          {missed.length > 0 && (
            <Section title="⚠️ Frequently Missed" entries={missed} onRestart={onRestart} />
          )}
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  entries,
  onRestart,
}: {
  title: string;
  entries: HistoryEntry[];
  onRestart: (entry: HistoryEntry) => void;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Clock className="w-4 h-4 text-muted-foreground" />
        <h2 className="font-display text-lg font-bold text-foreground">{title}</h2>
      </div>
      <div className="space-y-3">
        {entries.map(entry => (
          <HistoryMedicineCard key={entry.id} entry={entry} onRestart={onRestart} />
        ))}
      </div>
    </div>
  );
}
