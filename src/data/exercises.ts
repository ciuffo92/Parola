import { VERBS } from '../data/verbs';
import { VOCAB_CARDS } from '../data/vocabulary';
import { LevelId, PRONOUNS, PronounKey, TenseId } from '../types/learning';

export interface ConjugationQuestion {
  type: 'conjugation';
  id: string;
  verbId: string;
  infinitive: string;
  germanInfinitive: string;
  tense: TenseId;
  tenseLabelDe: string;
  pronounKey: PronounKey;
  pronounIt: string;
  pronounDe: string;
  germanPrompt: string;
  correctAnswer: string;
  acceptedAnswers: string[];
  options: string[];
  tip: string;
}

export interface SentenceQuestion {
  type: 'sentence';
  id: string;
  level: LevelId;
  germanSentence: string;
  italianSentence: string;
  tokens: string[];
  shuffledTokens: string[];
  grammarHint: string;
}

export interface MatchingPair {
  id: string;
  italian: string;
  german: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeAnswer(val: string): string {
  return val.trim().toLowerCase().replace(/\s+/g, ' ');
}

function expandAccepted(rawForm: string): string[] {
  // Handle "sono stato/a" -> ["sono stato/a", "sono stato", "sono stata"]
  // Handle "siamo stati/e" -> ["siamo stati/e", "siamo stati", "siamo state"]
  const norm = normalizeAnswer(rawForm);
  if (norm.includes('stato/a') || norm.includes('/a')) {
    const base = norm.replace(/\/a\b/g, '');
    const fem = norm.replace(/o\/a\b/g, 'a');
    return Array.from(new Set([norm, base, fem]));
  }
  if (norm.includes('/e')) {
    const base = norm.replace(/\/e\b/g, '');
    const fem = norm.replace(/i\/e\b/g, 'e');
    return Array.from(new Set([norm, base, fem]));
  }
  return [norm];
}

export function generateConjugationSession(
  level: LevelId,
  count = 8,
  focusVerbId?: string
): ConjugationQuestion[] {
  const availableVerbs = focusVerbId
    ? VERBS.filter((v) => v.id === focusVerbId)
    : level === 'level1'
      ? VERBS.filter((v) => v.difficulty === 'basis')
      : VERBS;

  const tenses: TenseId[] =
    level === 'level1' ? ['presente'] : ['passato_prossimo', 'imperfetto'];

  const pool: ConjugationQuestion[] = [];

  for (const verb of availableVerbs) {
    for (const tense of tenses) {
      const tenseData = verb[tense];
      const tenseLabelDe =
        tense === 'presente'
          ? 'Presente (Gegenwart)'
          : tense === 'passato_prossimo'
            ? 'Passato prossimo'
            : 'Imperfetto';

      for (const pronoun of PRONOUNS) {
        const correct = tenseData.forms[pronoun.key];
        const otherForms = PRONOUNS.filter((p) => p.key !== pronoun.key).map(
          (p) => tenseData.forms[p.key]
        );
        // Also add same-pronoun form from another tense or another common verb as smart distractor
        const crossTenseForm =
          tense === 'presente'
            ? verb.imperfetto.forms[pronoun.key]
            : verb.presente.forms[pronoun.key];

        const distractors = Array.from(
          new Set([...otherForms, crossTenseForm].filter((f) => f !== correct))
        );
        const selectedDistractors = shuffle(distractors).slice(0, 3);
        const options = shuffle([correct, ...selectedDistractors]);

        pool.push({
          type: 'conjugation',
          id: `${verb.id}_${tense}_${pronoun.key}`,
          verbId: verb.id,
          infinitive: verb.infinitive,
          germanInfinitive: verb.germanInfinitive,
          tense,
          tenseLabelDe,
          pronounKey: pronoun.key,
          pronounIt: pronoun.it,
          pronounDe: pronoun.de,
          germanPrompt: tenseData.germanForms[pronoun.key],
          correctAnswer: correct,
          acceptedAnswers: expandAccepted(correct),
          options,
          tip: verb.germanTip,
        });
      }
    }
  }

  // Prioritize iconic essential forms first when not focusing on one verb
  const shuffled = shuffle(pool);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

const CURATED_SENTENCES: Omit<SentenceQuestion, 'type' | 'shuffledTokens'>[] = [
  // Level 1 (Presente)
  {
    id: 's_1',
    level: 'level1',
    germanSentence: 'Ich bin müde, aber ich bin glücklich.',
    italianSentence: 'Io sono stanca ma sono felice',
    tokens: ['Io', 'sono', 'stanca', 'ma', 'sono', 'felice'],
    grammarHint: 'essere (io sono) + Adjektiv; „ma“ = aber.',
  },
  {
    id: 's_2',
    level: 'level1',
    germanSentence: 'Wir nehmen einen Cappuccino und ein Hörnchen.',
    italianSentence: 'Noi prendiamo un cappuccino e un cornetto',
    tokens: ['Noi', 'prendiamo', 'un', 'cappuccino', 'e', 'un', 'cornetto'],
    grammarHint: 'prendere in der 1. Person Plural: noi prendiamo.',
  },
  {
    id: 's_3',
    level: 'level1',
    germanSentence: 'Du sprichst gut Italienisch!',
    italianSentence: 'Tu parli bene italiano',
    tokens: ['Tu', 'parli', 'bene', 'italiano'],
    grammarHint: 'parlare (tu parli) – regelmäßige -are-Endung auf -i.',
  },
  {
    id: 's_4',
    level: 'level1',
    germanSentence: 'Sie (Pl.) gehen zusammen auf den Markt.',
    italianSentence: 'Loro vanno al mercato insieme',
    tokens: ['Loro', 'vanno', 'al', 'mercato', 'insieme'],
    grammarHint: 'andare (loro vanno) + al (a + il) mercato.',
  },
  {
    id: 's_5',
    level: 'level1',
    germanSentence: 'Ich verstehe dieses Wort nicht.',
    italianSentence: 'Non capisco questa parola',
    tokens: ['Non', 'capisco', 'questa', 'parola'],
    grammarHint: '„non“ steht immer direkt vor dem konjugierten Verb!',
  },
  {
    id: 's_6',
    level: 'level1',
    germanSentence: 'Habt ihr heute viel Zeit?',
    italianSentence: 'Avete molto tempo oggi',
    tokens: ['Avete', 'molto', 'tempo', 'oggi'],
    grammarHint: 'avere (voi avete) – ohne Pronomen klingt es ganz natürlich.',
  },
  // Level 2 (Passato prossimo & Imperfetto)
  {
    id: 's_7',
    level: 'level2',
    germanSentence: 'Gestern bin ich ans Meer gefahren.',
    italianSentence: 'Ieri sono andata al mare',
    tokens: ['Ieri', 'sono', 'andata', 'al', 'mare'],
    grammarHint: 'Bewegungsverb andare → Hilfsverb essere (sono andata/o).',
  },
  {
    id: 's_8',
    level: 'level2',
    germanSentence: 'Wir haben eine sehr gute Pizza gegessen.',
    italianSentence: 'Abbiamo mangiato una pizza molto buona',
    tokens: ['Abbiamo', 'mangiato', 'una', 'pizza', 'molto', 'buona'],
    grammarHint: 'mangiare bildet das Passato prossimo mit avere: abbiamo mangiato.',
  },
  {
    id: 's_9',
    level: 'level2',
    germanSentence: 'Was hast du gestern Abend gemacht?',
    italianSentence: 'Cosa hai fatto ieri sera',
    tokens: ['Cosa', 'hai', 'fatto', 'ieri', 'sera'],
    grammarHint: 'fare hat das unregelmäßige Partizip „fatto“.',
  },
  {
    id: 's_10',
    level: 'level2',
    germanSentence: 'Als ich klein war, trank ich immer Milch.',
    italianSentence: 'Quando ero piccola bevevo sempre latte',
    tokens: ['Quando', 'ero', 'piccola', 'bevevo', 'sempre', 'latte'],
    grammarHint: 'Gewohnheiten & Zustände in der Kindheit → Imperfetto (ero, bevevo).',
  },
  {
    id: 's_11',
    level: 'level2',
    germanSentence: 'Habt ihr schon die Tickets gekauft?',
    italianSentence: 'Avete già comprato i biglietti',
    tokens: ['Avete', 'già', 'comprato', 'i', 'biglietti'],
    grammarHint: '„già“ (schon) steht meist zwischen Hilfsverb und Partizip.',
  },
  {
    id: 's_12',
    level: 'level2',
    germanSentence: 'Sie sind zum Abendessen nach Hause gekommen.',
    italianSentence: 'Sono venuti a casa per cena',
    tokens: ['Sono', 'venuti', 'a', 'casa', 'per', 'cena'],
    grammarHint: 'venire nutzt essere und Plural-Endung -i: sono venuti.',
  },
];

export function generateSentenceSession(level: LevelId): SentenceQuestion[] {
  const filtered = CURATED_SENTENCES.filter((s) =>
    level === 'level1' ? s.level === 'level1' : true
  );
  return shuffle(filtered).map((item) => ({
    ...item,
    type: 'sentence' as const,
    shuffledTokens: shuffle(item.tokens),
  }));
}

export function generateMatchingPairs(level: LevelId, pairCount = 5): MatchingPair[] {
  const candidates = VOCAB_CARDS.filter((c) =>
    level === 'level1' ? c.level === 'level1' : true
  );
  return shuffle(candidates)
    .slice(0, pairCount)
    .map((c) => ({
      id: c.id,
      italian: c.article ? `${c.article}${c.article.endsWith('’') ? '' : ' '}${c.italian}` : c.italian,
      german: c.german,
    }));
}
