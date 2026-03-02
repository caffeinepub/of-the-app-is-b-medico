import { Pill, RotateCcw, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import StatusBadge from './StatusBadge';
import { type HistoryEntry, formatFraction } from '../../hooks/useQueries';

interface HistoryMedicineCardProps {
  entry: HistoryEntry;
  onRestart: (entry: HistoryEntry) => void;
}

export default function HistoryMedicineCard({ entry, onRestart }: HistoryMedicineCardProps) {
  const startDate = new Date(entry.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const endDate = new Date(entry.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="bg-card rounded-2xl p-4 shadow-xs border border-border/50">
      <div className="flex items-start gap-3">
        <div className="w-14 h-14 rounded-2xl overflow-hidden flex-shrink-0 bg-muted flex items-center justify-center">
          {entry.photoUrl ? (
            <img src={entry.photoUrl} alt={entry.name} className="w-full h-full object-cover" />
          ) : (
            <Pill className="w-7 h-7 text-muted-foreground" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-display font-bold text-lg text-foreground truncate">{entry.name}</h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            {formatFraction(entry.doseFraction.numerator, entry.doseFraction.denominator)} tablet · {entry.dosesPerDay}×/day
          </p>
          <div className="flex items-center gap-1 mt-1.5">
            <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">{startDate} → {endDate}</span>
          </div>
          <div className="mt-2">
            <StatusBadge status={entry.completionStatus} />
          </div>
        </div>
      </div>

      <Button
        variant="outline"
        onClick={() => onRestart(entry)}
        className="w-full mt-3 h-11 rounded-xl text-base font-semibold border-mint/30 text-mint hover:bg-mint-light hover:border-mint"
      >
        <RotateCcw className="w-4 h-4 mr-2" /> Restart Cycle
      </Button>
    </div>
  );
}
