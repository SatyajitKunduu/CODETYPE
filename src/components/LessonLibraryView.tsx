import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Download,
  Search,
} from 'lucide-react';
import type {
  Difficulty,
  LanguageId,
  Lesson,
  LessonMeta,
  StoredProgress,
} from '../types';
import { LANGUAGES, LANGUAGE_MAP } from '../data/languages';
import {
  LESSON_LIBRARY_COUNTS,
  loadLanguageLessonMeta,
  loadLessonById,
  preloadAllLessonsOffline,
} from '../data/lessons';
import {
  computeLanguageLessonStats,
  filterLessonMeta,
  groupLessonsByChapter,
  type LessonStatusFilter,
} from '../utils/lessonLibrary';
import { formatDuration } from '../utils/typingEngine';

interface LessonLibraryViewProps {
  language: LanguageId;
  progress: StoredProgress;
  onChangeLanguage: (language: LanguageId) => void;
  onOpenLesson: (lesson: Lesson) => void;
  onBackToLanguages: () => void;
}

const DIFFICULTY_TABS: Array<'All' | Difficulty> = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

const STATUS_TABS: LessonStatusFilter[] = ['All', 'Remaining', 'Completed'];

export const LessonLibraryView: React.FC<LessonLibraryViewProps> = ({
  language,
  progress,
  onChangeLanguage,
  onOpenLesson,
  onBackToLanguages,
}) => {
  const [lessonsMeta, setLessonsMeta] = useState<LessonMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | Difficulty>('All');
  const [statusFilter, setStatusFilter] = useState<LessonStatusFilter>('All');
  const [chapterFilter, setChapterFilter] = useState<'All' | number>('All');
  const [query, setQuery] = useState('');
  const [collapsedChapters, setCollapsedChapters] = useState<Record<number, boolean>>({});
  const [offlineState, setOfflineState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [offlineCount, setOfflineCount] = useState<number | null>(null);

  const langMeta = LANGUAGE_MAP[language];
  const completedMap = progress.completedLessons ?? {};

  // Load ONLY the selected language's lightweight metadata on demand
  useEffect(() => {
    let active = true;
    setLoading(true);
    setChapterFilter('All');
    setCollapsedChapters({});
    loadLanguageLessonMeta(language)
      .then((list) => {
        if (!active) return;
        setLessonsMeta(list);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLessonsMeta([]);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [language]);

  const stats = useMemo(
    () => computeLanguageLessonStats(lessonsMeta, completedMap),
    [lessonsMeta, completedMap]
  );

  const allChapters = useMemo(
    () => groupLessonsByChapter(lessonsMeta, completedMap),
    [lessonsMeta, completedMap]
  );

  const filteredLessons = useMemo(
    () =>
      filterLessonMeta(lessonsMeta, completedMap, {
        difficulty: difficultyFilter,
        chapter: chapterFilter,
        status: statusFilter,
        query,
      }),
    [lessonsMeta, completedMap, difficultyFilter, chapterFilter, statusFilter, query]
  );

  const visibleGroups = useMemo(
    () => groupLessonsByChapter(filteredLessons, completedMap),
    [filteredLessons, completedMap]
  );

  const handleLaunch = async (lessonId: string) => {
    setOpeningId(lessonId);
    try {
      const fullLesson = await loadLessonById(language, lessonId);
      if (fullLesson) {
        onOpenLesson(fullLesson);
      }
    } finally {
      setOpeningId(null);
    }
  };

  const handleSaveOffline = async () => {
    if (offlineState === 'saving') return;
    setOfflineState('saving');
    try {
      const total = await preloadAllLessonsOffline();
      setOfflineCount(total);
      setOfflineState('saved');
    } catch {
      setOfflineState('idle');
    }
  };

  const toggleChapter = (chapter: number) => {
    setCollapsedChapters((prev) => ({
      ...prev,
      [chapter]: !prev[chapter],
    }));
  };

  const hasFilters =
    difficultyFilter !== 'All' ||
    statusFilter !== 'All' ||
    chapterFilter !== 'All' ||
    query.trim().length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Header row */}
      <div className="flex flex-col gap-4 border-b border-rule pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
            <button
              type="button"
              onClick={onBackToLanguages}
              className="inline-flex items-center gap-1.5 hover:text-ink cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All Languages
            </button>
            <span aria-hidden="true">·</span>
            <span>Chapter-Based Lesson Library</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
            {langMeta.name} Lessons
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted sm:text-base">
            {loading
              ? `Loading ${LESSON_LIBRARY_COUNTS[language]} structured lessons...`
              : `${stats.total} distinct lessons organized across ${allChapters.length} progressive chapters. Lesson code loads on demand when you begin.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="sr-only" htmlFor="lesson-lang-select">
            Switch programming language
          </label>
          <select
            id="lesson-lang-select"
            value={language}
            onChange={(e) => onChangeLanguage(e.target.value as LanguageId)}
            className="rounded-sm border border-rule bg-paper px-3 py-2 text-sm text-ink focus:border-gold-deep focus:outline-none cursor-pointer"
          >
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} ({LESSON_LIBRARY_COUNTS[l.id]})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleSaveOffline}
            disabled={offlineState === 'saving'}
            className="inline-flex items-center gap-1.5 rounded-sm border border-rule bg-paper px-3.5 py-2 text-xs font-medium text-ink hover:border-gold-deep transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
            {offlineState === 'saving'
              ? 'Caching...'
              : offlineState === 'saved'
              ? `Offline Ready (${offlineCount ?? 1100})`
              : 'Save All Offline'}
          </button>
        </div>
      </div>

      {/* Summary Metrics Strip */}
      <section
        aria-label={`${langMeta.name} lesson completion summary`}
        className="paper-sheet mt-6 rounded-sm"
      >
        <div className="grid grid-cols-2 divide-y divide-rule sm:grid-cols-4 sm:divide-y-0 sm:divide-x">
          <div className="px-5 py-4">
            <p className="text-xs text-ink-muted">Total Lessons</p>
            <p className="mt-1 font-code text-2xl font-semibold text-ink tabular-nums">
              {loading ? LESSON_LIBRARY_COUNTS[language] : stats.total}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs text-ink-muted">Completed</p>
            <p className="mt-1 font-code text-2xl font-semibold text-success-ink tabular-nums">
              {stats.completed}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs text-ink-muted">Remaining</p>
            <p className="mt-1 font-code text-2xl font-semibold text-ink tabular-nums">
              {loading ? LESSON_LIBRARY_COUNTS[language] : stats.remaining}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs text-ink-muted">Progress</p>
            <p className="mt-1 font-code text-2xl font-semibold text-gold-deep tabular-nums">
              {stats.percentComplete}%
            </p>
          </div>
        </div>
        <div className="border-t border-rule px-5 py-3">
          <div className="h-2 w-full overflow-hidden border border-rule bg-paper-alt">
            <div
              className="h-full bg-gold-deep transition-all duration-300"
              style={{ width: `${stats.percentComplete}%` }}
            />
          </div>
        </div>
      </section>

      {/* Chapter Quick Jump Tabs */}
      {!loading && allChapters.length > 0 && (
        <div
          className="mt-6 flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter by chapter"
        >
          <button
            type="button"
            role="tab"
            aria-selected={chapterFilter === 'All'}
            onClick={() => setChapterFilter('All')}
            className={`rounded-sm border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              chapterFilter === 'All'
                ? 'border-gold-deep bg-ink text-paper'
                : 'border-rule bg-paper text-ink-muted hover:text-ink hover:border-gold'
            }`}
          >
            All Chapters ({stats.total})
          </button>
          {allChapters.map((ch) => {
            const active = chapterFilter === ch.chapter;
            return (
              <button
                key={ch.chapter}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setChapterFilter(ch.chapter)}
                className={`rounded-sm border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  active
                    ? 'border-gold-deep bg-ink text-paper'
                    : 'border-rule bg-paper text-ink-muted hover:text-ink hover:border-gold'
                }`}
              >
                Ch. {ch.chapter}: {ch.title} ({ch.completed}/{ch.total})
              </button>
            );
          })}
        </div>
      )}

      {/* Search, Difficulty, and Completion Status Controls */}
      <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex items-center gap-1 rounded-sm border border-rule bg-paper-alt/60 p-1"
            role="tablist"
            aria-label="Filter lessons by difficulty"
          >
            {DIFFICULTY_TABS.map((diff) => {
              const active = difficultyFilter === diff;
              return (
                <button
                  key={diff}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setDifficultyFilter(diff)}
                  className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'border border-rule bg-paper text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {diff}
                </button>
              );
            })}
          </div>

          <div
            className="inline-flex items-center gap-1 rounded-sm border border-rule bg-paper-alt/60 p-1"
            role="tablist"
            aria-label="Filter lessons by completion status"
          >
            {STATUS_TABS.map((st) => {
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'border border-rule bg-paper text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search lesson title or topic..."
            aria-label="Search lesson title"
            className="w-full rounded-sm border border-rule bg-paper py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-gold-deep focus:outline-none"
          />
        </div>
      </div>

      {/* Lesson Chapters List */}
      {loading ? (
        <div className="paper-sheet mt-6 rounded-sm p-10 text-center text-sm text-ink-muted">
          Preparing {langMeta.name} lesson index...
        </div>
      ) : visibleGroups.length === 0 ? (
        <div className="paper-sheet mt-6 rounded-sm p-10 text-center">
          <p className="font-display text-xl text-ink">No matching lessons found.</p>
          <p className="mt-2 text-sm text-ink-muted">
            Adjust your difficulty, chapter, completion status, or title search filter.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setDifficultyFilter('All');
                setStatusFilter('All');
                setChapterFilter('All');
                setQuery('');
              }}
              className="mt-4 rounded-sm border border-rule bg-parchment px-4 py-2 text-sm text-ink hover:border-gold-deep cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {visibleGroups.map((group) => {
            const isCollapsed = Boolean(collapsedChapters[group.chapter]);
            return (
              <section key={group.chapter} className="paper-sheet overflow-hidden rounded-sm">
                <button
                  type="button"
                  onClick={() => toggleChapter(group.chapter)}
                  aria-expanded={!isCollapsed}
                  className="flex w-full items-center justify-between gap-4 border-b border-rule bg-paper-alt/50 px-5 py-4 text-left hover:bg-paper-alt/80 transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.14em] text-gold-deep uppercase">
                      Chapter {group.chapter} · {group.difficultyLabel}
                    </p>
                    <h2 className="mt-0.5 font-display text-xl font-semibold text-ink">
                      {group.title}
                    </h2>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="font-code text-xs text-ink-muted tabular-nums">
                      {group.completed} / {group.total} completed
                    </span>
                    {isCollapsed ? (
                      <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                    ) : (
                      <ChevronUp className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                    )}
                  </div>
                </button>

                {!isCollapsed && (
                  <ul className="divide-y divide-rule/70">
                    {group.lessons.map((lesson) => {
                      const completion = completedMap[lesson.id];
                      const isDone = Boolean(completion);
                      const isOpening = openingId === lesson.id;
                      return (
                        <li
                          key={lesson.id}
                          className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-parchment/50 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex min-w-0 items-start gap-3.5">
                            <div className="mt-0.5 shrink-0">
                              {isDone ? (
                                <CheckCircle2
                                  className="h-5 w-5 text-success-ink"
                                  aria-label="Completed"
                                />
                              ) : (
                                <Circle
                                  className="h-5 w-5 text-rule"
                                  aria-label="Not started"
                                />
                              )}
                            </div>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                                <span className="font-code text-xs font-semibold text-gold-deep tabular-nums">
                                  #{lesson.number}
                                </span>
                                <h3 className="font-display text-base font-semibold text-ink">
                                  {lesson.title}
                                </h3>
                                <span className="text-xs text-ink-muted">
                                  · {lesson.topic}
                                </span>
                              </div>
                              <p className="mt-0.5 text-sm text-ink-muted">
                                {lesson.objective}
                              </p>
                              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted tabular-nums">
                                <span>{lesson.difficultyLabel}</span>
                                {typeof lesson.lineCount === 'number' && typeof lesson.codeLength === 'number' && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>
                                      {lesson.lineCount} {lesson.lineCount === 1 ? 'line' : 'lines'} · {lesson.codeLength} chars
                                    </span>
                                  </>
                                )}
                                <span aria-hidden="true">·</span>
                                <span>~{formatDuration(lesson.estimatedSeconds)}</span>
                                <span aria-hidden="true">·</span>
                                <span>Target {lesson.recommendedWpm} WPM</span>
                                <span aria-hidden="true">·</span>
                                <span>{lesson.recommendedAccuracy}% acc</span>
                                {completion && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-medium text-success-ink">
                                      Best {completion.bestWpm} WPM ({completion.bestAccuracy}%)
                                      {typeof completion.lastMistakes === 'number' &&
                                        ` · ${completion.lastMistakes} err`}
                                      {typeof completion.lastDurationSeconds === 'number' &&
                                        ` · ${formatDuration(completion.lastDurationSeconds)}`}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-end sm:shrink-0">
                            <button
                              type="button"
                              onClick={() => handleLaunch(lesson.id)}
                              disabled={isOpening}
                              className={`inline-flex items-center gap-1.5 rounded-sm px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 ${
                                isDone
                                  ? 'border border-rule bg-paper text-ink hover:border-gold-deep'
                                  : 'bg-ink text-paper hover:bg-gold-deep'
                              }`}
                            >
                              {isOpening
                                ? 'Loading...'
                                : isDone
                                ? 'Practice Again'
                                : 'Start Lesson'}
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
