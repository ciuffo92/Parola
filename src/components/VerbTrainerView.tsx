import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, Lightbulb, Play, Turtle, Volume2 } from 'lucide-react';
import { VERBS } from '../data/verbs';
import { LevelId, PRONOUNS, TenseId, VerbEntry } from '../types/learning';
import { speakItalian } from '../utils/speech';

interface VerbTrainerViewProps {
  activeLevel: LevelId;
  onChangeLevel: (level: LevelId) => void;
  onPracticeVerb: (verbId: string) => void;
}

type GroupFilter = 'alle' | 'hilfsverb' | 'unregelmaessig' | 'regelmaessig';

export const VerbTrainerView: React.FC<VerbTrainerViewProps> = ({
  activeLevel,
  onChangeLevel,
  onPracticeVerb,
}) => {
  const [selectedVerbId, setSelectedVerbId] = useState<string>('essere');
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('alle');
  const [tense, setTense] = useState<TenseId>(
    activeLevel === 'level1' ? 'presente' : 'passato_prossimo'
  );
  const [selfTestMode, setSelfTestMode] = useState(false);
  const [revealedRows, setRevealedRows] = useState<Record<string, boolean>>({});

  // Sync tense sensibly when user flips between Stufe 1 & Stufe 2
  const handleLevelClick = (lvl: LevelId) => {
    onChangeLevel(lvl);
    setRevealedRows({});
    if (lvl === 'level1') {
      setTense('presente');
    } else if (tense === 'presente') {
      setTense('passato_prossimo');
    }
  };

  const filteredVerbs = useMemo(() => {
    return VERBS.filter((v) => {
      if (groupFilter === 'hilfsverb') return v.group === 'Hilfsverb';
      if (groupFilter === 'unregelmaessig') return v.group === 'Unregelmäßig';
      if (groupFilter === 'regelmaessig') return v.group.includes('regelmäßig');
      return true;
    });
  }, [groupFilter]);

  const selectedVerb: VerbEntry = useMemo(() => {
    return filteredVerbs.find((v) => v.id === selectedVerbId) ?? filteredVerbs[0] ?? VERBS[0];
  }, [filteredVerbs, selectedVerbId]);

  const activeConjugation = selectedVerb[tense];

  const handleVerbSelect = (id: string) => {
    setSelectedVerbId(id);
    setRevealedRows({});
  };

  const toggleRowReveal = (pronounKey: string, italianPhrase: string) => {
    if (selfTestMode) {
      setRevealedRows((prev) => ({ ...prev, [pronounKey]: !prev[pronounKey] }));
    }
    speakItalian(italianPhrase);
  };

  return (
    <div className="space-y-5">
      {/* Header & Level Selector */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Konjugationstrainer · Tippe auf jede Form zum Anhören
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Italienische Verben
          </h1>
        </div>

        <div className="inline-flex w-full sm:w-auto items-center rounded-xl bg-slate-200/75 p-1">
          <button
            type="button"
            onClick={() => handleLevelClick('level1')}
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
            onClick={() => handleLevelClick('level2')}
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

      {/* Group Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            { id: 'alle', label: 'Alle Verben' },
            { id: 'hilfsverb', label: 'essere & avere' },
            { id: 'unregelmaessig', label: 'Unregelmäßig' },
            { id: 'regelmaessig', label: 'Regelmäßig (-are/-ere/-ire)' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setGroupFilter(tab.id)}
            className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              groupFilter === tab.id
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Two-Column Split on Desktop / Horizontal Scroll Picker + Detail on iPhone */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Verb Selector List */}
        <div className="lg:col-span-4">
          {/* Mobile horizontal pill-free selector strip */}
          <div className="flex gap-2 overflow-x-auto pb-2 lg:hidden">
            {filteredVerbs.map((verb) => {
              const isSelected = verb.id === selectedVerb.id;
              return (
                <button
                  key={verb.id}
                  type="button"
                  onClick={() => handleVerbSelect(verb.id)}
                  className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-left transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <span className="font-display text-sm font-semibold">{verb.infinitive}</span>
                  <span className={`ml-1.5 text-xs ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                    ({verb.germanInfinitive})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Desktop vertical list */}
          <div className="hidden lg:block overflow-hidden rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
            {filteredVerbs.map((verb) => {
              const isSelected = verb.id === selectedVerb.id;
              return (
                <button
                  key={verb.id}
                  type="button"
                  onClick={() => handleVerbSelect(verb.id)}
                  className={`flex w-full items-center justify-between px-4 py-3 text-left transition-colors ${
                    isSelected ? 'bg-blue-50/75' : 'hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <p className={`font-display text-base font-semibold ${isSelected ? 'text-blue-800' : 'text-slate-900'}`}>
                      {verb.infinitive}
                    </p>
                    <p className="text-xs text-slate-500">
                      {verb.germanInfinitive} · {verb.group}
                    </p>
                  </div>
                  <span className="font-mono-tabular text-xs text-slate-400">
                    {verb.auxiliary === 'essere' ? '+ essere' : '+ avere'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Verb Detail Card */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            {/* Verb Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {selectedVerb.group} · Hilfsverb im Passato:{' '}
                  <span className="font-semibold text-slate-700">{selectedVerb.auxiliary}</span> · Partizip:{' '}
                  <span className="font-semibold text-slate-700">{selectedVerb.participle}</span>
                </p>
                <div className="mt-1 flex items-baseline gap-3 flex-wrap">
                  <h2 className="font-display text-3xl font-semibold text-slate-900">
                    {selectedVerb.infinitive}
                  </h2>
                  <span className="text-lg font-medium text-slate-500">
                    — {selectedVerb.germanInfinitive}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => speakItalian(selectedVerb.infinitive)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Volume2 className="h-4 w-4 text-blue-700" />
                  <span>Anhören</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelfTestMode((v) => !v);
                    setRevealedRows({});
                  }}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    selfTestMode
                      ? 'border-amber-300 bg-amber-50 text-amber-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {selfTestMode ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  <span>{selfTestMode ? 'Alle zeigen' : 'Abfragen'}</span>
                </button>
              </div>
            </div>

            {/* Tense Switcher */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex w-full sm:w-auto rounded-xl bg-slate-100 p-1">
                {(
                  [
                    { id: 'presente', label: 'Presente' },
                    { id: 'passato_prossimo', label: 'Passato prossimo' },
                    { id: 'imperfetto', label: 'Imperfetto' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTense(t.id);
                      setRevealedRows({});
                    }}
                    className={`flex-1 sm:flex-initial min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      tense === t.id
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              {selfTestMode && (
                <p className="text-xs text-amber-800">
                  Tippe auf eine Zeile, um die italienische Form aufzudecken und zu hören.
                </p>
              )}
            </div>

            {/* 6-Person Conjugation Table */}
            <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
              {PRONOUNS.map((p) => {
                const itForm = activeConjugation.forms[p.key];
                const deForm = activeConjugation.germanForms[p.key];
                const isHidden = selfTestMode && !revealedRows[p.key];
                const spokenPhrase = `${p.key === 'lui_lei' ? 'lui' : p.it} ${itForm}`;

                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => toggleRowReveal(p.key, spokenPhrase)}
                    className="flex w-full min-h-[54px] items-center justify-between gap-3 bg-white px-4 py-3 text-left transition-colors hover:bg-slate-50 active:bg-blue-50/40"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-16 shrink-0 font-mono-tabular text-xs font-medium text-slate-500">
                        {p.it}
                      </span>
                      {isHidden ? (
                        <span className="rounded-md bg-slate-100 px-3 py-1 text-sm font-medium text-slate-400">
                          Tippen zum Aufdecken
                        </span>
                      ) : (
                        <span className="font-display text-lg font-semibold text-slate-900 truncate">
                          {itForm}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs sm:text-sm text-slate-600 text-right">{deForm}</span>
                      <Volume2 className="h-4 w-4 text-slate-400" />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Example Sentence */}
            <div className="mt-5 rounded-xl bg-slate-50 p-4 border border-slate-200/80">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500">Beispielsatz</p>
                  <p className="mt-1 font-display text-base sm:text-lg font-medium text-slate-900">
                    „{activeConjugation.exampleIt}“
                  </p>
                  <p className="mt-0.5 text-sm text-slate-600">{activeConjugation.exampleDe}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => speakItalian(activeConjugation.exampleIt, false)}
                    aria-label="Beispielsatz normal abspielen"
                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white text-blue-700 hover:bg-slate-50"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => speakItalian(activeConjugation.exampleIt, true)}
                    aria-label="Beispielsatz langsam abspielen"
                    title="Langsam vorlesen"
                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  >
                    <Turtle className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* German Grammar Tip (no thick left border!) */}
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-blue-200/80 bg-blue-50/50 p-4">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
              <div className="text-sm text-slate-700 leading-relaxed">
                <span className="font-semibold text-slate-900">Tipp für Deutschsprachige: </span>
                {selectedVerb.germanTip}
              </div>
            </div>

            {/* Direct CTA to practice this verb */}
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => onPracticeVerb(selectedVerb.id)}
                className="inline-flex w-full sm:w-auto min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
              >
                <Play className="h-4 w-4" />
                <span>„{selectedVerb.infinitive}“ jetzt interaktiv üben</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
