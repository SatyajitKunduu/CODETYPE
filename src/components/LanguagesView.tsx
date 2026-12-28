import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { Difficulty, LanguageId, StoredProgress } from '../types';
import { LANGUAGES } from '../data/languages';
import { getCachedLessonCount, getTotalBaseLessonCount } from '../data/lessons';

interface LanguagesViewProps {
  progress: StoredProgress;
  onSelectLanguage: (language: LanguageId) => void;
}

const DIFFICULTY_FILTERS: Array<'All' | Difficulty> = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

export const LanguagesView: React.FC<LanguagesViewProps> = ({
  progress,
  onSelectLanguage,
}) => {
  const [filter, setFilter] = useState<'All' | Difficulty>('All');
  const [query, setQuery] = useState('');

  const bestWpmMap = useMemo(() => {
    const map: Partial<Record<LanguageId, number>> = {};
    for (const session of progress.sessions) {
      if (session.language === 'symbols' || session.language === 'custom') continue;
      const cur = map[session.language] ?? 0;
      if (session.wpm > cur) {
        map[session.language] = session.wpm;
      }
    }
    return map;
  }, [progress.sessions]);

  const completedCounts = useMemo(() => {
    const map: Partial<Record<LanguageId, number>> = {};
    for (const entry of Object.values(progress.completedLessons ?? {})) {
      map[entry.language] = (map[entry.language] ?? 0) + 1;
    }
    return map;
  }, [progress.completedLessons]);

  const filteredLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LANGUAGES.filter((lang) => {
      const matchesDiff = filter === 'All' || lang.difficulty === filter;
      const matchesQuery =
        !q ||
        lang.name.toLowerCase().includes(q) ||
        lang.tagline.toLowerCase().includes(q) ||
        lang.categories.some((c) => c.toLowerCase().includes(q));
      return matchesDiff && matchesQuery;
    });
  }, [filter, query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="border-b border-rule pb-6">
        <p className="text-xs font-medium tracking-[0.16em] text-ink-muted">
          Curriculum Index · {LANGUAGES.length} Languages · {getTotalBaseLessonCount().toLocaleString()}+ Lessons
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
          Choose Your Language
        </h1>
        <p className="mt-3 max-w-2xl text-base text-ink-muted">
          Each language contains 100 structured, non-duplicate lessons organized from
          Beginner foundations through Advanced systems syntax.
        </p>

        {/* Filter & Search controls */}
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-sm border border-rule bg-paper-alt/60 p-1"
            role="tablist"
            aria-label="Filter languages by difficulty"
          >
            {DIFFICULTY_FILTERS.map((level) => {
              const active = filter === level;
              return (
                <button
                  key={level}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(level)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-paper text-ink shadow-xs border border-rule'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search language or topic..."
              aria-label="Search languages"
              className="w-full rounded-sm border border-rule bg-paper py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-gold-deep focus:outline-none"
            />
          </div>
        </div>
      </div>

      {filteredLanguages.length === 0 ? (
        <div className="paper-sheet mt-8 rounded-sm p-10 text-center">
          <p className="font-display text-xl text-ink">No matching languages found.</p>
          <p className="mt-2 text-sm text-ink-muted">
            Clear your search filter to view all eleven supported languages.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('All');
              setQuery('');
            }}
            className="mt-4 rounded-sm border border-rule bg-parchment px-4 py-2 text-sm text-ink hover:border-gold-deep cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredLanguages.map((lang) => {
            const count = getCachedLessonCount(lang.id);
            const doneCount = completedCounts[lang.id] ?? 0;
            const remaining = Math.max(0, count - doneCount);
            const bestWpm = bestWpmMap[lang.id];
            return (
              <article
                key={lang.id}
                className="paper-sheet flex flex-col rounded-sm p-6 transition-colors hover:border-gold"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-sm border border-rule bg-parchment font-code text-sm font-semibold text-ink shrink-0">
                    {lang.monogram}
                  </div>
                  <span className="text-xs text-ink-muted tabular-nums text-right">
                    {count} lessons · {doneCount} done
                  </span>
                </div>

                <h2 className="mt-5 font-display text-2xl font-semibold text-ink">
                  {lang.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted flex-1">
                  {lang.tagline}
                </p>

                <p className="mt-4 text-xs text-ink-muted truncate tabular-nums">
                  {remaining} remaining · 4 chapters
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-rule pt-4">
                  <div>
                    <p className="text-xs text-ink-muted">Best Speed</p>
                    <p className={bestWpm ? 'font-code text-base font-semibold text-ink tabular-nums' : 'text-sm italic text-ink-muted'}>
                      {bestWpm ? `${bestWpm} WPM` : 'Not recorded'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectLanguage(lang.id)}
                    className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-4 py-2 text-xs font-semibold text-paper transition-colors hover:bg-gold-deep cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Browse Lessons
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
