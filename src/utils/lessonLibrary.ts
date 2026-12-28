import type { Difficulty, LessonCompletion, LessonMeta } from '../types';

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
