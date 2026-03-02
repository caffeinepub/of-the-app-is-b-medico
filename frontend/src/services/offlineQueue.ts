import { type LocalDoseLog } from '../hooks/useQueries';

const OFFLINE_QUEUE_KEY = 'bmedico_offline_queue';

export function getOfflineQueue(): LocalDoseLog[] {
  try {
    const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addToOfflineQueue(log: LocalDoseLog): void {
  const queue = getOfflineQueue();
  queue.push({ ...log, synced: false });
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
}

export function clearOfflineQueue(): void {
  localStorage.removeItem(OFFLINE_QUEUE_KEY);
}

export function removeFromOfflineQueue(logId: string): void {
  const queue = getOfflineQueue().filter(l => l.logId !== logId);
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
}

export function isOnline(): boolean {
  return navigator.onLine;
}
