import React, { useState } from 'react';
import {
  Bell,
  BellRing,
  CalendarPlus,
  CheckCircle2,
  PlusSquare,
  Share,
  Trash2,
} from 'lucide-react';
import { UserProgress } from '../types/learning';
import {
  NotificationStatus,
  downloadDailyReminderICS,
  getNotificationPermission,
  requestNotificationPermission,
  showItalianReminderNotification,
} from '../utils/notifications';
import { PWAInstallButton } from './PWAInstallSheet';

interface SettingsRemindersViewProps {
  progress: UserProgress;
  onUpdateSettings: (patch: Partial<UserProgress>) => void;
  onResetProgress: () => void;
}

export const SettingsRemindersView: React.FC<SettingsRemindersViewProps> = ({
  progress,
  onUpdateSettings,
  onResetProgress,
}) => {
  const [permStatus, setPermStatus] = useState<NotificationStatus>(() => getNotificationPermission());
  const [testSentMessage, setTestSentMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleEnableNotifications = async () => {
    const status = await requestNotificationPermission();
    setPermStatus(status);
    if (status === 'granted') {
      onUpdateSettings({ reminderEnabled: true });
      await showItalianReminderNotification(
        'Parola Erinnerungen aktiv!',
        `Wir erinnern dich täglich um ${progress.reminderTime} Uhr an dein Italienisch.`
      );
      setTestSentMessage('Mitteilung gesendet! Tägliche Erinnerung ist aktiviert.');
    } else {
      setTestSentMessage(
        'Mitteilungen wurden nicht erlaubt. Auf dem iPhone zuerst „Zum Home-Bildschirm“ hinzufügen oder in iOS Einstellungen aktivieren.'
      );
    }
  };

  const handleSendTest = async () => {
    const ok = await showItalianReminderNotification();
    setTestSentMessage(
      ok
        ? 'Test-Mitteilung wurde gesendet!'
        : 'Bitte zuerst Mitteilungs-Erlaubnis aktivieren oder den iPhone-Kalender-Export nutzen.'
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-slate-500">
          Einstellungen · Tägliche Benachrichtigungen & iPhone-Einrichtung
        </p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
          Erinnerungen & Profil
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Daily Notifications Panel */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7 space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <BellRing className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Tägliche Lern-Erinnerung
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  Wähle deine Uhrzeit für eine tägliche Erinnerung auf deinem iPhone.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={progress.reminderEnabled}
              onClick={() =>
                onUpdateSettings({ reminderEnabled: !progress.reminderEnabled })
              }
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                progress.reminderEnabled ? 'bg-blue-700' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                  progress.reminderEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Time Picker + Quick Presets */}
          <div className="space-y-3">
            <label htmlFor="reminder-time" className="block text-xs font-semibold text-slate-700">
              Uhrzeit festlegen
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                id="reminder-time"
                type="time"
                value={progress.reminderTime}
                onChange={(e) => onUpdateSettings({ reminderTime: e.target.value })}
                className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono-tabular text-sm font-semibold text-slate-900 focus:border-blue-700 focus:outline-none"
              />
              {['08:30', '13:00', '19:30', '21:00'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onUpdateSettings({ reminderTime: preset })}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 font-mono-tabular text-xs font-medium transition-colors ${
                    progress.reminderTime === preset
                      ? 'border-blue-600 bg-blue-50 text-blue-800'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Two Reliable iPhone Notification Channels */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-700">
              1. Zuverlässig auf jedem iPhone (auch wenn Safari zu ist):
            </p>
            <button
              type="button"
              onClick={() => downloadDailyReminderICS(progress.reminderTime)}
              className="inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
            >
              <CalendarPlus className="h-4 w-4" />
              <span>Tägliche Erinnerung in iPhone Kalender speichern ({progress.reminderTime} Uhr)</span>
            </button>
            <p className="text-xs text-slate-500 leading-relaxed">
              Lädt eine tägliche Kalenderserie (.ics) mit Alarm herunter. Einmal antippen → „Alle hinzufügen“, und dein iPhone erinnert dich jeden Tag automatisch mit Direktlink zur App.
            </p>
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-700">
              2. Browser- / Home-Bildschirm-Mitteilungen (iOS 16.4+):
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleEnableNotifications}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Bell className="h-4 w-4 text-blue-700" />
                <span>
                  {permStatus === 'granted' ? 'Mitteilungen erlaubt' : 'Mitteilungen aktivieren'}
                </span>
              </button>
              {permStatus === 'granted' && (
                <button
                  type="button"
                  onClick={handleSendTest}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <span>Test-Mitteilung senden</span>
                </button>
              )}
            </div>
            {testSentMessage && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{testSentMessage}</span>
              </p>
            )}
          </div>
        </div>

        {/* Profile, Daily Goal & iPhone Install Guide */}
        <div className="space-y-5 lg:col-span-5">
          {/* Personalization & Daily Goal */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Lernprofil</h2>

            <div>
              <label htmlFor="learner-name" className="block text-xs font-medium text-slate-600">
                Dein Name (für die Begrüßung)
              </label>
              <input
                id="learner-name"
                type="text"
                value={progress.learnerName}
                onChange={(e) => onUpdateSettings({ learnerName: e.target.value })}
                placeholder="z. B. Lisa"
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <p className="text-xs font-medium text-slate-600">Tagesziel (Aufgaben pro Tag)</p>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {[10, 15, 25].map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => onUpdateSettings({ dailyGoal: goal })}
                    className={`min-h-[44px] rounded-xl border font-mono-tabular text-sm font-semibold transition-colors ${
                      progress.dailyGoal === goal
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* iPhone Install Instructions Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-semibold text-slate-900">
              Als iPhone-App speichern
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Auf dem iPhone 13 mini und iPhone 15 läuft Parola direkt über Safari im Vollbildmodus – auch offline im Flugzeug oder Zug:
            </p>
            <div className="space-y-2 text-xs text-slate-700 pt-1">
              <p className="flex items-center gap-2">
                <Share className="h-4 w-4 text-blue-700 shrink-0" />
                <span>1. In Safari unten auf „Teilen“ tippen</span>
              </p>
              <p className="flex items-center gap-2">
                <PlusSquare className="h-4 w-4 text-blue-700 shrink-0" />
                <span>2. „Zum Home-Bildschirm“ wählen</span>
              </p>
            </div>
            <div className="pt-2">
              <PWAInstallButton />
            </div>
          </div>

          {/* Reset Progress (No window.confirm!) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[44px] items-center gap-2 text-xs font-semibold text-rose-700 hover:underline"
              >
                <Trash2 className="h-4 w-4" />
                <span>Lernfortschritt zurücksetzen</span>
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-800">
                  Wirklich alle gelernten Karten und Serien löschen?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="min-h-[40px] rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Ja, löschen
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700"
                  >
                    Abbrechen
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
