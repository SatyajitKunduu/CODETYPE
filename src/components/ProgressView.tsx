import React, { useMemo, useState } from 'react';
import type { StoredProgress } from '../types';
import { LANGUAGES, LANGUAGE_MAP } from '../data/languages';
import { calculateStreak, formatDuration, getLocalDateKey } from '../utils/typingEngine';
import { computeDifficultyProgressionStats } from '../utils/lessonLibrary';

interface ProgressViewProps {
  progress: StoredProgress;
  onStartPracticing: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  progress,
  onStartPracticing,
}) => {
  const [range, setRange] = useState<'weekly' | 'monthly'>('weekly');

  const summary = useMemo(() => {
    const s = progress.sessions;
    const totalSessions = s.length;
    const totalDuration = s.reduce((acc, item) => acc + item.durationSeconds, 0);
    const bestWpm = totalSessions > 0 ? Math.max(...s.map((i) => i.wpm)) : 0;
    const avgWpm =
      totalSessions > 0
        ? Math.round(s.reduce((acc, i) => acc + i.wpm, 0) / totalSessions)
        : 0;
    const avgAccuracy =
      totalSessions > 0
        ? Math.round((s.reduce((acc, i) => acc + i.accuracy, 0) / totalSessions) * 10) / 10
        : 0;
    const streak = calculateStreak(s);

    const symbolValues = Object.values(progress.symbolStats);
    const symAttempts = symbolValues.reduce((a, b) => a + b.attempts, 0);
    const symCorrect = symbolValues.reduce((a, b) => a + b.correct, 0);
    const overallSymAccuracy =
      symAttempts > 0 ? Math.round((symCorrect / symAttempts) * 1000) / 10 : null;

    return {
      totalSessions,
      totalDuration,
      bestWpm,
      avgWpm,
      avgAccuracy,
      streak,
      overallSymAccuracy,
    };
  }, [progress]);

  const chartBuckets = useMemo(() => {
    const days = range === 'weekly' ? 7 : 30;
    const buckets: Array<{ label: string; dateKey: string; count: number; avgWpm: number }> = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = getLocalDateKey(d);
      const runs = progress.sessions.filter((s) => s.dateKey === key);
      buckets.push({
        label:
          range === 'weekly'
            ? d.toLocaleDateString(undefined, { weekday: 'short' })
            : String(d.getDate()),
        dateKey: key,
        count: runs.length,
        avgWpm:
          runs.length > 0
            ? Math.round(runs.reduce((a, b) => a + b.wpm, 0) / runs.length)
            : 0,
      });
    }
    return buckets;
  }, [progress.sessions, range]);

  const maxBucketRuns = Math.max(3, ...chartBuckets.map((b) => b.count));

  const languageRows = useMemo(
    () =>
      LANGUAGES.map((lang) => {
        const runs = progress.sessions.filter((s) => s.language === lang.id);
        return {
          lang,
          runs: runs.length,
          bestWpm: runs.length > 0 ? Math.max(...runs.map((r) => r.wpm)) : 0,
          avgWpm:
            runs.length > 0
              ? Math.round(runs.reduce((a, b) => a + b.wpm, 0) / runs.length)
              : 0,
          avgAcc:
            runs.length > 0
              ? Math.round((runs.reduce((a, b) => a + b.accuracy, 0) / runs.length) * 10) / 10
              : 0,
        };
      }),
    [progress.sessions]
  );

  const symbolRows = useMemo(
    () =>
      Object.values(progress.symbolStats)
        .filter((st) => st.attempts > 0)
        .map((st) => ({
          ...st,
          accuracy: Math.round((st.correct / st.attempts) * 1000) / 10,
        }))
        .sort((a, b) => a.accuracy - b.accuracy),
    [progress.symbolStats]
  );

  const difficultyProgression = useMemo(
    () => computeDifficultyProgressionStats(progress.sessions, progress.completedLessons),
    [progress.sessions, progress.completedLessons]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="border-b border-rule pb-6">
        <p className="text-xs font-medium tracking-[0.16em] text-ink-muted">
          Academic Record Book · Stored Locally
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
          Typing Progress Ledger
        </h1>
        <p className="mt-3 max-w-2xl text-base text-ink-muted">
          Every completed exercise is archived permanently in this browser so you can track long-term fluency across languages and symbols.
        </p>
      </div>

      {/* Lifetime Stats */}
      <section className="paper-sheet mt-8 rounded-sm">
        <div className="grid grid-cols-2 divide-y divide-rule sm:grid-cols-3 lg:grid-cols-6 sm:divide-y-0 sm:divide-x">
          <div className="p-5">
            <p className="text-xs text-ink-muted">Sessions</p>
            <p className="mt-1.5 font-code text-2xl font-semibold text-ink tabular-nums">
              {summary.totalSessions}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-ink-muted">Total Duration</p>
            <p className="mt-1.5 font-code text-2xl font-semibold text-ink tabular-nums">
              {formatDuration(summary.totalDuration)}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-ink-muted">Best WPM</p>
            <p className="mt-1.5 font-code text-2xl font-semibold text-ink tabular-nums">
              {summary.bestWpm}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-ink-muted">Average WPM</p>
            <p className="mt-1.5 font-code text-2xl font-semibold text-ink tabular-nums">
              {summary.avgWpm}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-ink-muted">Avg Accuracy</p>
            <p className="mt-1.5 font-code text-2xl font-semibold text-ink tabular-nums">
              {summary.totalSessions > 0 ? `${summary.avgAccuracy}%` : '—'}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-ink-muted">Daily Streak</p>
            <p className="mt-1.5 font-code text-2xl font-semibold text-ink tabular-nums">
              {summary.streak}d
            </p>
          </div>
        </div>
      </section>

      {/* Weekly / Monthly Chart */}
      <section className="paper-sheet mt-8 rounded-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              Practice Cadence
            </h2>
            <p className="text-xs text-ink-muted">
              Completed drills per day {summary.overallSymAccuracy !== null ? `· Symbol accuracy: ${summary.overallSymAccuracy}%` : ''}
            </p>
          </div>
          <div className="inline-flex rounded-sm border border-rule bg-paper-alt/60 p-1">
            <button
              type="button"
              onClick={() => setRange('weekly')}
              className={`px-3 py-1 text-xs font-medium rounded-sm cursor-pointer ${
                range === 'weekly' ? 'border border-rule bg-paper text-ink' : 'text-ink-muted'
              }`}
            >
              Weekly (7d)
            </button>
            <button
              type="button"
              onClick={() => setRange('monthly')}
              className={`px-3 py-1 text-xs font-medium rounded-sm cursor-pointer ${
                range === 'monthly' ? 'border border-rule bg-paper text-ink' : 'text-ink-muted'
              }`}
            >
              Monthly (30d)
            </button>
          </div>
        </div>

        <div className="mt-6 flex h-36 items-end gap-1.5 sm:gap-2">
          {chartBuckets.map((b) => {
            const pct = (b.count / maxBucketRuns) * 100;
            return (
              <div
                key={b.dateKey}
                className="flex flex-1 flex-col items-center justify-end gap-1.5 h-full"
                title={`${b.dateKey}: ${b.count} drills${b.avgWpm > 0 ? ` (${b.avgWpm} WPM avg)` : ''}`}
              >
                <div className="flex w-full flex-1 items-end">
                  <div
                    className={`w-full rounded-t-xs transition-all duration-200 ${
                      b.count > 0 ? 'bg-gold-deep' : 'bg-paper-alt'
                    }`}
                    style={{ height: b.count > 0 ? `${Math.max(12, pct)}%` : '4px' }}
                  />
                </div>
                <span className="font-code text-[10px] text-ink-muted tabular-nums">
                  {range === 'monthly' && Number(b.label) % 5 !== 0 ? '' : b.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Language Breakdown + Symbol Accuracy */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <h2 className="font-display text-2xl font-semibold text-ink border-b border-rule pb-3">
            Language-Wise Standing
          </h2>
          <div className="paper-sheet mt-4 overflow-x-auto rounded-sm">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-rule bg-paper-alt/50 text-xs text-ink-muted">
                  <th className="px-4 py-3 font-medium">Language</th>
                  <th className="px-4 py-3 font-medium text-right">Runs</th>
                  <th className="px-4 py-3 font-medium text-right">Best WPM</th>
                  <th className="px-4 py-3 font-medium text-right">Avg WPM</th>
                  <th className="px-4 py-3 font-medium text-right">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule/70">
                {languageRows.map(({ lang, runs, bestWpm, avgWpm, avgAcc }) => (
                  <tr key={lang.id}>
                    <td className="px-4 py-2.5 font-medium text-ink">{lang.name}</td>
                    <td className="px-4 py-2.5 text-right font-code text-ink-muted tabular-nums">{runs}</td>
                    <td className="px-4 py-2.5 text-right font-code text-ink tabular-nums">{runs > 0 ? bestWpm : '—'}</td>
                    <td className="px-4 py-2.5 text-right font-code text-ink-muted tabular-nums">{runs > 0 ? avgWpm : '—'}</td>
                    <td className="px-4 py-2.5 text-right font-code text-ink-muted tabular-nums">{runs > 0 ? `${avgAcc}%` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-5">
          <h2 className="font-display text-2xl font-semibold text-ink border-b border-rule pb-3">
            Symbol Accuracy
          </h2>
          <div className="paper-sheet mt-4 rounded-sm p-5">
            {symbolRows.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-ink-muted">
                  No symbol keystrokes recorded yet. Complete a coding or symbol drill to reveal your hardest characters.
                </p>
                <button
                  type="button"
                  onClick={onStartPracticing}
                  className="mt-4 rounded-sm border border-rule bg-parchment px-4 py-2 text-xs font-medium text-ink hover:border-gold-deep cursor-pointer"
                >
                  Start Practicing
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {symbolRows.slice(0, 12).map((row) => (
                  <div key={row.symbol} className="flex items-center gap-3">
                    <span className="w-7 text-center font-code text-sm font-semibold text-ink border border-rule bg-parchment/70 rounded-xs py-0.5">
                      {row.symbol}
                    </span>
                    <div className="flex-1 h-2 bg-paper-alt overflow-hidden">
                      <div
                        className={`h-full ${row.accuracy >= 90 ? 'bg-success-ink' : row.accuracy >= 70 ? 'bg-gold-deep' : 'bg-error-ink'}`}
                        style={{ width: `${row.accuracy}%` }}
                      />
                    </div>
                    <span className="w-16 text-right font-code text-xs text-ink-muted tabular-nums">
                      {row.accuracy}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Progression by Difficulty & Code Length */}
      <section className="mt-10">
        <div className="border-b border-rule pb-3">
          <h2 className="font-display text-2xl font-semibold text-ink">
            Progression by Difficulty &amp; Code Length
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            How speed, accuracy, mistakes, and volume evolve as code grows longer and more complex.
          </p>
        </div>
        <div className="paper-sheet mt-4 overflow-x-auto rounded-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-rule bg-paper-alt/50 text-xs text-ink-muted">
                <th className="px-4 py-3 font-medium">Tier</th>
                <th className="px-4 py-3 font-medium text-right">Completed</th>
                <th className="px-4 py-3 font-medium text-right">Runs</th>
                <th className="px-4 py-3 font-medium text-right">Avg Length</th>
                <th className="px-4 py-3 font-medium text-right">Avg WPM</th>
                <th className="px-4 py-3 font-medium text-right">Accuracy</th>
                <th className="px-4 py-3 font-medium text-right">Avg Errors</th>
                <th className="px-4 py-3 font-medium text-right">Chars Typed</th>
                <th className="px-4 py-3 font-medium text-right">Avg Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule/70">
              {difficultyProgression.map((row) => (
                <tr key={row.tierKey}>
                  <td className="px-4 py-3 font-medium text-ink whitespace-nowrap">
                    {row.shortLabel}
                  </td>
                  <td className="px-4 py-3 text-right font-code text-success-ink tabular-nums">
                    {row.completedLessons}
                  </td>
                  <td className="px-4 py-3 text-right font-code text-ink-muted tabular-nums">
                    {row.runs}
                  </td>
                  <td className="px-4 py-3 text-right font-code text-ink-muted tabular-nums">
                    {row.runs > 0 ? `${row.avgCodeLength} chars` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-code text-ink tabular-nums">
                    {row.runs > 0 ? row.avgWpm : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-code text-ink-muted tabular-nums">
                    {row.runs > 0 ? `${row.avgAccuracy}%` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-code text-ink-muted tabular-nums">
                    {row.runs > 0 ? row.avgMistakes : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-code text-ink-muted tabular-nums">
                    {row.runs > 0 ? row.totalCharsTyped : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-code text-ink-muted tabular-nums">
                    {row.runs > 0 ? formatDuration(row.avgDurationSeconds) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Full Session History */}
      {progress.sessions.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-semibold text-ink border-b border-rule pb-3">
            Session Archive
          </h2>
          <div className="paper-sheet mt-4 overflow-x-auto rounded-sm">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-rule bg-paper-alt/50 text-xs text-ink-muted">
                  <th className="px-4 py-3 font-medium">Exercise</th>
                  <th className="px-4 py-3 font-medium">Language</th>
                  <th className="px-4 py-3 font-medium">Difficulty</th>
                  <th className="px-4 py-3 font-medium text-right">Length</th>
                  <th className="px-4 py-3 font-medium text-right">WPM</th>
                  <th className="px-4 py-3 font-medium text-right">Accuracy</th>
                  <th className="px-4 py-3 font-medium text-right">Errors</th>
                  <th className="px-4 py-3 font-medium text-right">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule/70">
                {progress.sessions.slice(0, 25).map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 font-medium text-ink">{s.exerciseTitle}</td>
                    <td className="px-4 py-3 text-ink-muted">
                      {s.language === 'symbols'
                        ? 'Symbols'
                        : s.language === 'custom'
                        ? 'Custom'
                        : LANGUAGE_MAP[s.language]?.name ?? s.language}
                    </td>
                    <td className="px-4 py-3 text-ink-muted whitespace-nowrap">
                      {s.difficultyLabel ?? s.difficulty}
                    </td>
                    <td className="px-4 py-3 text-right font-code text-ink-muted tabular-nums whitespace-nowrap">
                      {s.codeLength ?? s.correctChars + s.incorrectChars} chars
                    </td>
                    <td className="px-4 py-3 text-right font-code text-ink tabular-nums">{s.wpm}</td>
                    <td className="px-4 py-3 text-right font-code text-ink-muted tabular-nums">{s.accuracy}%</td>
                    <td className="px-4 py-3 text-right font-code text-ink-muted tabular-nums">{s.errors}</td>
                    <td className="px-4 py-3 text-right font-code text-ink-muted tabular-nums">{formatDuration(s.durationSeconds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
