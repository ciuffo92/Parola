import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  GraduationCap,
  Layers,
  Volume2,
} from 'lucide-react';
import { VERBS } from '../data/verbs';
import { VOCAB_CARDS } from '../data/vocabulary';
import { LevelId, UserProgress } from '../types/learning';
import { speakItalian } from '../utils/speech';
import { getOffsetDateKey, getTodayKey } from '../utils/storage';

interface HomeDashboardProps {
  progress: UserProgress;
  onSelectLevel: (level: LevelId) => void;
  onNavigate: (tab: 'home' | 'verbs' | 'vocab' | 'practice' | 'settings') => void;
  onStartVerbPractice: (verbId?: string) => void;
}

const WEEKDAYS_DE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  progress,
  onSelectLevel,
  onNavigate,
  onStartVerbPractice,
}) => {
  const [heroImgError, setHeroImgError] = useState(false);

  const todayKey = getTodayKey();
  const todayStats = progress.history[todayKey] ?? {
    date: todayKey,
    reviews: 0,
    correct: 0,
    minutes: 0,
  };

  const goalPct = Math.min(100, Math.round((todayStats.reviews / Math.max(1, progress.dailyGoal)) * 100));

  const masteredVocabCount = useMemo(
    () => Object.values(progress.cardMastery).filter((c) => c.box >= 3).length,
    [progress.cardMastery]
  );

  const dueVocabCount = useMemo(() => {
    const now = Date.now();
    return VOCAB_CARDS.filter((card) => {
      const m = progress.cardMastery[card.id];
      return !m || m.nextReviewAt <= now;
    }).length;
  }, [progress.cardMastery]);

  const last7Days = useMemo(() => {
    return Array.from({ length: 7 }, (_, idx) => {
      const offset = 6 - idx;
      const dateKey = getOffsetDateKey(offset);
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const activity = progress.history[dateKey];
      return {
        dateKey,
        weekday: WEEKDAYS_DE[d.getDay()],
        dayNum: d.getDate(),
        reviews: activity?.reviews ?? 0,
        isToday: offset === 0,
      };
    });
  }, [progress.history]);

  // Deterministic "Wort des Tages" based on calendar day
  const wordOfDay = useMemo(() => {
    const daySeed = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
    return VOCAB_CARDS[daySeed % VOCAB_CARDS.length];
  }, []);

  const hour = new Date().getHours();
  const greetingIt = hour < 12 ? 'Buongiorno' : hour < 18 ? 'Buon pomeriggio' : 'Buonasera';
  const greetingName = progress.learnerName.trim() ? `, ${progress.learnerName.trim()}` : '';

  return (
    <div className="space-y-6">
      {/* Greeting + Level Switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Dein tägliches Italienisch · Deutsch → Italiano
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
            {greetingIt}
            {greetingName}!
          </h1>
        </div>

        {/* Interactive Segmented Level Selector */}
        <div
          className="inline-flex w-full sm:w-auto items-center rounded-xl bg-slate-200/75 p-1"
          role="group"
          aria-label="Lernstufe wählen"
        >
          <button
            type="button"
            onClick={() => onSelectLevel('level1')}
            className={`flex-1 sm:flex-initial min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              progress.activeLevel === 'level1'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Stufe 1 · Presente
          </button>
          <button
            type="button"
            onClick={() => onSelectLevel('level2')}
            className={`flex-1 sm:flex-initial min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              progress.activeLevel === 'level2'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Stufe 2 · Passato
          </button>
        </div>
      </div>

      {/* Main Hero & Daily Goal Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        {/* Dominant Visual Anchor Hero Card */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 lg:col-span-7 flex flex-col justify-end min-h-[250px] sm:min-h-[290px]">
          {!heroImgError ? (
            <img
              src="./src/assets/images/vocab_natura_tempo_1796914791044.jpg"
              alt="Italienische Küstenlandschaft im Tageslicht"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-slate-900 to-emerald-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/15" />

          <div className="relative z-10 p-5 sm:p-7 text-white">
            <p className="text-xs font-medium text-blue-200">
              {progress.activeLevel === 'level1'
                ? 'Stufe 1 · Gegenwart (Presente) & Grundwortschatz'
                : 'Stufe 2 · Vergangenheit (Passato prossimo & Imperfetto)'}
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-balance">
              {progress.activeLevel === 'level1'
                ? 'Sicher konjugieren im Präsens'
                : 'Geschichten erzählen im Passato'}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-200 leading-relaxed">
              {progress.activeLevel === 'level1'
                ? 'Trainiere „io sono, tu sei, lui è“, wichtige Alltagsverben und bebilderte Vokabeln mit Artikel.'
                : 'Beherrsche „essere vs. avere“, unregelmäßige Partizipien (fatto, detto, visto) und das Imperfetto.'}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onStartVerbPractice()}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500 active:scale-[0.99]"
              >
                <span>Heutige Übung starten</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('verbs')}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-white/15 backdrop-blur-md px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/25"
              >
                <span>Verbtabellen ansehen</span>
              </button>
            </div>
          </div>
        </div>

        {/* Daily Progress & Streak Panel */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Tagesziel & Serie</h3>
              <span className="font-mono-tabular text-xs font-medium text-slate-500">
                {todayStats.reviews} / {progress.dailyGoal} Aufgaben
              </span>
            </div>

            {/* Clean Progress Bar */}
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  goalPct >= 100 ? 'bg-emerald-600' : 'bg-blue-700'
                }`}
                style={{ width: `${goalPct}%` }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between text-xs text-slate-600">
              {goalPct >= 100 ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Tagesziel erreicht! Bravissima!
                </span>
              ) : (
                <span>
                  Noch {Math.max(0, progress.dailyGoal - todayStats.reviews)} Aufgaben bis zum Tagesziel
                </span>
              )}
              <span className="font-mono-tabular font-semibold text-slate-800">{goalPct}%</span>
            </div>

            {/* 2-Column Stat Figures */}
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Flame className="h-3.5 w-3.5 text-amber-600" />
                  <span>Lernserie</span>
                </div>
                <p className="mt-1 font-mono-tabular text-2xl font-semibold text-slate-900">
                  {progress.streakDays} {progress.streakDays === 1 ? 'Tag' : 'Tage'}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Layers className="h-3.5 w-3.5 text-blue-700" />
                  <span>Sicher gelernt</span>
                </div>
                <p className="mt-1 font-mono-tabular text-2xl font-semibold text-slate-900">
                  {masteredVocabCount}{' '}
                  <span className="text-sm font-normal text-slate-500">/ {VOCAB_CARDS.length}</span>
                </p>
              </div>
            </div>
          </div>

          {/* 7-Day Activity Strip */}
          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="mb-2.5 text-xs font-medium text-slate-500">Letzte 7 Tage</p>
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {last7Days.map((d) => {
                const active = d.reviews > 0;
                return (
                  <div
                    key={d.dateKey}
                    className={`flex flex-col items-center justify-center rounded-xl py-2 transition-colors ${
                      active
                        ? 'bg-blue-700 text-white'
                        : d.isToday
                          ? 'border border-blue-300 bg-blue-50/60 text-slate-900'
                          : 'bg-slate-50 text-slate-500'
                    }`}
                  >
                    <span className="text-[11px] font-medium">{d.weekday}</span>
                    <span className="mt-0.5 font-mono-tabular text-xs font-semibold">{d.dayNum}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Three Learning Modules Strip */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('verbs')}
          className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/20 min-h-[132px]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="font-mono-tabular text-xs font-medium text-slate-500">
              {VERBS.length} Verben
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-base font-semibold text-slate-900 group-hover:text-blue-700">
              Verben & Konjugation
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              io sono, tu sei, lui è · Presente, Passato prossimo & Imperfetto.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('vocab')}
          className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/20 min-h-[132px]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <BookOpen className="h-5 w-5" />
            </span>
            <span className="font-mono-tabular text-xs font-medium text-slate-500">
              {dueVocabCount} fällig
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-base font-semibold text-slate-900 group-hover:text-blue-700">
              Bebilderte Vokabeln
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              6 Themenwelten mit Artikel, Plural und Karteikarten-System.
            </p>
          </div>
        </button>

        {/* Word of the Day Mini Card (Interactive Audio) */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 min-h-[132px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Wort des Tages</span>
            <button
              type="button"
              onClick={() =>
                speakItalian(
                  wordOfDay.article
                    ? `${wordOfDay.article}${wordOfDay.article.endsWith('’') ? '' : ' '}${wordOfDay.italian}`
                    : wordOfDay.italian
                )
              }
              aria-label="Wort des Tages vorlesen"
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <Volume2 className="h-4 w-4 text-blue-700" />
            </button>
          </div>
          <div className="mt-2">
            <p className="font-display text-xl font-semibold text-slate-900">
              {wordOfDay.article ? (
                <>
                  <span className="text-blue-700">{wordOfDay.article}</span>
                  {wordOfDay.article.endsWith('’') ? '' : ' '}
                </>
              ) : null}
              {wordOfDay.italian}
            </p>
            <p className="mt-0.5 text-sm font-medium text-slate-700">{wordOfDay.german}</p>
          </div>
          <p className="mt-2 text-xs text-slate-500 truncate">{wordOfDay.exampleIt}</p>
        </div>
      </div>
    </div>
  );
};
