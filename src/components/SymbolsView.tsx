import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Exercise, StoredProgress, SymbolCategory } from '../types';
import { SYMBOL_CATEGORIES, SYMBOL_EXERCISES } from '../data/symbolExercises';
import { TRACKED_PROGRAMMING_SYMBOLS, getTargetKeyMapping } from '../utils/keyboardMap';
import { VirtualKeyboard } from './VirtualKeyboard';

interface SymbolsViewProps {
  progress: StoredProgress;
  onStartDrill: (exercise: Exercise) => void;
}

export const SymbolsView: React.FC<SymbolsViewProps> = ({
  progress,
  onStartDrill,
}) => {
  const [selectedSymbol, setSelectedSymbol] = useState<string>('{');

  const mapping = getTargetKeyMapping(selectedSymbol);

  const getDrillsForCategory = (cat: SymbolCategory) =>
    SYMBOL_EXERCISES.filter((ex) => ex.symbolCategory === cat);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="border-b border-rule pb-6">
        <p className="text-xs font-medium tracking-[0.16em] text-ink-muted">
          Special Symbol Practice · Muscle Memory Drills
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
          Symbol &amp; Operator Training
        </h1>
        <p className="mt-3 max-w-2xl text-base text-ink-muted">
          Develop blind familiarity with brackets, arrows, quotes, sigils, and
          compound operators without glancing down at your keyboard.
        </p>
      </div>

      {/* Interactive Keyboard Learning Mode */}
      <section className="mt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Keyboard Learning Mode
            </h2>
            <p className="text-sm text-ink-muted">
              Select any programming symbol to reveal its physical key and Shift pairing.
            </p>
          </div>
          {mapping && (
            <p className="font-code text-sm text-gold-deep">
              Selected: <span className="font-semibold text-ink">{selectedSymbol}</span> — {mapping.displayLabel}
            </p>
          )}
        </div>

        {/* Selectable symbol chips grid */}
        <div className="paper-sheet rounded-sm p-4 mb-4">
          <div className="flex flex-wrap gap-2">
            {TRACKED_PROGRAMMING_SYMBOLS.map((sym) => {
              const stat = progress.symbolStats[sym];
              const acc =
                stat && stat.attempts > 0
                  ? Math.round((stat.correct / stat.attempts) * 100)
                  : null;
              const active = selectedSymbol === sym;
              return (
                <button
                  key={sym}
                  type="button"
                  onClick={() => setSelectedSymbol(sym)}
                  className={`flex min-w-[3.2rem] flex-col items-center justify-center rounded-sm border px-2.5 py-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-gold-deep bg-gold/25 text-ink font-semibold'
                      : 'border-rule bg-parchment/50 text-ink hover:border-gold'
                  }`}
                  aria-label={`Inspect symbol ${sym}`}
                  aria-pressed={active}
                >
                  <span className="font-code text-base leading-none">{sym}</span>
                  <span className="mt-1 font-code text-[10px] text-ink-muted tabular-nums">
                    {acc !== null ? `${acc}%` : '—'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <VirtualKeyboard
          targetChar={selectedSymbol}
          highlightSymbols
          interactiveInspect
          onInspectKey={(label, shiftLabel) => {
            if (shiftLabel && TRACKED_PROGRAMMING_SYMBOLS.includes(shiftLabel)) {
              setSelectedSymbol(shiftLabel);
            } else if (TRACKED_PROGRAMMING_SYMBOLS.includes(label)) {
              setSelectedSymbol(label);
            }
          }}
        />
      </section>

      {/* Symbol Practice Categories */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-semibold text-ink border-b border-rule pb-3">
          Practice Drills by Category
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SYMBOL_CATEGORIES.map((cat) => {
            const drills = getDrillsForCategory(cat.id);
            return (
              <article
                key={cat.id}
                className="paper-sheet flex flex-col rounded-sm p-6"
              >
                <p className="font-code text-xs text-gold-deep truncate">
                  {cat.preview}
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-ink">
                  {cat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted flex-1">
                  {cat.description}
                </p>
                <div className="mt-5 space-y-2 border-t border-rule pt-4">
                  {drills.map((drill) => (
                    <button
                      key={drill.id}
                      type="button"
                      onClick={() => onStartDrill(drill)}
                      className="flex w-full items-center justify-between gap-2 rounded-sm border border-rule bg-parchment/60 px-3.5 py-2.5 text-left text-xs font-medium text-ink transition-colors hover:border-gold-deep hover:bg-paper cursor-pointer"
                    >
                      <span className="truncate">
                        {drill.number} · {drill.title}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-gold-deep" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
