export type LevelId = 'level1' | 'level2';

export type TenseId = 'presente' | 'passato_prossimo' | 'imperfetto';

export type PronounKey = 'io' | 'tu' | 'lui_lei' | 'noi' | 'voi' | 'loro';

export interface PronounMeta {
  key: PronounKey;
  it: string;
  de: string;
}

export const PRONOUNS: PronounMeta[] = [
  { key: 'io', it: 'io', de: 'ich' },
  { key: 'tu', it: 'tu', de: 'du' },
  { key: 'lui_lei', it: 'lui / lei', de: 'er / sie / Sie' },
  { key: 'noi', it: 'noi', de: 'wir' },
  { key: 'voi', it: 'voi', de: 'ihr' },
  { key: 'loro', it: 'loro', de: 'sie (Pl.)' },
];

export interface TenseConjugation {
  forms: Record<PronounKey, string>;
  germanForms: Record<PronounKey, string>;
  exampleIt: string;
  exampleDe: string;
}

export interface VerbEntry {
  id: string;
  infinitive: string;
  germanInfinitive: string;
  group: 'Hilfsverb' | 'Unregelmäßig' | '-are (regelmäßig)' | '-ere (regelmäßig)' | '-ire (regelmäßig)';
  auxiliary: 'essere' | 'avere';
  participle: string;
  difficulty: 'basis' | 'aufbau';
  germanTip: string;
  presente: TenseConjugation;
  passato_prossimo: TenseConjugation;
  imperfetto: TenseConjugation;
}

export interface VocabCard {
  id: string;
  deckId: string;
  italian: string;
  article: string;
  plural: string;
  gender: 'm' | 'f' | 'adj' | 'adv' | 'phrase';
  german: string;
  pronunciationHint?: string;
  exampleIt: string;
  exampleDe: string;
  level: LevelId;
  symbol: string;
}

export interface VocabDeck {
  id: string;
  titleDe: string;
  titleIt: string;
  subtitleDe: string;
  imageUrl: string;
  levelFocus: LevelId | 'mixed';
}

export interface CardMastery {
  box: number; // 0 = neu, 1..5 = Leitner-Stufen
  correct: number;
  wrong: number;
  lastReviewedAt: number;
  nextReviewAt: number;
}

export interface DayActivity {
  date: string; // YYYY-MM-DD
  reviews: number;
  correct: number;
  minutes: number;
}

export interface UserProgress {
  learnerName: string;
  activeLevel: LevelId;
  dailyGoal: number;
  reminderEnabled: boolean;
  reminderTime: string; // HH:MM
  streakDays: number;
  lastActiveDate: string;
  cardMastery: Record<string, CardMastery>;
  verbMastery: Record<string, CardMastery>; // key: `${verbId}:${tense}`
  history: Record<string, DayActivity>;
}
