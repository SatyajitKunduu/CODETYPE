import type { Exercise, LanguageId, Lesson, LessonMeta } from '../../types';
import { loadExtraLessonsForLanguage } from '../../utils/storage';

const LESSON_LOADERS: Record<LanguageId, () => Promise<Lesson[]>> = {
  c: async () => (await import('./c')).C_LESSONS,
  cpp: async () => (await import('./cpp')).CPP_LESSONS,
  python: async () => (await import('./python')).PYTHON_LESSONS,
  java: async () => (await import('./java')).JAVA_LESSONS,
  javascript: async () => (await import('./javascript')).JAVASCRIPT_LESSONS,
  typescript: async () => (await import('./typescript')).TYPESCRIPT_LESSONS,
  html: async () => (await import('./html')).HTML_LESSONS,
  css: async () => (await import('./css')).CSS_LESSONS,
  sql: async () => (await import('./sql')).SQL_LESSONS,
  php: async () => (await import('./php')).PHP_LESSONS,
  csharp: async () => (await import('./csharp')).CSHARP_LESSONS,
};

/**
 * Verified minimum counts matching each language module.
 * Enforced by src/utils/lessonLibrary.test.ts so counts can never drift from real content.
 */
export const LESSON_LIBRARY_COUNTS: Record<LanguageId, number> = {
  c: 100,
  cpp: 100,
  python: 100,
  java: 100,
  javascript: 100,
  typescript: 100,
  html: 100,
  css: 100,
  sql: 100,
  php: 100,
  csharp: 100,
};

export const ALL_LESSON_LANGUAGES: readonly LanguageId[] = [
  'c',
  'cpp',
  'python',
  'java',
  'javascript',
  'typescript',
  'html',
  'css',
  'sql',
  'php',
  'csharp',
];

const lessonCache = new Map<LanguageId, Lesson[]>();
const extraPackRegistry = new Map<LanguageId, Lesson[]>();

export function getTotalBaseLessonCount(): number {
  return ALL_LESSON_LANGUAGES.reduce((acc, id) => acc + LESSON_LIBRARY_COUNTS[id], 0);
}

/**
 * Merge base lessons with any future appended lesson packs.
 * Never overwrites existing base IDs (001–100) or alters completion records.
 */
export function mergeExtendedLessons(base: Lesson[], extra: Lesson[]): Lesson[] {
  if (extra.length === 0) return base;
  const existingIds = new Set(base.map((l) => l.id));
  const additions = extra.filter((l) => !existingIds.has(l.id));
  return additions.length > 0 ? [...base, ...additions] : base;
}

/**
 * Register additional lesson packs in memory for future expansion beyond lesson 100.
 */
export function registerExtraLessons(language: LanguageId, lessons: Lesson[]): void {
  const prev = extraPackRegistry.get(language) ?? [];
  const merged = mergeExtendedLessons(prev, lessons);
  extraPackRegistry.set(language, merged);
  lessonCache.delete(language);
}

/**
 * Lazily load a single language's complete lessons on demand and cache in memory.
 */
export async function loadLanguageLessons(language: LanguageId): Promise<Lesson[]> {
  const cached = lessonCache.get(language);
  if (cached) return cached;

  const base = await LESSON_LOADERS[language]();
  const storedExtra =
    typeof window !== 'undefined' ? loadExtraLessonsForLanguage(language) : [];
  const registeredExtra = extraPackRegistry.get(language) ?? [];
  const combined = mergeExtendedLessons(
    mergeExtendedLessons(base, registeredExtra),
    storedExtra
  );
  lessonCache.set(language, combined);
  return combined;
}

export async function loadLanguageLessonMeta(language: LanguageId): Promise<LessonMeta[]> {
  const lessons = await loadLanguageLessons(language);
  return lessons.map(({ code: _code, ...meta }) => meta);
}

export async function loadLessonById(
  language: LanguageId,
  lessonId: string
): Promise<Lesson | null> {
  const lessons = await loadLanguageLessons(language);
  return lessons.find((l) => l.id === lessonId) ?? null;
}

export async function getNextLessonFor(
  language: LanguageId,
  currentId: string
): Promise<Lesson | null> {
  const lessons = await loadLanguageLessons(language);
  if (lessons.length === 0) return null;
  const idx = lessons.findIndex((l) => l.id === currentId);
  if (idx === -1) return lessons[0];
  return lessons[(idx + 1) % lessons.length];
}

export function getCachedLessonCount(language: LanguageId): number {
  const cached = lessonCache.get(language);
  if (cached) return cached.length;
  const storedExtra =
    typeof window !== 'undefined' ? loadExtraLessonsForLanguage(language).length : 0;
  return LESSON_LIBRARY_COUNTS[language] + storedExtra;
}

/**
 * Warm all language chunks into browser/service-worker cache for guaranteed offline access.
 */
export async function preloadAllLessonsOffline(): Promise<number> {
  const loaded = await Promise.all(ALL_LESSON_LANGUAGES.map((l) => loadLanguageLessons(l)));
  return loaded.reduce((sum, arr) => sum + arr.length, 0);
}

export function lessonToExercise(lesson: Lesson): Exercise {
  return {
    id: lesson.id,
    number: lesson.number,
    language: lesson.language,
    title: lesson.title,
    category: `Chapter ${lesson.chapter} · ${lesson.topic}`,
    difficulty: lesson.difficulty,
    difficultyLabel: lesson.difficultyLabel,
    chapter: lesson.chapter,
    chapterTitle: lesson.chapterTitle,
    topic: lesson.topic,
    objective: lesson.objective,
    recommendedWpm: lesson.recommendedWpm,
    recommendedAccuracy: lesson.recommendedAccuracy,
    estimatedSeconds: lesson.estimatedSeconds,
    description: lesson.objective,
    code: lesson.code,
    codeLength: lesson.codeLength ?? lesson.code.length,
    lineCount: lesson.lineCount ?? lesson.code.split('\n').length,
    isLesson: true,
  };
}
