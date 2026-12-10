import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  Search,
  Turtle,
  Volume2,
} from 'lucide-react';
import { VOCAB_CARDS, VOCAB_DECKS } from '../data/vocabulary';
import { LevelId, UserProgress, VocabCard, VocabDeck } from '../types/learning';
import { speakItalian } from '../utils/speech';
import { VocabSymbol } from './VocabSymbol';

interface VocabStudioViewProps {
  progress: UserProgress;
  onRateCard: (cardId: string, rating: 'again' | 'hard' | 'good' | 'easy') => void;
  onChangeLevel: (level: LevelId) => void;
}

export const VocabStudioView: React.FC<VocabStudioViewProps> = ({
  progress,
  onRateCard,
  onChangeLevel,
}) => {
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null);
  const [studyMode, setStudyMode] = useState<'flashcards' | 'list'>('flashcards');
  const [flipped, setFlipped] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const activeDeck: VocabDeck | undefined = useMemo(
    () => VOCAB_DECKS.find((d) => d.id === selectedDeckId),
    [selectedDeckId]
  );

  const deckCards = useMemo(() => {
    const base = selectedDeckId
      ? VOCAB_CARDS.filter((c) => c.deckId === selectedDeckId)
      : VOCAB_CARDS;
    const filteredByLevel =
      progress.activeLevel === 'level1'
        ? base.filter((c) => c.level === 'level1')
        : base;
    // Fallback to all deck cards if a level-2 deck is clicked while in level 1
    return filteredByLevel.length > 0 ? filteredByLevel : base;
  }, [selectedDeckId, progress.activeLevel]);

  const searchedListCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return deckCards;
    return deckCards.filter(
      (c) =>
        c.italian.toLowerCase().includes(q) ||
        c.german.toLowerCase().includes(q) ||
        c.exampleIt.toLowerCase().includes(q)
    );
  }, [deckCards, searchQuery]);

  // Sort flashcards so due / unmastered cards appear first
  const studyQueue: VocabCard[] = useMemo(() => {
    const now = Date.now();
    return [...deckCards].sort((a, b) => {
      const ma = progress.cardMastery[a.id];
      const mb = progress.cardMastery[b.id];
      const aDue = !ma || ma.nextReviewAt <= now ? 0 : 1;
      const bDue = !mb || mb.nextReviewAt <= now ? 0 : 1;
      if (aDue !== bDue) return aDue - bDue;
      return (ma?.box ?? 0) - (mb?.box ?? 0);
    });
  }, [deckCards, progress.cardMastery]);

  const currentCard = studyQueue[cardIndex];

  const openDeck = (deckId: string) => {
    setSelectedDeckId(deckId);
    setStudyMode('flashcards');
    setCardIndex(0);
    setFlipped(false);
    setSessionDone(false);
    setSearchQuery('');
  };

  const handleRate = (rating: 'again' | 'hard' | 'good' | 'easy') => {
    if (!currentCard) return;
    onRateCard(currentCard.id, rating);
    setFlipped(false);
    if (cardIndex + 1 >= studyQueue.length) {
      setSessionDone(true);
    } else {
      setCardIndex((i) => i + 1);
    }
  };

  const formatItalianWithArticle = (card: VocabCard) => {
    if (!card.article) return card.italian;
    return `${card.article}${card.article.endsWith('’') ? '' : ' '}${card.italian}`;
  };

  // Deck Overview Grid
  if (!selectedDeckId) {
    return (
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Visueller Wortschatz · Mit Artikel, Plural & Aussprache
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
              Vokabeln & Bilder
            </h1>
          </div>

          <div className="inline-flex w-full sm:w-auto items-center rounded-xl bg-slate-200/75 p-1">
            <button
              type="button"
              onClick={() => onChangeLevel('level1')}
              className={`flex-1 sm:flex-initial min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                progress.activeLevel === 'level1'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Stufe 1 · Basis
            </button>
            <button
              type="button"
              onClick={() => onChangeLevel('level2')}
              className={`flex-1 sm:flex-initial min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                progress.activeLevel === 'level2'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Stufe 1 + 2 · Alle
            </button>
          </div>
        </div>

        {/* 6 Illustrated Decks Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {VOCAB_DECKS.map((deck) => {
            const allInDeck = VOCAB_CARDS.filter((c) => c.deckId === deck.id);
            const mastered = allInDeck.filter(
              (c) => (progress.cardMastery[c.id]?.box ?? 0) >= 3
            ).length;
            const hasImgErr = imgErrors[deck.id];

            return (
              <button
                key={deck.id}
                type="button"
                onClick={() => openDeck(deck.id)}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-colors hover:border-blue-300"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  {!hasImgErr ? (
                    <img
                      src={deck.imageUrl}
                      alt={deck.titleDe}
                      referrerPolicy="no-referrer"
                      onError={() => setImgErrors((p) => ({ ...p, [deck.id]: true }))}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100 text-slate-400">
                      <VocabSymbol symbol="book" className="h-10 w-10" />
                    </div>
                  )}
                </div>

                <div className="p-4 sm:p-5">
                  <p className="text-xs font-medium text-slate-500">
                    {deck.titleIt} · {allInDeck.length} Karten ·{' '}
                    <span className="font-mono-tabular text-emerald-700">
                      {mastered}/{allInDeck.length} sicher
                    </span>
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-slate-900 group-hover:text-blue-700">
                    {deck.titleDe}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{deck.subtitleDe}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Inside Selected Deck: Flashcards or Word List
  return (
    <div className="space-y-5">
      {/* Top Deck Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSelectedDeckId(null)}
            aria-label="Zurück zur Übersicht"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <p className="text-xs font-medium text-slate-500">
              {activeDeck?.titleIt} · {deckCards.length} Vokabeln
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-slate-900">
              {activeDeck?.titleDe}
            </h1>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="inline-flex w-full sm:w-auto rounded-xl bg-slate-200/75 p-1">
          <button
            type="button"
            onClick={() => setStudyMode('flashcards')}
            className={`flex-1 sm:flex-initial min-h-[40px] rounded-lg px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              studyMode === 'flashcards'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Karteikarten
          </button>
          <button
            type="button"
            onClick={() => setStudyMode('list')}
            className={`flex-1 sm:flex-initial min-h-[40px] rounded-lg px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              studyMode === 'list'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Wörterliste
          </button>
        </div>
      </div>

      {studyMode === 'flashcards' ? (
        sessionDone || !currentCard ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-semibold text-slate-900">
              Deck abgeschlossen!
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Du hast alle {studyQueue.length} Karten aus „{activeDeck?.titleDe}“ durchgearbeitet.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => {
                  setCardIndex(0);
                  setFlipped(false);
                  setSessionDone(false);
                }}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Nochmal wiederholen</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedDeckId(null)}
                className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Anderes Thema wählen
              </button>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-xl space-y-4">
            {/* Progress Meta */}
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Karte <span className="font-mono-tabular font-semibold text-slate-800">{cardIndex + 1}</span> von{' '}
                <span className="font-mono-tabular">{studyQueue.length}</span>
              </span>
              <span>
                Lernstufe{' '}
                <span className="font-mono-tabular font-semibold text-slate-800">
                  {progress.cardMastery[currentCard.id]?.box ?? 0} / 5
                </span>
              </span>
            </div>

            {/* Interactive Flashcard */}
            <div
              className="perspective-1000 cursor-pointer"
              onClick={() => setFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              aria-label="Karteikarte umdrehen"
            >
              <div
                className={`relative min-h-[340px] sm:min-h-[370px] w-full transition-transform duration-300 transform-style-3d ${
                  flipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* FRONT: Italian + Visual Cue + Audio */}
                <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white overflow-hidden">
                  <div className="relative h-28 sm:h-32 w-full overflow-hidden bg-slate-100">
                    {activeDeck && !imgErrors[activeDeck.id] ? (
                      <img
                        src={activeDeck.imageUrl}
                        alt={activeDeck.titleDe}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-r from-blue-50 to-slate-100" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-white via-white/25 to-transparent" />
                    <div className="absolute bottom-2 left-5 flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-blue-700 shadow-sm">
                      <VocabSymbol symbol={currentCard.symbol} className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col items-center justify-center px-6 py-4 text-center">
                    <p className="text-xs font-medium text-slate-500">
                      {currentCard.gender === 'm'
                        ? 'Maskulin'
                        : currentCard.gender === 'f'
                          ? 'Feminin'
                          : currentCard.gender === 'adj'
                            ? 'Adjektiv'
                            : currentCard.gender === 'adv'
                              ? 'Adverb'
                              : 'Ausdruck'}
                      {currentCard.plural ? ` · Plural: ${currentCard.plural}` : ''}
                    </p>
                    <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-slate-900">
                      {currentCard.article && (
                        <span className="text-blue-700">
                          {currentCard.article}
                          {currentCard.article.endsWith('’') ? '' : ' '}
                        </span>
                      )}
                      {currentCard.italian}
                    </h2>
                    {currentCard.pronunciationHint && (
                      <p className="mt-1.5 font-mono-tabular text-xs text-slate-500">
                        [{currentCard.pronunciationHint}]
                      </p>
                    )}

                    <div
                      className="mt-5 flex items-center gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => speakItalian(formatItalianWithArticle(currentCard), false)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                      >
                        <Volume2 className="h-4 w-4 text-blue-700" />
                        <span>Anhören</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => speakItalian(formatItalianWithArticle(currentCard), true)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Turtle className="h-4 w-4 text-slate-600" />
                        <span>Langsam</span>
                      </button>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 py-3 text-center text-xs font-medium text-slate-400">
                    Tippen zum Umdrehen (Deutsch & Beispielsatz)
                  </div>
                </div>

                {/* BACK: German Meaning + Example Sentence */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border border-blue-200 bg-white p-6">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{formatItalianWithArticle(currentCard)}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakItalian(currentCard.exampleIt, false);
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-blue-700" />
                      <span>Satz hören</span>
                    </button>
                  </div>

                  <div className="my-auto text-center">
                    <p className="text-xs font-medium text-slate-500">Auf Deutsch</p>
                    <h3 className="mt-1 font-display text-3xl font-semibold text-slate-900">
                      {currentCard.german}
                    </h3>

                    <div className="mt-6 rounded-xl bg-slate-50 p-4 text-left border border-slate-200/70">
                      <p className="font-display text-base font-medium text-slate-900">
                        „{currentCard.exampleIt}“
                      </p>
                      <p className="mt-1 text-sm text-slate-600">{currentCard.exampleDe}</p>
                    </div>
                  </div>

                  <div className="text-center text-xs text-slate-400">
                    Unten bewerten, wie sicher du das Wort wusstest
                  </div>
                </div>
              </div>
            </div>

            {/* Leitner SRS Rating Bar (Thumb Zone) */}
            {flipped ? (
              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => handleRate('again')}
                  className="min-h-[48px] rounded-xl border border-rose-200 bg-rose-50 px-2 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                >
                  Nochmal
                </button>
                <button
                  type="button"
                  onClick={() => handleRate('hard')}
                  className="min-h-[48px] rounded-xl border border-amber-200 bg-amber-50 px-2 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                >
                  Schwer
                </button>
                <button
                  type="button"
                  onClick={() => handleRate('good')}
                  className="min-h-[48px] rounded-xl border border-blue-200 bg-blue-50 px-2 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-100"
                >
                  Gut
                </button>
                <button
                  type="button"
                  onClick={() => handleRate('easy')}
                  className="min-h-[48px] rounded-xl border border-emerald-200 bg-emerald-50 px-2 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  Leicht
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setFlipped(true)}
                className="w-full min-h-[48px] rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Lösung anzeigen
              </button>
            )}
          </div>
        )
      ) : (
        /* Searchable Vocabulary List Mode */
        <div className="space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Wort auf Italienisch oder Deutsch suchen…"
              className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
            {searchedListCards.map((card) => (
              <div
                key={card.id}
                className="flex items-center justify-between gap-3 p-4 hover:bg-slate-50/70"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                    <VocabSymbol symbol={card.symbol} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-lg font-semibold text-slate-900">
                      {card.article && (
                        <span className="text-blue-700">
                          {card.article}
                          {card.article.endsWith('’') ? '' : ' '}
                        </span>
                      )}
                      {card.italian}
                    </p>
                    <p className="text-sm font-medium text-slate-700">{card.german}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {card.exampleIt} · {card.exampleDe}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakItalian(formatItalianWithArticle(card))}
                  aria-label={`${card.italian} vorlesen`}
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-blue-700 hover:bg-slate-50"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
