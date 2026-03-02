import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Pill, RefreshCw, Archive } from 'lucide-react';
import {
  saveLocalMedicine,
  saveHistory,
  deleteLocalMedicine,
  calculateEndDate,
  type LocalMedicine,
} from '../../hooks/useQueries';

interface EndCycleModalProps {
  medicine: LocalMedicine | null;
  open: boolean;
  onClose: () => void;
  onRefresh: () => void;
}

export default function EndCycleModal({ medicine, open, onClose, onRefresh }: EndCycleModalProps) {
  if (!medicine) return null;

  const handleContinueCycle = () => {
    const startDate = new Date();
    const endDate = calculateEndDate(
      medicine.totalTablets,
      medicine.doseFraction,
      medicine.dosesPerDay,
      startDate
    );
    saveLocalMedicine({
      ...medicine,
      remainingTablets: medicine.totalTablets,
      startDate: startDate.toISOString(),
      calculatedEndDate: endDate.toISOString(),
      consecutiveMisses: 0,
    });
    onRefresh();
    onClose();
  };

  const handleEndCycle = () => {
    // Move to history
    saveHistory({
      ...medicine,
      endDate: new Date().toISOString(),
      completionStatus: medicine.consecutiveMisses >= 3 ? 'frequently_missed' : 'completed',
    });
    deleteLocalMedicine(medicine.id);
    onRefresh();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={open ? onClose : undefined}>
      <DialogContent className="rounded-3xl max-w-sm mx-auto">
        <DialogHeader>
          <div className="flex justify-center mb-3">
            <div className="w-20 h-20 rounded-3xl overflow-hidden bg-warning-light dark:bg-warning/10 flex items-center justify-center">
              {medicine.photoUrl ? (
                <img src={medicine.photoUrl} alt={medicine.name} className="w-full h-full object-cover" />
              ) : (
                <Pill className="w-10 h-10 text-warning" />
              )}
            </div>
          </div>
          <DialogTitle className="text-center font-display text-xl">
            Strip Finished!
          </DialogTitle>
          <DialogDescription className="text-center text-base">
            <span className="font-semibold text-foreground">{medicine.name}</span> strip has ended.
            What would you like to do?
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 mt-2">
          <Button
            onClick={handleContinueCycle}
            className="w-full h-14 text-lg font-bold rounded-2xl bg-mint hover:bg-mint/90 text-white"
          >
            <RefreshCw className="w-5 h-5 mr-2" /> Continue Cycle
          </Button>
          <Button
            onClick={handleEndCycle}
            variant="outline"
            className="w-full h-14 text-lg font-bold rounded-2xl border-2"
          >
            <Archive className="w-5 h-5 mr-2" /> End Cycle
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
