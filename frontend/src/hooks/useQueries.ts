import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { type Medicine, type DoseLog, type UserProfile, DoseStatus } from '../backend';

// ── User Profile ─────────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// ── Medicine ─────────────────────────────────────────────────────────────────

export function useGetMedicine(id: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Medicine>({
    queryKey: ['medicine', id],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getMedicine(id);
    },
    enabled: !!actor && !actorFetching && !!id,
    retry: false,
  });
}

export function useSaveMedicine() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (medicine: Medicine) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveMedicine(medicine);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
      queryClient.invalidateQueries({ queryKey: ['medicine'] });
    },
  });
}

// ── Dose Log ─────────────────────────────────────────────────────────────────

export function useGetDoseLog(logId: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<DoseLog>({
    queryKey: ['doseLog', logId],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getDoseLog(logId);
    },
    enabled: !!actor && !actorFetching && !!logId,
    retry: false,
  });
}

export function useSaveDoseLog() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (doseLog: DoseLog) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveDoseLog(doseLog);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['doseLogs'] });
      queryClient.invalidateQueries({ queryKey: ['doseLog'] });
      queryClient.invalidateQueries({ queryKey: ['medicine', variables.medicineId] });
      queryClient.invalidateQueries({ queryKey: ['adherence'] });
      queryClient.invalidateQueries({ queryKey: ['weeklyReport'] });
    },
  });
}

// ── Local Medicine Store (localStorage-backed for offline) ───────────────────

export interface LocalMedicine {
  id: string;
  name: string;
  photoUrl?: string;
  totalTablets: number; // stored as decimal (e.g. 10.5)
  doseFraction: { numerator: number; denominator: number };
  dosesPerDay: number;
  reminders: string[]; // HH:MM strings
  startDate: string; // ISO
  calculatedEndDate: string; // ISO
  remainingTablets: number;
  isActive: boolean;
  consecutiveMisses: number;
  streak: number;
}

export interface LocalDoseLog {
  logId: string;
  medicineId: string;
  doseTime: string; // ISO
  status: 'taken' | 'missed';
  synced: boolean;
}

const MEDICINES_KEY = 'bmedico_medicines';
const DOSE_LOGS_KEY = 'bmedico_dose_logs';
const HISTORY_KEY = 'bmedico_history';

export interface HistoryEntry extends LocalMedicine {
  endDate: string;
  completionStatus: 'completed' | 'stopped' | 'frequently_missed';
}

export function getLocalMedicines(): LocalMedicine[] {
  try {
    const raw = localStorage.getItem(MEDICINES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalMedicine(medicine: LocalMedicine): void {
  const medicines = getLocalMedicines();
  const idx = medicines.findIndex(m => m.id === medicine.id);
  if (idx >= 0) {
    medicines[idx] = medicine;
  } else {
    medicines.push(medicine);
  }
  localStorage.setItem(MEDICINES_KEY, JSON.stringify(medicines));
}

export function deleteLocalMedicine(id: string): void {
  const medicines = getLocalMedicines().filter(m => m.id !== id);
  localStorage.setItem(MEDICINES_KEY, JSON.stringify(medicines));
}

export function getLocalDoseLogs(): LocalDoseLog[] {
  try {
    const raw = localStorage.getItem(DOSE_LOGS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalDoseLog(log: LocalDoseLog): void {
  const logs = getLocalDoseLogs();
  const idx = logs.findIndex(l => l.logId === log.logId);
  if (idx >= 0) {
    logs[idx] = log;
  } else {
    logs.push(log);
  }
  localStorage.setItem(DOSE_LOGS_KEY, JSON.stringify(logs));
}

export function getHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveHistory(entry: HistoryEntry): void {
  const history = getHistory();
  const idx = history.findIndex(h => h.id === entry.id);
  if (idx >= 0) {
    history[idx] = entry;
  } else {
    history.push(entry);
  }
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function fractionToDecimal(numerator: number, denominator: number): number {
  return numerator / denominator;
}

export function calculateEndDate(
  totalTablets: number,
  doseFraction: { numerator: number; denominator: number },
  dosesPerDay: number,
  startDate: Date
): Date {
  const doseAmount = fractionToDecimal(doseFraction.numerator, doseFraction.denominator);
  const dailyConsumption = doseAmount * dosesPerDay;
  if (dailyConsumption <= 0) return startDate;
  const daysRemaining = totalTablets / dailyConsumption;
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + Math.floor(daysRemaining));
  return endDate;
}

export function formatFraction(numerator: number, denominator: number): string {
  if (denominator === 1) return '1';
  return `${numerator}/${denominator}`;
}

export function getDoseLogsForMedicine(medicineId: string): LocalDoseLog[] {
  return getLocalDoseLogs().filter(l => l.medicineId === medicineId);
}

export function getTodayDoseLogs(): LocalDoseLog[] {
  const today = new Date().toDateString();
  return getLocalDoseLogs().filter(l => new Date(l.doseTime).toDateString() === today);
}

export function calculateAdherence(logs: LocalDoseLog[]): number {
  if (logs.length === 0) return 100;
  const taken = logs.filter(l => l.status === 'taken').length;
  return Math.round((taken / logs.length) * 100);
}

export function getWeekLogs(weekOffset = 0): LocalDoseLog[] {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay() - weekOffset * 7);
  startOfWeek.setHours(0, 0, 0, 0);
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 7);
  return getLocalDoseLogs().filter(l => {
    const d = new Date(l.doseTime);
    return d >= startOfWeek && d < endOfWeek;
  });
}

export function calculateStreak(logs: LocalDoseLog[]): number {
  if (logs.length === 0) return 0;
  const sorted = [...logs].sort((a, b) => new Date(b.doseTime).getTime() - new Date(a.doseTime).getTime());
  let streak = 0;
  for (const log of sorted) {
    if (log.status === 'taken') {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}
