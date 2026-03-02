import { Clock, Pill, ChevronRight } from 'lucide-react';
import { type LocalMedicine, formatFraction } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';

interface TodayMedicineCardProps {
  medicine: LocalMedicine;
  takenToday: number;
  onLogDose: (medicine: LocalMedicine) => void;
}

export default function TodayMedicineCard({ medicine, takenToday, onLogDose }: TodayMedicineCardProps) {
  const totalDoses = medicine.dosesPerDay;
  const allTaken = takenToday >= totalDoses;

  return (
    <div className={`bg-card rounded-2xl p-4 shadow-xs border transition-all duration-200 ${
      allTaken ? 'border-success/30 bg-success-light/50 dark:bg-success/5' : 'border-border/50'
    }`}>
      <div className="flex items-center gap-3">
        {/* Medicine photo or icon */}
        <div className="w-14 h-14 rounded-2xl overflow-hidden flex-shrink-0 bg-mint-light dark:bg-mint/10 flex items-center justify-center">
          {medicine.photoUrl ? (
            <img src={medicine.photoUrl} alt={medicine.name} className="w-full h-full object-cover" />
          ) : (
            <Pill className="w-7 h-7 text-mint" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-display font-bold text-lg text-foreground truncate">{medicine.name}</h3>
          <div className="flex items-center gap-1 mt-0.5">
            <Clock className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {medicine.reminders.join(', ')}
            </span>
          </div>
          <div className="flex items-center gap-3 mt-1.5">
            <span className="text-sm font-semibold text-foreground">
              {formatFraction(medicine.doseFraction.numerator, medicine.doseFraction.denominator)} tablet
            </span>
            <span className="text-sm text-muted-foreground">
              {medicine.remainingTablets.toFixed(1)} left
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${
            allTaken
              ? 'bg-success/20 text-success'
              : 'bg-mint-light text-mint dark:bg-mint/20'
          }`}>
            {takenToday}/{totalDoses}
          </span>
          {!allTaken && (
            <Button
              size="sm"
              onClick={() => onLogDose(medicine)}
              className="h-8 px-3 text-sm rounded-xl bg-mint hover:bg-mint/90 text-white"
            >
              Log <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
            </Button>
          )}
          {allTaken && (
            <span className="text-xs text-success font-semibold">✓ Done</span>
          )}
        </div>
      </div>
    </div>
  );
}
