import { type LocalMedicine } from '../hooks/useQueries';

const SCHEDULED_NOTIFICATIONS_KEY = 'bmedico_scheduled_notifications';

interface ScheduledNotification {
  id: string;
  medicineId: string;
  medicineName: string;
  photoUrl?: string;
  scheduledTime: string; // ISO
  fired: boolean;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  const permission = await Notification.requestPermission();
  return permission === 'granted';
}

export function scheduleNotificationsForMedicine(medicine: LocalMedicine): void {
  const stored = getScheduledNotifications();
  const today = new Date();

  medicine.reminders.forEach((timeStr, idx) => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const scheduledTime = new Date(today);
    scheduledTime.setHours(hours, minutes, 0, 0);

    // If time already passed today, schedule for tomorrow
    if (scheduledTime <= today) {
      scheduledTime.setDate(scheduledTime.getDate() + 1);
    }

    const notifId = `${medicine.id}-${idx}-${scheduledTime.toDateString()}`;
    if (!stored.find(n => n.id === notifId)) {
      stored.push({
        id: notifId,
        medicineId: medicine.id,
        medicineName: medicine.name,
        photoUrl: medicine.photoUrl,
        scheduledTime: scheduledTime.toISOString(),
        fired: false,
      });
    }
  });

  localStorage.setItem(SCHEDULED_NOTIFICATIONS_KEY, JSON.stringify(stored));
}

export function getScheduledNotifications(): ScheduledNotification[] {
  try {
    const raw = localStorage.getItem(SCHEDULED_NOTIFICATIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function checkAndFireNotifications(
  onReminderFire: (medicineId: string, medicineName: string) => void
): void {
  if (Notification.permission !== 'granted') return;

  const notifications = getScheduledNotifications();
  const now = new Date();
  let updated = false;

  notifications.forEach(notif => {
    if (!notif.fired && new Date(notif.scheduledTime) <= now) {
      notif.fired = true;
      updated = true;

      new Notification(`💊 Time to take ${notif.medicineName}`, {
        body: 'Tap to log your dose',
        icon: notif.photoUrl || '/assets/generated/b-medico-logo.dim_256x256.png',
        tag: notif.id,
      });

      onReminderFire(notif.medicineId, notif.medicineName);
    }
  });

  if (updated) {
    localStorage.setItem(SCHEDULED_NOTIFICATIONS_KEY, JSON.stringify(notifications));
  }
}

export function checkStockAlerts(medicines: LocalMedicine[]): void {
  if (Notification.permission !== 'granted') return;

  const alertedKey = 'bmedico_stock_alerts';
  const alerted: string[] = JSON.parse(localStorage.getItem(alertedKey) || '[]');

  medicines.forEach(med => {
    if (!med.isActive) return;
    const endDate = new Date(med.calculatedEndDate);
    const twoDaysFromNow = new Date();
    twoDaysFromNow.setDate(twoDaysFromNow.getDate() + 2);

    const alertId = `${med.id}-${endDate.toDateString()}`;
    if (endDate <= twoDaysFromNow && !alerted.includes(alertId)) {
      new Notification(`⚠️ Low Stock: ${med.name}`, {
        body: `Only ${med.remainingTablets.toFixed(1)} tablets left. Stock ends in ~2 days.`,
        icon: '/assets/generated/b-medico-logo.dim_256x256.png',
      });
      alerted.push(alertId);
      localStorage.setItem(alertedKey, JSON.stringify(alerted));
    }
  });
}
