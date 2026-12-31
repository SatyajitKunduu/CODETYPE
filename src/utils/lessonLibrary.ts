import type {
  Difficulty,
  LessonCompletion,
  LessonDifficultyLabel,
  LessonMeta,
  TypingSession,
} from '../types';

export type LessonStatusFilter = 'All' | 'Remaining' | 'Completed';

export interface LessonLibraryFilterOptions {
  difficulty: 'All' | Difficulty;
  chapter: 'All' | number;
  status: LessonStatusFilter;
  query: string;
}

export interface ChapterGroup {
  chapter: number;
  title: string;
  difficultyLabel: string;
  total: number;
  completed: number;
  lessons: LessonMeta[];
}

export interface LanguageLessonStats {
  total: number;
  completed: number;
  remaining: number;
  percentComplete: number;
}

export interface DifficultyProgressionStat {
  tierKey: LessonDifficultyLabel;
  shortLabel: string;
  completedLessons: number;
  runs: number;
  avgWpm: number;
  avgAccuracy: number;
  avgCodeLength: number;
  avgMistakes: number;
  totalCharsTyped: number;
  avgDurationSeconds: number;
}

const PROGRESSION_TIERS: ReadonlyArray<{
  key: LessonDifficultyLabel;
  shortLabel: string;
}> = [
  { key: 'Beginner', shortLabel: 'Level 1 · Beginner' },
  { key: 'Elementary to Intermediate', shortLabel: 'Level 2 · Elementary' },
  { key: 'Intermediate to Advanced', shortLabel: 'Level 3 · Intermediate' },
  { key: 'Advanced', shortLabel: 'Level 4 · Advanced' },
];

function resolveTierFromSession(session: TypingSession): LessonDifficultyLabel {
  if (session.difficultyLabel) return session.difficultyLabel;
  const codeLen = session.codeLength ?? session.correctChars + session.incorrectChars;
  if (session.difficulty === 'Beginner') return 'Beginner';
  if (session.difficulty === 'Advanced') return 'Advanced';
  return codeLen >= 250 ? 'Intermediate to Advanced' : 'Elementary to Intermediate';
}

function resolveTierFromCompletion(comp: LessonCompletion): LessonDifficultyLabel {
  if (comp.difficultyLabel) return comp.difficultyLabel;
  const lessonNumMatch = /-(\d{3})$/.exec(comp.lessonId);
  if (lessonNumMatch) {
    const n = Number.parseInt(lessonNumMatch[1], 10);
    if (n <= 25) return 'Beginner';
    if (n <= 50) return 'Elementary to Intermediate';
    if (n <= 75) return 'Intermediate to Advanced';
    return 'Advanced';
  }
  if (comp.difficulty === 'Beginner') return 'Beginner';
  if (comp.difficulty === 'Advanced') return 'Advanced';
  return 'Elementary to Intermediate';
}

export function computeDifficultyProgressionStats(
  sessions: readonly TypingSession[],
  completedMap: Record<string, LessonCompletion> | undefined
): DifficultyProgressionStat[] {
  const map = completedMap ?? {};
  const completedCounts = new Map<LessonDifficultyLabel, number>();
  for (const comp of Object.values(map)) {
    const tier = resolveTierFromCompletion(comp);
    completedCounts.set(tier, (completedCounts.get(tier) ?? 0) + 1);
  }

  return PROGRESSION_TIERS.map(({ key, shortLabel }) => {
    const matching = sessions.filter((s) => resolveTierFromSession(s) === key);
    const runs = matching.length;
    if (runs === 0) {
      return {
        tierKey: key,
        shortLabel,
        completedLessons: completedCounts.get(key) ?? 0,
        runs: 0,
        avgWpm: 0,
        avgAccuracy: 0,
        avgCodeLength: 0,
        avgMistakes: 0,
        totalCharsTyped: 0,
        avgDurationSeconds: 0,
      };
    }

    const totalWpm = matching.reduce((sum, s) => sum + s.wpm, 0);
    const totalAcc = matching.reduce((sum, s) => sum + s.accuracy, 0);
    const totalLen = matching.reduce(
      (sum, s) => sum + (s.codeLength ?? s.correctChars + s.incorrectChars),
      0
    );
    const totalMistakes = matching.reduce((sum, s) => sum + s.errors, 0);
    const totalCharsTyped = matching.reduce(
      (sum, s) => sum + (s.totalCharsTyped ?? s.totalKeystrokes),
      0
    );
    const totalDuration = matching.reduce((sum, s) => sum + s.durationSeconds, 0);

    return {
      tierKey: key,
      shortLabel,
      completedLessons: completedCounts.get(key) ?? 0,
      runs,
      avgWpm: Math.round(totalWpm / runs),
      avgAccuracy: Math.round((totalAcc / runs) * 10) / 10,
      avgCodeLength: Math.round(totalLen / runs),
      avgMistakes: Math.round((totalMistakes / runs) * 10) / 10,
      totalCharsTyped,
      avgDurationSeconds: Math.round(totalDuration / runs),
    };
  });
}

export function computeLanguageLessonStats(
  lessons: readonly Pick<LessonMeta, 'id'>[],
  completedMap: Record<string, LessonCompletion> | undefined
): LanguageLessonStats {
  const total = lessons.length;
  const map = completedMap ?? {};
  let completed = 0;
  for (const lesson of lessons) {
    if (map[lesson.id]) completed++;
  }
  const remaining = Math.max(0, total - completed);
  const percentComplete = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { total, completed, remaining, percentComplete };
}

export function filterLessonMeta(
  lessons: readonly LessonMeta[],
  completedMap: Record<string, LessonCompletion> | undefined,
  options: LessonLibraryFilterOptions
): LessonMeta[] {
  const q = options.query.trim().toLowerCase();
  const map = completedMap ?? {};

  return lessons.filter((lesson) => {
    if (options.difficulty !== 'All' && lesson.difficulty !== options.difficulty) {
      return false;
    }
    if (options.chapter !== 'All' && lesson.chapter !== options.chapter) {
      return false;
    }
    const isDone = Boolean(map[lesson.id]);
    if (options.status === 'Completed' && !isDone) return false;
    if (options.status === 'Remaining' && isDone) return false;
    if (q) {
      const hay = `${lesson.number} ${lesson.title} ${lesson.topic} ${lesson.objective}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function groupLessonsByChapter(
  lessons: readonly LessonMeta[],
  completedMap: Record<string, LessonCompletion> | undefined
): ChapterGroup[] {
  const map = completedMap ?? {};
  const buckets = new Map<number, ChapterGroup>();

  for (const lesson of lessons) {
    let group = buckets.get(lesson.chapter);
    if (!group) {
      group = {
        chapter: lesson.chapter,
        title: lesson.chapterTitle,
        difficultyLabel: lesson.difficultyLabel,
        total: 0,
        completed: 0,
        lessons: [],
      };
      buckets.set(lesson.chapter, group);
    }
    group.lessons.push(lesson);
    group.total += 1;
    if (map[lesson.id]) group.completed += 1;
  }

  return [...buckets.values()].sort((a, b) => a.chapter - b.chapter);
}

export function normalizeCodeForDedup(code: string): string {
  return code
    .replace(/\r\n/g, '\n')
    .replace(/\s+/g, ' ')
    .trim();
}
