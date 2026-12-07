export interface ReminderConfig {
  journaling: boolean;
  medication: boolean;
  dailyCheckin: boolean;
  journalingTime: string;   // "HH:MM"
  medicationTime: string;
  checkinTime: string;
}

export const DEFAULT_REMINDER_CONFIG: ReminderConfig = {
  journaling: true,
  medication: false,
  dailyCheckin: true,
  journalingTime: '20:00',
  medicationTime: '08:00',
  checkinTime: '09:00',
};

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) return 'denied';
  if (Notification.permission !== 'default') return Notification.permission;
  return Notification.requestPermission();
}

export function canNotify(): boolean {
  return 'Notification' in window && Notification.permission === 'granted';
}

function msUntilTime(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  const now = new Date();
  const target = new Date();
  target.setHours(h, m, 0, 0);
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  return target.getTime() - now.getTime();
}

let scheduledTimers: ReturnType<typeof setTimeout>[] = [];

export function clearScheduledReminders() {
  scheduledTimers.forEach(t => clearTimeout(t));
  scheduledTimers = [];
}

function fireNotification(title: string, body: string) {
  if (!canNotify()) return;
  new Notification(title, {
    body,
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    tag: title,
  });
}

export function scheduleReminders(config: ReminderConfig) {
  clearScheduledReminders();
  if (!canNotify()) return;

  if (config.dailyCheckin) {
    const delay = msUntilTime(config.checkinTime);
    scheduledTimers.push(
      setTimeout(() => fireNotification(
        '🌅 Daily Check-in',
        'How are you feeling today? Take a moment to log your mood on RecenterHub.'
      ), delay)
    );
  }

  if (config.journaling) {
    const delay = msUntilTime(config.journalingTime);
    scheduledTimers.push(
      setTimeout(() => fireNotification(
        '📝 Evening Journal',
        'Take a few minutes to reflect on your day. Your mental health matters.'
      ), delay)
    );
  }

  if (config.medication) {
    const delay = msUntilTime(config.medicationTime);
    scheduledTimers.push(
      setTimeout(() => fireNotification(
        '💊 Medication Reminder',
        "Don't forget to take your prescribed medication today."
      ), delay)
    );
  }
}
