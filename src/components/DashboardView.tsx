import React, { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import type { LanguageId, StoredProgress, ViewId } from '../types';
import { LANGUAGES, LANGUAGE_MAP } from '../data/languages';
import { getCachedLessonCount, getTotalBaseLessonCount } from '../data/lessons';
import {
  calculateStreak,
  formatDuration,
  getLocalDateKey,
} from '../utils/typingEngine';

interface DashboardViewProps {
  progress: StoredProgress;
  onStartPracticing: () => void;
  onSelectLanguage: (language: LanguageId) => void;
  onNavigate: (view: ViewId) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_manuscript_desk_1798391360555.jpg';

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  onStartPracticing,
  onSelectLanguage,
  onNavigate,
}) => {
  const stats = useMemo(() => {
    const todayKey = getLocalDateKey();
    const todaySessions = progress.sessions.filter((s) => s.dateKey === todayKey);
    const totalSeconds = progress.sessions.reduce((acc, s) => acc + s.durationSeconds, 0);
    const totalChars = progress.sessions.reduce((acc, s) => acc + s.correctChars, 0);
    const totalWords = Math.round(
      progress.sessions.reduce((acc, s) => acc + s.wordsTyped, 0)
    );
    const avgWpm =
      progress.sessions.length > 0
        ? Math.round(
            progress.sessions.reduce((acc, s) => acc + s.wpm, 0) /
              progress.sessions.length
          )
        : 0;
    const latestWpm = progress.sessions[0]?.wpm ?? 0;
    const avgAccuracy =
      progress.sessions.length > 0
        ? Math.round(
            (progress.sessions.reduce((acc, s) => acc + s.accuracy, 0) /
              progress.sessions.length) *
              10
          ) / 10
        : 0;
    const todaySeconds = todaySessions.reduce((acc, s) => acc + s.durationSeconds, 0);
    const todayWords = Math.round(
      todaySessions.reduce((acc, s) => acc + s.wordsTyped, 0)
    );
    const streak = calculateStreak(progress.sessions);

    const byLang: Record<string, { runs: number; bestWpm: number; avgAcc: number }> = {};
    for (const lang of LANGUAGES) {
      const langRuns = progress.sessions.filter((s) => s.language === lang.id);
      if (langRuns.length > 0) {
        byLang[lang.id] = {
          runs: langRuns.length,
          bestWpm: Math.max(...langRuns.map((s) => s.wpm)),
          avgAcc:
            Math.round(
              (langRuns.reduce((a, b) => a + b.accuracy, 0) / langRuns.length) * 10
            ) / 10,
        };
      }
    }

    return {
      todayCount: todaySessions.length,
      todaySeconds,
      todayWords,
      latestWpm,
      avgWpm,
      avgAccuracy,
      totalSeconds,
      totalChars,
      totalWords,
      streak,
      byLang,
      recent: progress.sessions.slice(0, 5),
    };
  }, [progress.sessions]);

  const practicedCount = Object.keys(stats.byLang).length;
  const dailyGoalRuns = 3;
  const dailyGoalPct = Math.min(100, Math.round((stats.todayCount / dailyGoalRuns) * 100));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-medium tracking-[0.18em] text-ink-muted">
            Archival Typing Monograph · {getTotalBaseLessonCount().toLocaleString()}+ Lessons · Eleven Languages
          </p>
          <h1
            className="mt-4 font-display text-4xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            The Art of Typing Code.
          </h1>
          <p className="mt-5 max-w-prose text-base leading-relaxed text-ink-muted sm:text-lg">
            Train deliberate keystrokes on genuine programming syntax, nested
            brackets, and operators—set on calm archival paper designed for deep
            focus without distraction.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartPracticing}
              className="inline-flex items-center gap-2 rounded-sm bg-ink px-6 py-3 text-sm font-semibold text-paper transition-colors hover:bg-gold-deep cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep"
            >
              Start Practicing
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('unlimited')}
              className="inline-flex items-center gap-2 rounded-sm border border-gold-deep bg-paper px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-parchment cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep"
            >
              Unlimited Practice
            </button>
            <button
              type="button"
              onClick={() => onNavigate('symbols')}
              className="inline-flex items-center gap-2 rounded-sm border border-rule bg-paper px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-gold-deep cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep"
            >
              Practice Symbols
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
            <span>{stats.streak} day streak</span>
            <span aria-hidden="true">·</span>
            <span>{progress.sessions.length} total sessions</span>
            <span aria-hidden="true">·</span>
            <span>{practicedCount} of {LANGUAGES.length} languages practiced</span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <figure className="paper-sheet overflow-hidden rounded-sm h-full flex flex-col">
            <div className="relative aspect-[16/9] w-full flex-1 bg-paper-alt overflow-hidden">
              <img
                src={HERO_IMAGE}
                alt="Antique brass mechanical typewriter resting on warm ivory manuscript sheets with a fountain pen"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="flex items-center justify-between gap-4 border-t border-rule px-5 py-3 text-xs italic text-ink-muted">
              <span>Fig. I — Mechanical discipline meets modern syntax</span>
              <span className="not-italic font-code tabular-nums whitespace-nowrap shrink-0">Offline Ready</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Full-width Academic Record Summary Strip */}
      <section
        aria-label="Today's progress and lifetime totals"
        className="mt-12 paper-sheet rounded-sm"
      >
        <div className="grid grid-cols-2 divide-y divide-rule sm:grid-cols-4 sm:divide-y-0 sm:divide-x">
          <div className="p-6">
            <p className="text-xs text-ink-muted">Current Speed</p>
            <p className="mt-2 font-code text-3xl font-semibold text-ink tabular-nums">
              {stats.latestWpm}
              <span className="ml-1.5 text-sm font-normal text-ink-muted">WPM</span>
            </p>
            <p className="mt-1 text-xs text-ink-muted tabular-nums">
              Avg {stats.avgWpm} WPM
            </p>
          </div>
          <div className="p-6">
            <p className="text-xs text-ink-muted">Accuracy</p>
            <p className="mt-2 font-code text-3xl font-semibold text-ink tabular-nums">
              {progress.sessions.length > 0 ? `${stats.avgAccuracy}%` : '—'}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Mean across sessions
            </p>
          </div>
          <div className="p-6">
            <p className="text-xs text-ink-muted">Practice Time</p>
            <p className="mt-2 font-code text-3xl font-semibold text-ink tabular-nums">
              {formatDuration(stats.totalSeconds)}
            </p>
            <p className="mt-1 text-xs text-ink-muted tabular-nums">
              Today {formatDuration(stats.todaySeconds)}
            </p>
          </div>
          <div className="p-6">
            <p className="text-xs text-ink-muted">Volume Typed</p>
            <p className="mt-2 font-code text-3xl font-semibold text-ink tabular-nums">
              {stats.totalWords}
              <span className="ml-1.5 text-sm font-normal text-ink-muted">words</span>
            </p>
            <p className="mt-1 text-xs text-ink-muted tabular-nums">
              {stats.totalChars.toLocaleString()} chars · {stats.streak}d streak
            </p>
          </div>
        </div>

        <div className="border-t border-rule px-6 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-ink">
            <span className="font-semibold">Today&apos;s Ledger:</span>{' '}
            <span className="text-ink-muted tabular-nums">
              {stats.todayCount} of {dailyGoalRuns} recommended drills completed
              {stats.todayWords > 0 ? ` · ${stats.todayWords} words recorded` : ''}
            </span>
          </div>
          <div className="flex items-center gap-3 sm:w-56">
            <div className="h-2 flex-1 overflow-hidden bg-paper-alt border border-rule">
              <div
                className="h-full bg-gold-deep transition-all duration-300"
                style={{ width: `${dailyGoalPct}%` }}
              />
            </div>
            <span className="font-code text-xs text-ink-muted tabular-nums w-9 text-right">
              {dailyGoalPct}%
            </span>
          </div>
        </div>
      </section>

      {/* Academic Record Book: Language Performance + Recent Sessions */}
      <section className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Language-wise Academic Ledger */}
        <div className="lg:col-span-7">
          <div className="flex items-baseline justify-between border-b border-rule pb-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Academic Record Book
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Language-wise standing across the curriculum.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('languages')}
              className="text-sm text-gold-deep hover:text-ink underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
            >
              View All 11
            </button>
          </div>

          <div className="paper-sheet mt-5 overflow-x-auto rounded-sm">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-rule bg-paper-alt/50 text-xs text-ink-muted">
                  <th className="px-4 py-3 font-medium">Language</th>
                  <th className="px-4 py-3 font-medium">Level</th>
                  <th className="px-4 py-3 font-medium text-right">Lessons</th>
                  <th className="px-4 py-3 font-medium text-right">Best WPM</th>
                  <th className="px-4 py-3 font-medium text-right">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule/70">
                {LANGUAGES.slice(0, 8).map((lang) => {
                  const rec = stats.byLang[lang.id];
                  return (
                    <tr
                      key={lang.id}
                      className="transition-colors hover:bg-parchment/70"
                    >
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => onSelectLanguage(lang.id)}
                          className="font-medium text-ink hover:text-gold-deep cursor-pointer"
                        >
                          {lang.name}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-ink-muted">{lang.difficulty}</td>
                      <td className="px-4 py-3 text-right font-code text-ink-muted tabular-nums">
                        {getCachedLessonCount(lang.id)}
                      </td>
                      <td className="px-4 py-3 text-right font-code text-ink tabular-nums">
                        {rec ? rec.bestWpm : '—'}
                      </td>
                      <td className="px-4 py-3 text-right font-code text-ink-muted tabular-nums">
                        {rec ? `${rec.avgAcc}%` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Recent Sessions */}
        <div className="lg:col-span-5">
          <div className="flex items-baseline justify-between border-b border-rule pb-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Recent Sessions
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Saved automatically in this browser.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="text-sm text-gold-deep hover:text-ink underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
            >
              Full Ledger
            </button>
          </div>

          <div className="paper-sheet mt-5 rounded-sm">
            {stats.recent.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="font-display text-lg text-ink">
                  Your ledger is awaiting its first entry.
                </p>
                <p className="mt-2 text-sm text-ink-muted">
                  Complete any coding drill or symbol exercise to record your
                  speed, accuracy, and daily streak here.
                </p>
                <button
                  type="button"
                  onClick={onStartPracticing}
                  className="mt-5 inline-flex items-center gap-2 rounded-sm border border-gold-deep bg-parchment px-4 py-2 text-sm font-medium text-ink hover:bg-ink hover:text-paper transition-colors cursor-pointer"
                >
                  Begin First Exercise
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-rule/70">
                {stats.recent.map((session) => {
                  const langLabel =
                    session.language === 'symbols'
                      ? 'Symbols'
                      : session.language === 'custom'
                      ? 'Custom'
                      : LANGUAGE_MAP[session.language]?.name ?? session.language;
                  return (
                    <li
                      key={session.id}
                      className="flex items-center justify-between gap-4 px-5 py-4"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">
                          {session.exerciseTitle}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {langLabel} · {session.difficulty} · {formatDuration(session.durationSeconds)}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-code text-sm font-semibold text-ink tabular-nums">
                          {session.wpm} WPM
                        </p>
                        <p className="font-code text-xs text-ink-muted tabular-nums">
                          {session.accuracy}%
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
