import { useState } from 'react';
import { ArrowLeft, Loader2, Calculator } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import DoseFractionSelector from './DoseFractionSelector';
import ReminderTimePicker from './ReminderTimePicker';
import PhotoUpload from './PhotoUpload';
import {
  saveLocalMedicine,
  generateId,
  calculateEndDate,
  type LocalMedicine,
} from '../../hooks/useQueries';
import { scheduleNotificationsForMedicine } from '../../services/notificationService';

interface AddMedicineFormProps {
  onBack: () => void;
  onSuccess: () => void;
  prefillData?: Partial<LocalMedicine>;
  scanPrefill?: { name?: string; totalTablets?: number };
}

export default function AddMedicineForm({ onBack, onSuccess, prefillData, scanPrefill }: AddMedicineFormProps) {
  const [name, setName] = useState(prefillData?.name || scanPrefill?.name || '');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(prefillData?.photoUrl);
  const [totalTablets, setTotalTablets] = useState(
    prefillData?.totalTablets?.toString() ||
    scanPrefill?.totalTablets?.toString() ||
    ''
  );
  const [doseFraction, setDoseFraction] = useState(
    prefillData?.doseFraction || { numerator: 1, denominator: 1 }
  );
  const [dosesPerDay, setDosesPerDay] = useState(
    prefillData?.dosesPerDay?.toString() || '1'
  );
  const [reminders, setReminders] = useState<string[]>(prefillData?.reminders || ['08:00']);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const totalNum = parseFloat(totalTablets) || 0;
  const dosesNum = parseInt(dosesPerDay) || 1;
  const doseAmount = doseFraction.numerator / doseFraction.denominator;
  const dailyConsumption = doseAmount * dosesNum;
  const daysRemaining = dailyConsumption > 0 ? Math.floor(totalNum / dailyConsumption) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) { setError('Medicine name is required'); return; }
    if (totalNum <= 0) { setError('Total tablets must be greater than 0'); return; }
    if (reminders.length === 0) { setError('Add at least one reminder time'); return; }

    setIsSaving(true);
    try {
      const startDate = new Date();
      const endDate = calculateEndDate(totalNum, doseFraction, dosesNum, startDate);

      const medicine: LocalMedicine = {
        id: prefillData?.id || generateId(),
        name: name.trim(),
        photoUrl,
        totalTablets: totalNum,
        doseFraction,
        dosesPerDay: dosesNum,
        reminders,
        startDate: startDate.toISOString(),
        calculatedEndDate: endDate.toISOString(),
        remainingTablets: totalNum,
        isActive: true,
        consecutiveMisses: 0,
        streak: 0,
      };

      saveLocalMedicine(medicine);
      scheduleNotificationsForMedicine(medicine);
      onSuccess();
    } catch {
      setError('Failed to save medicine. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col min-h-full pb-8 page-transition">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 pt-6 pb-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="w-10 h-10 rounded-2xl"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="font-display text-2xl font-bold text-foreground">
          {prefillData?.id ? 'Restart Medicine' : 'Add Medicine'}
        </h1>
      </div>

      {/* Scan prefill notice */}
      {(scanPrefill?.name || scanPrefill?.totalTablets) && (
        <div className="mx-5 mb-4 bg-mint-light dark:bg-mint/10 rounded-2xl p-3 flex items-center gap-2">
          <span className="text-lg">🔍</span>
          <p className="text-sm text-mint font-semibold">
            Pre-filled from Smart Pill Scanner — review and confirm
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="px-5 space-y-5 flex-1">
        {/* Medicine photo */}
        <div className="space-y-2">
          <Label className="text-base font-semibold">Photo (optional)</Label>
          <PhotoUpload
            photoUrl={photoUrl}
            onPhotoChange={(url) => setPhotoUrl(url)}
          />
        </div>

        {/* Medicine name */}
        <div className="space-y-2">
          <Label htmlFor="med-name" className="text-base font-semibold">Medicine Name *</Label>
          <Input
            id="med-name"
            type="text"
            placeholder="e.g., Metformin 500mg"
            value={name}
            onChange={e => setName(e.target.value)}
            className="h-12 text-base rounded-xl"
            required
          />
        </div>

        {/* Total tablets */}
        <div className="space-y-2">
          <Label htmlFor="total-tablets" className="text-base font-semibold">Total Tablets in Strip *</Label>
          <Input
            id="total-tablets"
            type="number"
            placeholder="e.g., 30"
            value={totalTablets}
            onChange={e => setTotalTablets(e.target.value)}
            className="h-12 text-base rounded-xl"
            min="1"
            step="0.5"
            required
          />
        </div>

        {/* Dose fraction */}
        <div className="space-y-2">
          <Label className="text-base font-semibold">Dose per Intake *</Label>
          <DoseFractionSelector value={doseFraction} onChange={setDoseFraction} />
        </div>

        {/* Doses per day */}
        <div className="space-y-2">
          <Label className="text-base font-semibold">Times per Day *</Label>
          <div className="flex gap-2">
            {[1, 2, 3, 4].map(n => (
              <button
                key={n}
                type="button"
                onClick={() => setDosesPerDay(String(n))}
                className={`flex-1 h-12 rounded-xl text-base font-semibold border-2 transition-all duration-200 ${
                  dosesPerDay === String(n)
                    ? 'border-mint bg-mint-light text-mint dark:bg-mint/20'
                    : 'border-border bg-card text-foreground hover:border-mint/50'
                }`}
              >
                {n}×
              </button>
            ))}
          </div>
        </div>

        {/* Reminder times */}
        <div className="space-y-2">
          <Label className="text-base font-semibold">Reminder Times *</Label>
          <ReminderTimePicker times={reminders} onChange={setReminders} />
        </div>

        {/* Calculated info */}
        {totalNum > 0 && (
          <div className="bg-sky-light dark:bg-sky/10 rounded-2xl p-4 flex items-center gap-3">
            <Calculator className="w-5 h-5 text-sky flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-foreground">
                This strip will last approximately{' '}
                <span className="text-sky font-bold">{daysRemaining} days</span>
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {totalNum} tablets ÷ ({doseFraction.numerator}/{doseFraction.denominator} × {dosesNum}/day)
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-danger/10 border border-danger/20 rounded-xl p-3 text-danger text-sm">
            {error}
          </div>
        )}

        <Button
          type="submit"
          disabled={isSaving}
          className="w-full h-14 text-lg font-bold rounded-2xl bg-mint hover:bg-mint/90 text-white"
        >
          {isSaving ? (
            <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving...</>
          ) : (
            '💊 Save Medicine'
          )}
        </Button>
      </form>
    </div>
  );
}
