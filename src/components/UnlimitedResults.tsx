import React, { useMemo } from 'react';
import { ArrowRight, CheckCircle2, Clock, RotateCcw } from 'lucide-react';
import type { TypingSession } from '../types';
import { LANGUAGE_MAP } from '../data/languages';
import { formatDuration, getPerformanceRating } from '../utils/typingEngine';

interface UnlimitedResultsProps {
  session: TypingSession;
  onRestartPractice: () => void;
  onTryAnotherDuration: () => void;
  onChangeLanguage: () => void;
  onBackToDashboard: () => void;
}

export const UnlimitedResults: React.FC<UnlimitedResultsProps> = ({
  session,
  onRestartPractice,
  onTryAnotherDuration,
  onChangeLanguage,
  onBackToDashboard,
}) => {
  const rating = getPerformanceRating(session.wpm, session.accuracy);
  const langLabel =
    session.language === 'symbols' || session.language === 'custom'
      ? session.language
      : LANGUAGE_MAP[session.language]?.name ?? session.language;

  const totalChars =
    session.totalCharsTyped ?? session.correctChars + session.incorrectChars;
  const highestWpm = Math.max(session.highestWpm ?? session.wpm, session.wpm);
  const snippetsCompleted = session.snippetsCompleted ?? 0;

  const chartPoints = useMemo(() => {
    const pts =
      session.timeline.length >= 2
        ? session.timeline
        : [
            { sec: 0, wpm: Math.max(0, Math.round(session.wpm * 0.78)), accuracy: session.accuracy },
            { sec: Math.max(1, session.durationSeconds), wpm: session.wpm, accuracy: session.accuracy },
          ];
    const maxWpm = Math.max(35, ...pts.map((p) => p.wpm)) * 1.15;
    const maxSec = Math.max(1, pts[pts.length - 1].sec);
    const width = 620;
    const height = 160;
    const padX = 40;
    const padY = 18;

    const coords = pts.map((p) => ({
      x: padX + (p.sec / maxSec) * (width - padX * 1.5),
      y: height - padY - (p.wpm / maxWpm) * (height - padY * 2),
      wpm: p.wpm,
    }));

    const linePath = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padY).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`;

    return { width, height, padX, padY, maxWpm: Math.round(maxWpm), coords, linePath, areaPath };
  }, [session]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <article className="paper-sheet rounded-sm overflow-hidden">
        <div className="border-b border-rule bg-paper-alt/40 px-6 py-5 text-center sm:px-10">
          <div className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-success-ink">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Unlimited Session Archived · {langLabel}
          </div>
          <h1 className="mt-2.5 font-display text-3xl font-semibold text-ink sm:text-4xl">
            {rating.title}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            {snippetsCompleted} snippet{snippetsCompleted === 1 ? '' : 's'} completed in {langLabel} · {rating.subtitle}
          </p>
        </div>

        {/* Primary Performance Metrics */}
        <div className="grid grid-cols-2 divide-y divide-rule border-b border-rule sm:grid-cols-4 sm:divide-y-0 sm:divide-x">
          <div className="p-4 text-center">
            <p className="text-xs text-ink-muted">Total Duration</p>
            <p className="mt-1 font-code text-2xl font-semibold text-ink tabular-nums">
              {formatDuration(session.durationSeconds)}
            </p>
          </div>
          <div className="p-4 text-center">
            <p className="text-xs text-ink-muted">Average WPM</p>
            <p className="mt-1 font-code text-2xl font-semibold text-ink tabular-nums">
              {session.wpm}
            </p>
          </div>
          <div className="p-4 text-center">
            <p className="text-xs text-ink-muted">Highest WPM</p>
            <p className="mt-1 font-code text-2xl font-semibold text-gold-deep tabular-nums">
              {highestWpm}
            </p>
          </div>
          <div className="p-4 text-center">
            <p className="text-xs text-ink-muted">Average Accuracy</p>
            <p className="mt-1 font-code text-2xl font-semibold text-ink tabular-nums">
              {session.accuracy}%
            </p>
          </div>
        </div>

        {/* Character & Mistake Ledger */}
        <div className="grid grid-cols-2 divide-y divide-rule border-b border-rule bg-parchment/40 sm:grid-cols-5 sm:divide-y-0 sm:divide-x">
          <div className="p-3.5 text-center">
            <p className="text-[11px] text-ink-muted">Total Characters</p>
            <p className="mt-0.5 font-code text-lg font-semibold text-ink tabular-nums">
              {totalChars}
            </p>
          </div>
          <div className="p-3.5 text-center">
            <p className="text-[11px] text-ink-muted">Correct Chars</p>
            <p className="mt-0.5 font-code text-lg font-semibold text-success-ink tabular-nums">
              {session.correctChars}
            </p>
          </div>
          <div className="p-3.5 text-center">
            <p className="text-[11px] text-ink-muted">Incorrect Chars</p>
            <p className={`mt-0.5 font-code text-lg font-semibold tabular-nums ${session.incorrectChars > 0 ? 'text-error-ink' : 'text-ink-muted'}`}>
              {session.incorrectChars}
            </p>
          </div>
          <div className="p-3.5 text-center">
            <p className="text-[11px] text-ink-muted">Total Mistakes</p>
            <p className={`mt-0.5 font-code text-lg font-semibold tabular-nums ${session.errors > 0 ? 'text-error-ink' : 'text-success-ink'}`}>
              {session.errors}
            </p>
          </div>
          <div className="col-span-2 p-3.5 text-center sm:col-span-1">
            <p className="text-[11px] text-ink-muted">Language</p>
            <p className="mt-0.5 font-display text-base font-semibold text-ink">
              {langLabel}
            </p>
          </div>
        </div>

        {/* Speed Cadence Chart */}
        <div className="px-6 py-5 sm:px-10">
          <h2 className="font-display text-lg font-semibold text-ink">
            Session Speed Progression
          </h2>
          <p className="text-xs text-ink-muted">
            Cumulative WPM tracked continuously across all {snippetsCompleted} snippet{snippetsCompleted === 1 ? '' : 's'}.
          </p>
          <div className="mt-3 overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartPoints.width} ${chartPoints.height}`}
              className="w-full h-auto max-h-40"
              role="img"
              aria-label="Unlimited practice session speed chart"
            >
              {[0, 0.5, 1].map((t) => {
                const y =
                  chartPoints.height -
                  chartPoints.padY -
                  t * (chartPoints.height - chartPoints.padY * 2);
                const val = Math.round(t * chartPoints.maxWpm);
                return (
                  <g key={t}>
                    <line
                      x1={chartPoints.padX}
                      x2={chartPoints.width - 20}
                      y1={y}
                      y2={y}
                      stroke="#D8CBB6"
                      strokeDasharray={t === 0 ? undefined : '4 4'}
                    />
                    <text
                      x={chartPoints.padX - 8}
                      y={y + 4}
                      textAnchor="end"
                      fill="#716657"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}
              <path d={chartPoints.areaPath} fill="rgba(177, 138, 85, 0.16)" />
              <path
                d={chartPoints.linePath}
                fill="none"
                stroke="#7D5E32"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {chartPoints.coords.map((c, idx) => (
                <circle
                  key={idx}
                  cx={c.x}
                  cy={c.y}
                  r="3.5"
                  fill="#FFF9ED"
                  stroke="#7D5E32"
                  strokeWidth="2"
                />
              ))}
            </svg>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-rule bg-paper-alt/30 px-6 py-4 sm:px-10">
          <button
            type="button"
            onClick={onRestartPractice}
            className="inline-flex items-center gap-2 rounded-sm bg-ink px-5 py-2.5 text-sm font-semibold text-paper hover:bg-gold-deep cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Restart Practice
          </button>
          <button
            type="button"
            onClick={onTryAnotherDuration}
            className="inline-flex items-center gap-2 rounded-sm border border-rule bg-paper px-4 py-2.5 text-sm font-medium text-ink hover:border-gold-deep cursor-pointer whitespace-nowrap shrink-0"
          >
            <Clock className="h-4 w-4" aria-hidden="true" />
            Try Another Duration
          </button>
          <button
            type="button"
            onClick={onChangeLanguage}
            className="inline-flex items-center gap-2 rounded-sm border border-rule bg-paper px-4 py-2.5 text-sm font-medium text-ink hover:border-gold-deep cursor-pointer whitespace-nowrap shrink-0"
          >
            Change Language
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 rounded-sm border border-rule bg-paper px-4 py-2.5 text-sm font-medium text-ink-muted hover:text-ink hover:border-gold-deep cursor-pointer whitespace-nowrap shrink-0"
          >
            Back to Dashboard
          </button>
        </div>
      </article>
    </div>
  );
};
