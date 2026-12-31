import React, { useMemo } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import type { TypingSession } from '../types';
import { LANGUAGE_MAP } from '../data/languages';
import { formatDuration, getPerformanceRating } from '../utils/typingEngine';

interface ResultsViewProps {
  session: TypingSession;
  previousSessions: TypingSession[];
  onTryAgain: () => void;
  onNextExercise: () => void;
  onBackToDashboard: () => void;
  nextLabel?: string;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  session,
  previousSessions,
  onTryAgain,
  onNextExercise,
  onBackToDashboard,
  nextLabel = 'Next Exercise',
}) => {
  const rating = getPerformanceRating(session.wpm, session.accuracy);

  const comparison = useMemo(() => {
    const sameExercise = previousSessions.filter(
      (s) => s.id !== session.id && s.exerciseId === session.exerciseId
    );
    const comparable = sameExercise.length > 0 ? sameExercise : previousSessions.filter((s) => s.id !== session.id && s.language === session.language);
    if (comparable.length === 0) return null;
    const prevAvgWpm = Math.round(
      comparable.reduce((a, b) => a + b.wpm, 0) / comparable.length
    );
    const prevAvgAcc =
      Math.round(
        (comparable.reduce((a, b) => a + b.accuracy, 0) / comparable.length) * 10
      ) / 10;
    const bestPriorWpm = Math.max(...comparable.map((s) => s.wpm));
    return {
      count: comparable.length,
      wpmDelta: session.wpm - prevAvgWpm,
      accDelta: Math.round((session.accuracy - prevAvgAcc) * 10) / 10,
      isPersonalBest: session.wpm > bestPriorWpm,
      scope: sameExercise.length > 0 ? 'this exercise' : 'this language',
    };
  }, [previousSessions, session]);

  const langLabel =
    session.language === 'symbols'
      ? 'Symbols'
      : session.language === 'custom'
      ? 'Custom'
      : LANGUAGE_MAP[session.language]?.name ?? session.language;

  // Prepare SVG chart points
  const chartPoints = useMemo(() => {
    const pts =
      session.timeline.length >= 2
        ? session.timeline
        : [
            { sec: 0, wpm: Math.max(0, Math.round(session.wpm * 0.72)), accuracy: session.accuracy },
            { sec: session.durationSeconds, wpm: session.wpm, accuracy: session.accuracy },
          ];
    const maxWpm = Math.max(40, ...pts.map((p) => p.wpm)) * 1.15;
    const maxSec = Math.max(1, pts[pts.length - 1].sec);
    const width = 620;
    const height = 180;
    const padX = 40;
    const padY = 20;

    const coords = pts.map((p) => ({
      x: padX + (p.sec / maxSec) * (width - padX * 1.5),
      y: height - padY - (p.wpm / maxWpm) * (height - padY * 2),
      wpm: p.wpm,
      acc: p.accuracy,
      sec: p.sec,
    }));

    const linePath = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padY).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`;

    return { width, height, padX, padY, maxWpm: Math.round(maxWpm), coords, linePath, areaPath };
  }, [session]);

  const symbolList = Object.entries(session.symbolBreakdown).sort(
    (a, b) => b[1].attempts - a[1].attempts
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <article className="paper-sheet rounded-sm overflow-hidden">
        {/* Report Card Header */}
        <div className="border-b border-rule bg-paper-alt/40 px-6 py-5 text-center sm:px-10">
          <div className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-success-ink">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Session Recorded · {langLabel} · {session.difficultyLabel ?? session.difficulty}
          </div>
          <h1 className="mt-3 font-display text-3xl font-semibold text-ink sm:text-4xl">
            {rating.title}
          </h1>
          <p className="mt-2 text-sm text-ink-muted sm:text-base">
            {session.exerciseTitle} — {rating.subtitle}
          </p>
          {comparison?.isPersonalBest && (
            <p className="mt-3 font-code text-xs font-semibold text-gold-deep">
              New personal record for {comparison.scope}
            </p>
          )}
        </div>

        {/* Core Results Grid */}
        <div className="grid grid-cols-2 divide-y divide-rule border-b border-rule sm:grid-cols-3 lg:grid-cols-6 sm:divide-y-0 sm:divide-x">
          <div className="p-5 text-center">
            <p className="text-xs text-ink-muted">Final WPM</p>
            <p className="mt-1 font-code text-3xl font-semibold text-ink tabular-nums">
              {session.wpm}
            </p>
          </div>
          <div className="p-5 text-center">
            <p className="text-xs text-ink-muted">CPM</p>
            <p className="mt-1 font-code text-2xl font-semibold text-ink tabular-nums">
              {session.cpm}
            </p>
          </div>
          <div className="p-5 text-center">
            <p className="text-xs text-ink-muted">Accuracy</p>
            <p className="mt-1 font-code text-2xl font-semibold text-ink tabular-nums">
              {session.accuracy}%
            </p>
          </div>
          <div className="p-5 text-center">
            <p className="text-xs text-ink-muted">Mistakes</p>
            <p className={`mt-1 font-code text-2xl font-semibold tabular-nums ${session.errors > 0 ? 'text-error-ink' : 'text-success-ink'}`}>
              {session.errors}
            </p>
          </div>
          <div className="p-5 text-center">
            <p className="text-xs text-ink-muted">Correct Chars</p>
            <p className="mt-1 font-code text-2xl font-semibold text-success-ink tabular-nums">
              {session.correctChars}
            </p>
          </div>
          <div className="p-5 text-center">
            <p className="text-xs text-ink-muted">Time Taken</p>
            <p className="mt-1 font-code text-2xl font-semibold text-ink tabular-nums">
              {formatDuration(session.durationSeconds)}
            </p>
          </div>
        </div>

        {/* Recorded Complexity & Volume Strip */}
        <div className="grid grid-cols-1 divide-y divide-rule border-b border-rule bg-paper-alt/25 text-center sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
          <div className="px-5 py-3">
            <p className="text-[11px] uppercase tracking-[0.12em] text-ink-muted">Difficulty</p>
            <p className="mt-0.5 text-sm font-semibold text-ink">
              {session.difficultyLabel ?? session.difficulty}
            </p>
          </div>
          <div className="px-5 py-3">
            <p className="text-[11px] uppercase tracking-[0.12em] text-ink-muted">Code Length</p>
            <p className="mt-0.5 font-code text-sm font-semibold text-ink tabular-nums">
              {session.codeLength ?? session.correctChars + session.incorrectChars} chars
              {typeof session.lineCount === 'number'
                ? ` · ${session.lineCount} ${session.lineCount === 1 ? 'line' : 'lines'}`
                : ''}
            </p>
          </div>
          <div className="px-5 py-3">
            <p className="text-[11px] uppercase tracking-[0.12em] text-ink-muted">Total Typed</p>
            <p className="mt-0.5 font-code text-sm font-semibold text-ink tabular-nums">
              {session.totalCharsTyped ?? session.totalKeystrokes} chars
            </p>
          </div>
        </div>

        {/* Comparison note */}
        {comparison && (
          <div className="border-b border-rule bg-parchment/50 px-6 py-4 text-center text-sm text-ink-muted sm:px-10">
            Compared against your last {comparison.count} attempt{comparison.count === 1 ? '' : 's'} in {comparison.scope}:{' '}
            <span className={`font-code font-semibold tabular-nums ${comparison.wpmDelta >= 0 ? 'text-success-ink' : 'text-error-ink'}`}>
              {comparison.wpmDelta >= 0 ? `+${comparison.wpmDelta}` : comparison.wpmDelta} WPM
            </span>
            {' · '}
            <span className={`font-code font-semibold tabular-nums ${comparison.accDelta >= 0 ? 'text-success-ink' : 'text-error-ink'}`}>
              {comparison.accDelta >= 0 ? `+${comparison.accDelta}%` : `${comparison.accDelta}%`} accuracy
            </span>
          </div>
        )}

        {/* Speed Progression Chart */}
        <div className="px-6 py-5 sm:px-10">
          <h2 className="font-display text-lg font-semibold text-ink">
            Speed Cadence Report
          </h2>
          <p className="text-xs text-ink-muted">
            Words per minute recorded across the duration of this manuscript.
          </p>

          <div className="mt-3 overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartPoints.width} ${chartPoints.height}`}
              className="w-full h-auto max-h-40"
              role="img"
              aria-label="Typing speed progression chart"
            >
              {/* Grid lines */}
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
                  r="4"
                  fill="#FFF9ED"
                  stroke="#7D5E32"
                  strokeWidth="2"
                />
              ))}
            </svg>
          </div>
        </div>

        {/* Symbol Breakdown */}
        {symbolList.length > 0 && (
          <div className="border-t border-rule px-6 py-6 sm:px-10">
            <h2 className="font-display text-lg font-semibold text-ink">
              Symbol Accuracy Breakdown
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {symbolList.slice(0, 14).map(([sym, data]) => {
                const pct = Math.round((data.correct / data.attempts) * 100);
                return (
                  <div
                    key={sym}
                    className="rounded-sm border border-rule bg-parchment/60 px-3 py-1.5 text-xs font-code tabular-nums"
                  >
                    <span className="font-semibold text-ink">{sym}</span>{' '}
                    <span className={pct === 100 ? 'text-success-ink' : pct < 75 ? 'text-error-ink' : 'text-ink-muted'}>
                      {pct}% ({data.correct}/{data.attempts})
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-rule bg-paper-alt/30 px-6 py-4 sm:px-10">
          <button
            type="button"
            onClick={onTryAgain}
            className="inline-flex items-center gap-2 rounded-sm border border-rule bg-paper px-5 py-2.5 text-sm font-medium text-ink hover:border-gold-deep cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </button>
          <button
            type="button"
            onClick={onNextExercise}
            className="inline-flex items-center gap-2 rounded-sm bg-ink px-6 py-2.5 text-sm font-semibold text-paper hover:bg-gold-deep cursor-pointer whitespace-nowrap shrink-0"
          >
            {nextLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 rounded-sm border border-rule bg-paper px-5 py-2.5 text-sm font-medium text-ink-muted hover:text-ink hover:border-gold-deep cursor-pointer whitespace-nowrap shrink-0"
          >
            Back to Dashboard
          </button>
        </div>
      </article>
    </div>
  );
};
