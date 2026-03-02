import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Pill, Check, Clock, X, Loader2 } from 'lucide-react';
import {
  saveLocalDoseLog,
  saveLocalMedicine,
  getLocalMedicines,
  generateId,
  type LocalMedicine,
} from '../../hooks/useQueries';
import { addToOfflineQueue, isOnline } from '../../services/offlineQueue';
import { useSaveDoseLog } from '../../hooks/useQueries';
import { DoseStatus } from '../../backend';

interface DoseActionModalProps {
  medicine: LocalMedicine | null;
  open: boolean;
  onClose: () => void;
  onEmergencyAlert: (medicineName: string) => void;
  onRefresh: () => void;
}

export default function DoseActionModal({
  medicine,
  open,
  onClose,
  onEmergencyAlert,
  onRefresh,
}: DoseActionModalProps) {
  const [isLogging, setIsLogging] = useState(false);
  const { mutate: saveDoseLogBackend } = useSaveDoseLog();

  if (!medicine) return null;

  const logDose = async (status: 'taken' | 'missed') => {
    setIsLogging(true);
    const logId = generateId();
    const now = new Date().toISOString();

    const log = {
      logId,
      medicineId: medicine.id,
      doseTime: now,
      status,
      synced: false,
    };

    // Save locally
    saveLocalDoseLog(log);

    // Update medicine state
    const medicines = getLocalMedicines();
    const med = medicines.find(m => m.id === medicine.id);
    if (med) {
      if (status === 'taken') {
        const doseAmount = med.doseFraction.numerator / med.doseFraction.denominator;
        med.remainingTablets = Math.max(0, med.remainingTablets - doseAmount);
        med.consecutiveMisses = 0;
        med.streak = (med.streak || 0) + 1;
      } else {
        med.consecutiveMisses = (med.consecutiveMisses || 0) + 1;
        med.streak = 0;
        if (med.consecutiveMisses >= 3) {
          onEmergencyAlert(med.name);
          med.consecutiveMisses = 0;
        }
      }
      saveLocalMedicine(med);
    }

    // Sync to backend if online
    if (isOnline()) {
      saveDoseLogBackend({
        logId,
        medicineId: medicine.id,
        doseTime: BigInt(new Date(now).getTime()) * BigInt(1_000_000),
        status: status === 'taken' ? DoseStatus.taken : DoseStatus.missed,
      });
    } else {
      addToOfflineQueue(log);
    }

    setIsLogging(false);
    onRefresh();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={open ? onClose : undefined}>
      <DialogContent className="rounded-3xl max-w-sm mx-auto">
        <DialogHeader>
          <div className="flex justify-center mb-3">
            <div className="w-20 h-20 rounded-3xl overflow-hidden bg-mint-light dark:bg-mint/10 flex items-center justify-center">
              {medicine.photoUrl ? (
                <img src={medicine.photoUrl} alt={medicine.name} className="w-full h-full object-cover" />
              ) : (
                <Pill className="w-10 h-10 text-mint" />
              )}
            </div>
          </div>
          <DialogTitle className="text-center font-display text-xl">
            Time for {medicine.name}
          </DialogTitle>
          <p className="text-center text-muted-foreground text-base">
            {medicine.doseFraction.numerator}/{medicine.doseFraction.denominator} tablet
            · {medicine.remainingTablets.toFixed(1)} remaining
          </p>
        </DialogHeader>

        <div className="space-y-3 mt-2">
          <Button
            onClick={() => logDose('taken')}
            disabled={isLogging}
            className="w-full h-14 text-lg font-bold rounded-2xl bg-success hover:bg-success/90 text-white"
          >
            {isLogging ? <Loader2 className="w-5 h-5 animate-spin" /> : (
              <><Check className="w-5 h-5 mr-2" /> Taken</>
            )}
          </Button>

          <Button
            onClick={() => logDose('taken')}
            disabled={isLogging}
            variant="outline"
            className="w-full h-14 text-lg font-bold rounded-2xl border-2 border-mint text-mint hover:bg-mint-light"
          >
            <Clock className="w-5 h-5 mr-2" /> Take Now
          </Button>

          <Button
            onClick={() => logDose('missed')}
            disabled={isLogging}
            variant="ghost"
            className="w-full h-12 text-base font-semibold rounded-2xl text-muted-foreground hover:text-danger hover:bg-danger/5"
          >
            <X className="w-4 h-4 mr-2" /> Skip this dose
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
