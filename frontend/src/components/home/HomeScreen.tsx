import { useState, useEffect } from 'react';
import { Plus, Scan } from 'lucide-react';
import { Button } from '@/components/ui/button';
import CircularProgressIndicator from './CircularProgressIndicator';
import AdherenceCard from './AdherenceCard';
import TodayMedicineCard from './TodayMedicineCard';
import {
  getLocalMedicines,
  getTodayDoseLogs,
  calculateAdherence,
  calculateStreak,
  getLocalDoseLogs,
  type LocalMedicine,
} from '../../hooks/useQueries';
import { type UserProfile } from '../../backend';

interface HomeScreenProps {
  userProfile: UserProfile | null;
  onAddMedicine: () => void;
  onScanPills: () => void;
  onLogDose: (medicine: LocalMedicine) => void;
}

export default function HomeScreen({ userProfile, onAddMedicine, onScanPills, onLogDose }: HomeScreenProps) {
  const [medicines, setMedicines] = useState<LocalMedicine[]>([]);
  const [todayProgress, setTodayProgress] = useState(0);
  const [adherence, setAdherence] = useState(100);
  const [streak, setStreak] = useState(0);
  const [todayTakenMap, setTodayTakenMap] = useState<Record<string, number>>({});

  useEffect(() => {
    const activeMeds = getLocalMedicines().filter(m => m.isActive);
    setMedicines(activeMeds);

    const todayLogs = getTodayDoseLogs();
    const allLogs = getLocalDoseLogs();

    // Calculate today's progress
    const totalScheduledToday = activeMeds.reduce((sum, m) => sum + m.dosesPerDay, 0);
    const takenToday = todayLogs.filter(l => l.status === 'taken').length;
    setTodayProgress(totalScheduledToday > 0 ? Math.round((takenToday / totalScheduledToday) * 100) : 0);

    // Overall adherence
    setAdherence(calculateAdherence(allLogs));
    setStreak(calculateStreak(allLogs));

    // Per-medicine taken count today
    const takenMap: Record<string, number> = {};
    todayLogs.filter(l => l.status === 'taken').forEach(l => {
      takenMap[l.medicineId] = (takenMap[l.medicineId] || 0) + 1;
    });
    setTodayTakenMap(takenMap);
  }, []);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="flex flex-col min-h-full pb-24 page-transition">
      {/* Header */}
      <div className="px-5 pt-6 pb-4">
        <p className="text-sm text-muted-foreground font-medium">{today}</p>
        <h1 className="font-display text-2xl font-bold text-foreground mt-0.5">
          Good {getGreeting()}, {userProfile?.name?.split(' ')[0] || 'there'}! 👋
        </h1>
      </div>

      {/* Progress section */}
      <div className="px-5 mb-5">
        <div className="bg-card rounded-3xl p-5 shadow-soft border border-border/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Today's Progress</p>
              <p className="font-display text-lg font-bold text-foreground mt-1">
                {medicines.length === 0 ? 'No medicines added' : `${medicines.length} medicine${medicines.length > 1 ? 's' : ''} scheduled`}
              </p>
            </div>
            <CircularProgressIndicator
              percentage={todayProgress}
              size={100}
              strokeWidth={9}
              label="done"
            />
          </div>
        </div>
      </div>

      {/* Adherence card */}
      <div className="px-5 mb-5">
        <AdherenceCard percentage={adherence} streak={streak} />
      </div>

      {/* Today's medicines */}
      <div className="px-5 flex-1">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-xl font-bold text-foreground">Today's Medicines</h2>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={onScanPills}
              className="w-9 h-9 rounded-xl text-muted-foreground hover:text-mint hover:bg-mint-light"
              title="Scan pills"
            >
              <Scan className="w-5 h-5" />
            </Button>
            <Button
              size="icon"
              onClick={onAddMedicine}
              className="w-9 h-9 rounded-xl bg-mint hover:bg-mint/90 text-white"
              title="Add medicine"
            >
              <Plus className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {medicines.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <img
              src="/assets/generated/empty-state.dim_400x400.png"
              alt="No medicines"
              className="w-40 h-40 object-contain mb-4 opacity-80"
            />
            <p className="font-display text-lg font-bold text-foreground">No medicines yet</p>
            <p className="text-muted-foreground text-base mt-1 max-w-xs">
              Add your first medicine to start tracking your doses
            </p>
            <Button
              onClick={onAddMedicine}
              className="mt-4 h-12 px-6 text-base font-semibold rounded-2xl bg-mint hover:bg-mint/90 text-white"
            >
              <Plus className="w-5 h-5 mr-2" /> Add Medicine
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {medicines.map(med => (
              <TodayMedicineCard
                key={med.id}
                medicine={med}
                takenToday={todayTakenMap[med.id] || 0}
                onLogDose={onLogDose}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}
