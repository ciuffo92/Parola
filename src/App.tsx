import React, { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Dumbbell,
  GraduationCap,
  Home,
  WifiOff,
} from 'lucide-react';
import { ExerciseArenaView } from './components/ExerciseArenaView';
import { HomeDashboard } from './components/HomeDashboard';
import { PWAInstallButton } from './components/PWAInstallSheet';
import { SettingsRemindersView } from './components/SettingsRemindersView';
import { VerbTrainerView } from './components/VerbTrainerView';
import { VocabStudioView } from './components/VocabStudioView';
import { LevelId, UserProgress } from './types/learning';
import { checkAndTriggerDueReminder } from './utils/notifications';
import {
  loadProgress,
  recordReviewActivity,
  saveProgress,
  setLevelInProgress,
  updateMasteryItem,
} from './utils/storage';

type TabId = 'home' | 'verbs' | 'vocab' | 'practice' | 'settings';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [focusVerbId, setFocusVerbId] = useState<string | undefined>(undefined);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  // Persist progress changes
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Monitor offline/online status for PWA resilience
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Periodic check for daily reminder while app is open
  useEffect(() => {
    checkAndTriggerDueReminder(progress.reminderEnabled, progress.reminderTime);
    const timer = window.setInterval(() => {
      checkAndTriggerDueReminder(progress.reminderEnabled, progress.reminderTime);
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [progress.reminderEnabled, progress.reminderTime]);

  const handleSelectLevel = (level: LevelId) => {
    setProgress((prev) => setLevelInProgress(prev, level));
  };

  const handleStartVerbPractice = (verbId?: string) => {
    setFocusVerbId(verbId);
    setActiveTab('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRateVocabCard = (
    cardId: string,
    rating: 'again' | 'hard' | 'good' | 'easy'
  ) => {
    setProgress((prev) => {
      const updatedMastery = updateMasteryItem(prev.cardMastery[cardId], rating);
      const next = recordReviewActivity(prev, rating !== 'again', 0.4);
      return {
        ...next,
        cardMastery: {
          ...next.cardMastery,
          [cardId]: updatedMastery,
        },
      };
    });
  };

  const handleRecordAnswer = (isCorrect: boolean, verbKey?: string) => {
    setProgress((prev) => {
      const next = recordReviewActivity(prev, isCorrect, 0.5);
      if (!verbKey) return next;
      const updatedVerb = updateMasteryItem(
        prev.verbMastery[verbKey],
        isCorrect ? 'good' : 'again'
      );
      return {
        ...next,
        verbMastery: {
          ...next.verbMastery,
          [verbKey]: updatedVerb,
        },
      };
    });
  };

  const handleUpdateSettings = (patch: Partial<UserProgress>) => {
    setProgress((prev) => ({ ...prev, ...patch }));
  };

  const handleResetProgress = () => {
    window.localStorage.removeItem('parola_progress_v1');
    setProgress(loadProgress());
  };

  const handleTabChange = (tab: TabId) => {
    if (tab !== 'practice') {
      setFocusVerbId(undefined);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Übersicht', icon: Home },
    { id: 'verbs', label: 'Verben', icon: GraduationCap },
    { id: 'vocab', label: 'Vokabeln', icon: BookOpen },
    { id: 'practice', label: 'Übungen', icon: Dumbbell },
    { id: 'settings', label: 'Erinnerung', icon: Bell },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Top Navigation Bar (3-zone contract) + Compact Non-Sticky Mobile Header */}
      <header className="border-b border-slate-200/80 bg-white pt-safe">
        <div className="mx-auto flex h-14 md:h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleTabChange('home')}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Parola
          </button>

          {/* Zone 2: Desktop Single-line Nav Links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Hauptnavigation">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabChange(item.id)}
                  className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-blue-700' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-blue-700" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <PWAInstallButton compact />
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8 pb-nav-safe">
        {!isOnline && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
            <WifiOff className="h-4 w-4 shrink-0 text-amber-700" />
            <span>Offline-Modus – Alle Verben, Vokabeln und dein Lernstand bleiben verfügbar.</span>
          </div>
        )}

        {activeTab === 'home' && (
          <HomeDashboard
            progress={progress}
            onSelectLevel={handleSelectLevel}
            onNavigate={handleTabChange}
            onStartVerbPractice={handleStartVerbPractice}
          />
        )}

        {activeTab === 'verbs' && (
          <VerbTrainerView
            activeLevel={progress.activeLevel}
            onChangeLevel={handleSelectLevel}
            onPracticeVerb={(verbId) => handleStartVerbPractice(verbId)}
          />
        )}

        {activeTab === 'vocab' && (
          <VocabStudioView
            progress={progress}
            onRateCard={handleRateVocabCard}
            onChangeLevel={handleSelectLevel}
          />
        )}

        {activeTab === 'practice' && (
          <ExerciseArenaView
            activeLevel={progress.activeLevel}
            focusVerbId={focusVerbId}
            onClearFocusVerb={() => setFocusVerbId(undefined)}
            onChangeLevel={handleSelectLevel}
            onRecordAnswer={handleRecordAnswer}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsRemindersView
            progress={progress}
            onUpdateSettings={handleUpdateSettings}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Thumb-Zone Tab Bar (iPhone 13 mini & iPhone 15 optimized) */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe md:hidden"
        aria-label="Mobile Navigation"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabChange(item.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-blue-700' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-semibold tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
