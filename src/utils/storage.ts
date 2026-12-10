import { CardMastery, LevelId, UserProgress } from '../types/learning';

const STORAGE_KEY = 'parola_progress_v1';

export function getTodayKey(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetDateKey(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const DEFAULT_PROGRESS: UserProgress = {
  learnerName: '',
  activeLevel: 'level1',
  dailyGoal: 15,
  reminderEnabled: false,
  reminderTime: '19:30',
  streakDays: 0,
  lastActiveDate: '',
  cardMastery: {},
  verbMastery: {},
  history: {},
};

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      cardMastery: parsed.cardMastery ?? {},
      verbMastery: parsed.verbMastery ?? {},
      history: parsed.history ?? {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

// Leitner box intervals in hours
const BOX_INTERVAL_HOURS = [0, 8, 24, 72, 168, 360];

export function updateMasteryItem(
  current: CardMastery | undefined,
  rating: 'again' | 'hard' | 'good' | 'easy'
): CardMastery {
  const now = Date.now();
  const prevBox = current?.box ?? 0;
  let nextBox = prevBox;

  if (rating === 'again') nextBox = 1;
  else if (rating === 'hard') nextBox = Math.max(1, prevBox);
  else if (rating === 'good') nextBox = Math.min(5, prevBox + 1);
  else if (rating === 'easy') nextBox = Math.min(5, prevBox + 2);

  const hours = BOX_INTERVAL_HOURS[nextBox] ?? 24;
  const isCorrect = rating !== 'again';

  return {
    box: nextBox,
    correct: (current?.correct ?? 0) + (isCorrect ? 1 : 0),
    wrong: (current?.wrong ?? 0) + (isCorrect ? 0 : 1),
    lastReviewedAt: now,
    nextReviewAt: now + hours * 60 * 60 * 1000,
  };
}

export function recordReviewActivity(
  progress: UserProgress,
  isCorrect: boolean,
  minutesDelta = 0.5
): UserProgress {
  const today = getTodayKey();
  const yesterday = getOffsetDateKey(1);

  const prevDay = progress.history[today] ?? {
    date: today,
    reviews: 0,
    correct: 0,
    minutes: 0,
  };

  let streakDays = progress.streakDays;
  if (progress.lastActiveDate !== today) {
    if (progress.lastActiveDate === yesterday) {
      streakDays = Math.max(1, progress.streakDays + 1);
    } else {
      streakDays = 1;
    }
  }

  return {
    ...progress,
    streakDays,
    lastActiveDate: today,
    history: {
      ...progress.history,
      [today]: {
        date: today,
        reviews: prevDay.reviews + 1,
        correct: prevDay.correct + (isCorrect ? 1 : 0),
        minutes: Number((prevDay.minutes + minutesDelta).toFixed(1)),
      },
    },
  };
}

export function setLevelInProgress(progress: UserProgress, level: LevelId): UserProgress {
  return { ...progress, activeLevel: level };
}
