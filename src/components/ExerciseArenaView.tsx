import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Keyboard,
  MousePointerClick,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import {
  ConjugationQuestion,
  MatchingPair,
  SentenceQuestion,
  generateConjugationSession,
  generateMatchingPairs,
  generateSentenceSession,
} from '../data/exercises';
import { VERBS } from '../data/verbs';
import { LevelId } from '../types/learning';
import { speakItalian } from '../utils/speech';

interface ExerciseArenaViewProps {
  activeLevel: LevelId;
  focusVerbId?: string;
  onClearFocusVerb: () => void;
  onChangeLevel: (level: LevelId) => void;
  onRecordAnswer: (isCorrect: boolean, verbKey?: string) => void;
}

type ExerciseMode = 'conjugation' | 'sentence' | 'matching';

const ITALIAN_ACCENTS = ['à', 'è', 'é', 'ì', 'ò', 'ù'];

export const ExerciseArenaView: React.FC<ExerciseArenaViewProps> = ({
  activeLevel,
  focusVerbId,
  onClearFocusVerb,
  onChangeLevel,
  onRecordAnswer,
}) => {
  const [mode, setMode] = useState<ExerciseMode>('conjugation');

  // Conjugation Quiz State
  const [inputMode, setInputMode] = useState<'choice' | 'type'>('choice');
  const [conjQuestions, setConjQuestions] = useState<ConjugationQuestion[]>(() =>
    generateConjugationSession(activeLevel, 8, focusVerbId)
  );
  const [conjIndex, setConjIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [conjFeedback, setConjFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [conjScore, setConjScore] = useState(0);
  const [conjFinished, setConjFinished] = useState(false);

  // Sentence Builder State
  const [sentenceQuestions, setSentenceQuestions] = useState<SentenceQuestion[]>(() =>
    generateSentenceSession(activeLevel)
  );
  const [sentIndex, setSentIndex] = useState(0);
  const [pickedTokenIndices, setPickedTokenIndices] = useState<number[]>([]);
  const [sentFeedback, setSentFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [sentScore, setSentScore] = useState(0);
  const [sentFinished, setSentFinished] = useState(false);

  // Matching Pairs State
  const [pairs, setPairs] = useState<MatchingPair[]>(() => generateMatchingPairs(activeLevel, 5));
  const [shuffledGerman, setShuffledGerman] = useState<MatchingPair[]>([]);
  const [selectedItId, setSelectedItId] = useState<string | null>(null);
  const [selectedDeId, setSelectedDeId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchError, setMatchError] = useState(false);
  const [matchMistakes, setMatchMistakes] = useState(0);

  const resetMatchingBoard = (lvl: LevelId) => {
    const nextPairs = generateMatchingPairs(lvl, 5);
    setPairs(nextPairs);
    setShuffledGerman([...nextPairs].sort(() => Math.random() - 0.5));
    setSelectedItId(null);
    setSelectedDeId(null);
    setMatchedIds([]);
    setMatchError(false);
    setMatchMistakes(0);
  };

  useEffect(() => {
    setShuffledGerman([...pairs].sort(() => Math.random() - 0.5));
  }, [pairs]);

  const restartConjugation = (lvl: LevelId, verbId?: string) => {
    setConjQuestions(generateConjugationSession(lvl, 8, verbId));
    setConjIndex(0);
    setSelectedChoice(null);
    setTypedAnswer('');
    setConjFeedback(null);
    setConjScore(0);
    setConjFinished(false);
  };

  const restartSentences = (lvl: LevelId) => {
    setSentenceQuestions(generateSentenceSession(lvl));
    setSentIndex(0);
    setPickedTokenIndices([]);
    setSentFeedback(null);
    setSentScore(0);
    setSentFinished(false);
  };

  // Sync if user jumped from VerbTrainerView with a focusVerbId
  useEffect(() => {
    if (focusVerbId) {
      setMode('conjugation');
      restartConjugation(activeLevel, focusVerbId);
    }
  }, [focusVerbId, activeLevel]);

  const handleLevelSwitch = (lvl: LevelId) => {
    onChangeLevel(lvl);
    onClearFocusVerb();
    restartConjugation(lvl);
    restartSentences(lvl);
    resetMatchingBoard(lvl);
  };

  const currentConj = conjQuestions[conjIndex];
  const currentSent = sentenceQuestions[sentIndex];

  const focusVerbName = useMemo(() => {
    if (!focusVerbId) return null;
    return VERBS.find((v) => v.id === focusVerbId)?.infinitive ?? null;
  }, [focusVerbId]);

  // Conjugation Handlers
  const submitChoiceAnswer = (choice: string) => {
    if (conjFeedback || !currentConj) return;
    setSelectedChoice(choice);
    const isCorrect = choice === currentConj.correctAnswer;
    setConjFeedback(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) setConjScore((s) => s + 1);
    onRecordAnswer(isCorrect, `${currentConj.verbId}:${currentConj.tense}`);
    speakItalian(`${currentConj.pronounKey === 'lui_lei' ? 'lui' : currentConj.pronounIt} ${currentConj.correctAnswer}`);
  };

  const submitTypedAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (conjFeedback || !currentConj || !typedAnswer.trim()) return;
    const normalized = typedAnswer.trim().toLowerCase().replace(/\s+/g, ' ');
    const isCorrect = currentConj.acceptedAnswers.includes(normalized);
    setConjFeedback(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) setConjScore((s) => s + 1);
    onRecordAnswer(isCorrect, `${currentConj.verbId}:${currentConj.tense}`);
    speakItalian(`${currentConj.pronounKey === 'lui_lei' ? 'lui' : currentConj.pronounIt} ${currentConj.correctAnswer}`);
  };

  const nextConjQuestion = () => {
    setSelectedChoice(null);
    setTypedAnswer('');
    setConjFeedback(null);
    if (conjIndex + 1 >= conjQuestions.length) {
      setConjFinished(true);
    } else {
      setConjIndex((i) => i + 1);
    }
  };

  // Sentence Builder Handlers
  const toggleToken = (idx: number) => {
    if (sentFeedback) return;
    setPickedTokenIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const builtSentence = currentSent
    ? pickedTokenIndices.map((idx) => currentSent.shuffledTokens[idx]).join(' ')
    : '';

  const checkSentence = () => {
    if (!currentSent || sentFeedback) return;
    const isCorrect = builtSentence.trim() === currentSent.italianSentence.trim();
    setSentFeedback(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) setSentScore((s) => s + 1);
    onRecordAnswer(isCorrect);
    speakItalian(currentSent.italianSentence);
  };

  const nextSentence = () => {
    setPickedTokenIndices([]);
    setSentFeedback(null);
    if (sentIndex + 1 >= sentenceQuestions.length) {
      setSentFinished(true);
    } else {
      setSentIndex((i) => i + 1);
    }
  };

  // Matching Pair Selection Logic
  const handleSelectPair = (side: 'it' | 'de', id: string) => {
    if (matchedIds.includes(id) || matchError) return;
    const nextIt = side === 'it' ? id : selectedItId;
    const nextDe = side === 'de' ? id : selectedDeId;

    if (side === 'it') {
      setSelectedItId(id);
      const found = pairs.find((p) => p.id === id);
      if (found) speakItalian(found.italian);
    } else {
      setSelectedDeId(id);
    }

    if (nextIt && nextDe) {
      if (nextIt === nextDe) {
        setMatchedIds((prev) => [...prev, nextIt]);
        setSelectedItId(null);
        setSelectedDeId(null);
        onRecordAnswer(true);
      } else {
        setMatchError(true);
        setMatchMistakes((m) => m + 1);
        onRecordAnswer(false);
        setTimeout(() => {
          setSelectedItId(null);
          setSelectedDeId(null);
          setMatchError(false);
        }, 550);
      }
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Level Switch */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Interaktive Übungen · Direktes Feedback & Aussprache
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Training & Quiz
          </h1>
        </div>

        <div className="inline-flex w-full sm:w-auto items-center rounded-xl bg-slate-200/75 p-1">
          <button
            type="button"
            onClick={() => handleLevelSwitch('level1')}
            className={`flex-1 sm:flex-initial min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              activeLevel === 'level1'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Stufe 1 · Presente
          </button>
          <button
            type="button"
            onClick={() => handleLevelSwitch('level2')}
            className={`flex-1 sm:flex-initial min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              activeLevel === 'level2'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Stufe 2 · Passato
          </button>
        </div>
      </div>

      {/* Exercise Type Tabs */}
      <div className="inline-flex w-full sm:w-auto items-center rounded-xl border border-slate-200 bg-white p-1">
        {(
          [
            { id: 'conjugation', label: 'Konjugation' },
            { id: 'sentence', label: 'Satzbau' },
            { id: 'matching', label: 'Vokabel-Paare' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMode(tab.id)}
            className={`flex-1 sm:flex-initial min-h-[42px] rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              mode === tab.id
                ? 'bg-blue-700 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* MODE 1: CONJUGATION TRAINER */}
      {mode === 'conjugation' && (
        <div className="mx-auto max-w-2xl space-y-4">
          {focusVerbName && (
            <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs">
              <span className="font-medium text-blue-900">
                Fokus-Training für das Verb: <strong>{focusVerbName}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  onClearFocusVerb();
                  restartConjugation(activeLevel);
                }}
                className="font-semibold text-blue-700 hover:underline"
              >
                Alle Verben mischen
              </button>
            </div>
          )}

          {conjFinished ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-semibold text-slate-900">
                Runde geschafft!
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Ergebnis:{' '}
                <span className="font-mono-tabular font-semibold text-slate-900">
                  {conjScore} / {conjQuestions.length}
                </span>{' '}
                richtig beantwortet.
              </p>
              <button
                type="button"
                onClick={() => restartConjugation(activeLevel, focusVerbId)}
                className="mt-6 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Neue Runde starten</span>
              </button>
            </div>
          ) : currentConj ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              {/* Top Meta + Choice vs Type Switch */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <span className="text-xs font-medium text-slate-500">
                  Aufgabe{' '}
                  <span className="font-mono-tabular font-semibold text-slate-900">
                    {conjIndex + 1}/{conjQuestions.length}
                  </span>{' '}
                  · {currentConj.tenseLabelDe}
                </span>

                <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
                  <button
                    type="button"
                    onClick={() => setInputMode('choice')}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      inputMode === 'choice' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    <MousePointerClick className="h-3.5 w-3.5" />
                    <span>Auswahl</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('type')}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      inputMode === 'type' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    <Keyboard className="h-3.5 w-3.5" />
                    <span>Tippen</span>
                  </button>
                </div>
              </div>

              {/* Prompt */}
              <div className="mt-5">
                <p className="text-xs font-medium text-slate-500">
                  Verb: <strong className="text-slate-800">{currentConj.infinitive}</strong> ({currentConj.germanInfinitive})
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-slate-900">
                  „{currentConj.germanPrompt}“
                </h2>
                <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3.5 border border-slate-200/80">
                  <span className="font-mono-tabular text-sm font-semibold text-slate-500">
                    {currentConj.pronounIt}
                  </span>
                  <span className="font-display text-xl font-semibold text-blue-700">
                    {conjFeedback ? currentConj.correctAnswer : '________'}
                  </span>
                </div>
              </div>

              {/* Interaction Area */}
              {inputMode === 'choice' ? (
                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {currentConj.options.map((opt) => {
                    const isPicked = selectedChoice === opt;
                    const isRight = opt === currentConj.correctAnswer;
                    let btnClass =
                      'border-slate-200 bg-white text-slate-900 hover:border-blue-300 hover:bg-blue-50/30';
                    if (conjFeedback) {
                      if (isRight) {
                        btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                      } else if (isPicked) {
                        btnClass = 'border-rose-400 bg-rose-50 text-rose-900';
                      } else {
                        btnClass = 'border-slate-200 bg-slate-50 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={!!conjFeedback}
                        onClick={() => submitChoiceAnswer(opt)}
                        className={`min-h-[52px] rounded-xl border px-4 py-3 text-left font-display text-lg font-medium transition-colors ${btnClass}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <form onSubmit={submitTypedAnswer} className="mt-5 space-y-3">
                  <input
                    type="text"
                    value={typedAnswer}
                    onChange={(e) => setTypedAnswer(e.target.value)}
                    disabled={!!conjFeedback}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="Italienische Form eingeben…"
                    className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
                  />
                  {/* Quick Italian Accents Bar for German Keyboards */}
                  {!conjFeedback && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 text-xs text-slate-500">Akzente:</span>
                      {ITALIAN_ACCENTS.map((acc) => (
                        <button
                          key={acc}
                          type="button"
                          onClick={() => setTypedAnswer((t) => t + acc)}
                          className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                        >
                          {acc}
                        </button>
                      ))}
                    </div>
                  )}
                  {!conjFeedback && (
                    <button
                      type="submit"
                      className="w-full min-h-[48px] rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                    >
                      Antwort prüfen
                    </button>
                  )}
                </form>
              )}

              {/* Feedback Box */}
              {conjFeedback && (
                <div
                  className={`mt-5 rounded-xl border p-4 ${
                    conjFeedback === 'correct'
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                      : 'border-rose-200 bg-rose-50/70 text-rose-950'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      {conjFeedback === 'correct' ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                      ) : (
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
                      )}
                      <div>
                        <p className="text-sm font-semibold">
                          {conjFeedback === 'correct'
                            ? 'Perfetto! Richtig konjugiert.'
                            : `Richtig ist: ${currentConj.pronounIt} ${currentConj.correctAnswer}`}
                        </p>
                        <p className="mt-1 text-xs opacity-90 leading-relaxed">{currentConj.tip}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speakItalian(
                          `${currentConj.pronounKey === 'lui_lei' ? 'lui' : currentConj.pronounIt} ${currentConj.correctAnswer}`
                        )
                      }
                      aria-label="Form anhören"
                      className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg bg-white/80 text-slate-800 hover:bg-white"
                    >
                      <Volume2 className="h-4 w-4 text-blue-700" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={nextConjQuestion}
                    className="mt-4 inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    <span>Weiter</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* MODE 2: SENTENCE BUILDER */}
      {mode === 'sentence' && (
        <div className="mx-auto max-w-2xl">
          {sentFinished ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-semibold text-slate-900">
                Satzbau abgeschlossen!
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Du hast{' '}
                <span className="font-mono-tabular font-semibold text-slate-900">
                  {sentScore} / {sentenceQuestions.length}
                </span>{' '}
                Sätze fehlerfrei gebaut.
              </p>
              <button
                type="button"
                onClick={() => restartSentences(activeLevel)}
                className="mt-6 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Neue Sätze üben</span>
              </button>
            </div>
          ) : currentSent ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 text-xs font-medium text-slate-500">
                <span>
                  Satz{' '}
                  <span className="font-mono-tabular font-semibold text-slate-900">
                    {sentIndex + 1}/{sentenceQuestions.length}
                  </span>
                </span>
                <span>{currentSent.level === 'level1' ? 'Stufe 1 · Presente' : 'Stufe 2 · Passato'}</span>
              </div>

              <div className="mt-5">
                <p className="text-xs font-medium text-slate-500">Übersetze ins Italienische:</p>
                <h2 className="mt-1.5 font-display text-2xl font-semibold text-slate-900">
                  „{currentSent.germanSentence}“
                </h2>
              </div>

              {/* Answer Drop Zone */}
              <div className="mt-5 min-h-[76px] rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3 flex flex-wrap items-center gap-2">
                {pickedTokenIndices.length === 0 ? (
                  <span className="text-xs text-slate-400">
                    Tippe unten auf die Wörter in der richtigen Reihenfolge…
                  </span>
                ) : (
                  pickedTokenIndices.map((tokenIdx) => (
                    <button
                      key={`picked-${tokenIdx}`}
                      type="button"
                      disabled={!!sentFeedback}
                      onClick={() => toggleToken(tokenIdx)}
                      className="min-h-[42px] rounded-xl border border-blue-200 bg-white px-3.5 py-2 font-display text-base font-medium text-slate-900 shadow-sm hover:bg-rose-50"
                    >
                      {currentSent.shuffledTokens[tokenIdx]}
                    </button>
                  ))
                )}
              </div>

              {/* Available Word Tiles */}
              <div className="mt-4 flex flex-wrap gap-2">
                {currentSent.shuffledTokens.map((token, idx) => {
                  const used = pickedTokenIndices.includes(idx);
                  return (
                    <button
                      key={`tile-${idx}-${token}`}
                      type="button"
                      disabled={used || !!sentFeedback}
                      onClick={() => toggleToken(idx)}
                      className={`min-h-[44px] rounded-xl border px-3.5 py-2 font-display text-base font-medium transition-colors ${
                        used
                          ? 'border-slate-200 bg-slate-100 text-transparent select-none'
                          : 'border-slate-200 bg-white text-slate-900 hover:border-blue-300 hover:bg-blue-50/30'
                      }`}
                    >
                      {token}
                    </button>
                  );
                })}
              </div>

              {!sentFeedback ? (
                <button
                  type="button"
                  disabled={pickedTokenIndices.length === 0}
                  onClick={checkSentence}
                  className="mt-6 w-full min-h-[48px] rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-400"
                >
                  Satz prüfen
                </button>
              ) : (
                <div
                  className={`mt-5 rounded-xl border p-4 ${
                    sentFeedback === 'correct'
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                      : 'border-rose-200 bg-rose-50/70 text-rose-950'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">
                        {sentFeedback === 'correct'
                          ? 'Ottimo! Genauso sagt man es.'
                          : `Richtige Lösung: „${currentSent.italianSentence}“`}
                      </p>
                      <p className="mt-1 text-xs opacity-90">{currentSent.grammarHint}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakItalian(currentSent.italianSentence)}
                      aria-label="Satz anhören"
                      className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg bg-white/80 text-blue-700"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={nextSentence}
                    className="mt-4 inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    <span>Nächster Satz</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* MODE 3: MATCHING PAIRS */}
      {mode === 'matching' && (
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Vokabel-Paare verbinden</h2>
              <p className="text-xs text-slate-500">
                Tippe links auf das italienische Wort und rechts auf die deutsche Bedeutung.
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-slate-600">
              {matchedIds.length} / {pairs.length}
            </span>
          </div>

          {matchedIds.length === pairs.length ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="mt-3 font-display text-2xl font-semibold text-slate-900">
                Alle Paare gefunden!
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                {matchMistakes === 0
                  ? 'Fehlerfrei beim ersten Versuch!'
                  : `${matchMistakes} Fehlversuch${matchMistakes === 1 ? '' : 'e'}.`}
              </p>
              <button
                type="button"
                onClick={() => resetMatchingBoard(activeLevel)}
                className="mt-5 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Neue 5 Paare</span>
              </button>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3">
              {/* Italian Column */}
              <div className="space-y-2.5">
                {pairs.map((p) => {
                  const isMatched = matchedIds.includes(p.id);
                  const isSelected = selectedItId === p.id;
                  return (
                    <button
                      key={`it-${p.id}`}
                      type="button"
                      disabled={isMatched}
                      onClick={() => handleSelectPair('it', p.id)}
                      className={`w-full min-h-[54px] rounded-xl border px-3 py-2.5 text-left font-display text-base font-medium transition-colors ${
                        isMatched
                          ? 'border-emerald-200 bg-emerald-50/70 text-emerald-700 opacity-60'
                          : isSelected && matchError
                            ? 'border-rose-400 bg-rose-50 text-rose-900'
                            : isSelected
                              ? 'border-blue-600 bg-blue-50 text-blue-900'
                              : 'border-slate-200 bg-white text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {p.italian}
                    </button>
                  );
                })}
              </div>

              {/* German Column */}
              <div className="space-y-2.5">
                {shuffledGerman.map((p) => {
                  const isMatched = matchedIds.includes(p.id);
                  const isSelected = selectedDeId === p.id;
                  return (
                    <button
                      key={`de-${p.id}`}
                      type="button"
                      disabled={isMatched}
                      onClick={() => handleSelectPair('de', p.id)}
                      className={`w-full min-h-[54px] rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                        isMatched
                          ? 'border-emerald-200 bg-emerald-50/70 text-emerald-700 opacity-60'
                          : isSelected && matchError
                            ? 'border-rose-400 bg-rose-50 text-rose-900'
                            : isSelected
                              ? 'border-blue-600 bg-blue-50 text-blue-900'
                              : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      {p.german}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
