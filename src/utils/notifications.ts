// Daily notification helper for iOS Safari / Home Screen PWAs + RFC-5545 .ics recurring reminder export

export type NotificationStatus = 'granted' | 'denied' | 'default' | 'unsupported';

export function getNotificationPermission(): NotificationStatus {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission as NotificationStatus;
}

export async function requestNotificationPermission(): Promise<NotificationStatus> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result as NotificationStatus;
  } catch {
    return 'denied';
  }
}

export async function showItalianReminderNotification(
  title = 'Zeit für dein tägliches Italienisch',
  body = '5 Minuten Verben & Vokabeln genügen – „Andiamo!“'
): Promise<boolean> {
  if (getNotificationPermission() !== 'granted') return false;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && 'showNotification' in reg) {
        await reg.showNotification(title, {
          body,
          icon: './pwa-192x192.png',
          badge: './pwa-192x192.png',
          tag: 'parola-daily-reminder',
        });
        return true;
      }
    }
    new Notification(title, {
      body,
      icon: './pwa-192x192.png',
    });
    return true;
  } catch {
    return false;
  }
}

const LAST_NOTIFIED_KEY = 'parola_last_notified_date';

export function checkAndTriggerDueReminder(enabled: boolean, timeStr: string): void {
  if (!enabled || getNotificationPermission() !== 'granted') return;
  const [hourStr, minStr] = timeStr.split(':');
  const targetHour = Number(hourStr);
  const targetMin = Number(minStr);
  if (Number.isNaN(targetHour) || Number.isNaN(targetMin)) return;

  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;

  if (window.localStorage.getItem(LAST_NOTIFIED_KEY) === todayKey) return;

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const targetMinutes = targetHour * 60 + targetMin;

  if (nowMinutes >= targetMinutes) {
    window.localStorage.setItem(LAST_NOTIFIED_KEY, todayKey);
    void showItalianReminderNotification();
  }
}

/**
 * Generates an RFC-5545 recurring daily calendar event (.ics) with an alarm.
 * Works natively on iPhone Safari / iOS Calendar & Reminders for reliable daily alerts
 * even when the PWA is closed.
 */
export function downloadDailyReminderICS(timeStr: string): void {
  const [hourStr, minStr] = timeStr.split(':');
  const hour = String(Number(hourStr) || 19).padStart(2, '0');
  const minute = String(Number(minStr) || 30).padStart(2, '0');

  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const dtStart = `${y}${m}${d}T${hour}${minute}00`;
  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Parola//Italienisch Lernen//DE',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:parola-daily-${y}${m}${d}@parola.app`,
    `DTSTAMP:${y}${m}${d}T080000Z`,
    `DTSTART:${dtStart}`,
    'DURATION:PT10M',
    'RRULE:FREQ=DAILY',
    'SUMMARY:Parola: 10 Min. Italienisch üben',
    `DESCRIPTION:Verben & Vokabeln trainieren: ${appUrl}`,
    `URL:${appUrl}`,
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Zeit für dein tägliches Italienisch!',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'parola-taegliche-erinnerung.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
