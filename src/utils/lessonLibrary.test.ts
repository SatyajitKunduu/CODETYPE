import test from 'node:test';
import assert from 'node:assert/strict';
import type { LanguageId, Lesson } from '../types';
import {
  ALL_LESSON_LANGUAGES,
  LESSON_LIBRARY_COUNTS,
  loadLanguageLessons,
  mergeExtendedLessons,
} from '../data/lessons/index';
import {
  computeLanguageLessonStats,
  filterLessonMeta,
  groupLessonsByChapter,
  normalizeCodeForDedup,
} from './lessonLibrary';

async function loadAll(): Promise<Record<LanguageId, Lesson[]>> {
  const entries = await Promise.all(
    ALL_LESSON_LANGUAGES.map(async (lang) => [lang, await loadLanguageLessons(lang)] as const)
  );
  return Object.fromEntries(entries) as Record<LanguageId, Lesson[]>;
}

test('Every supported language has at least 100 real lessons and total >= 1100', async () => {
  const all = await loadAll();
  let total = 0;

  for (const lang of ALL_LESSON_LANGUAGES) {
    const list = all[lang];
    assert.ok(
      list.length >= 100,
      `Expected ${lang} to have >= 100 lessons, got ${list.length}`
    );
    assert.equal(
      list.length,
      LESSON_LIBRARY_COUNTS[lang],
      `LESSON_LIBRARY_COUNTS[${lang}] must match real module length`
    );
    total += list.length;
  }

  assert.ok(total >= 1100, `Expected >= 1100 total lessons, got ${total}`);
});

test('Every language follows 25/25/25/25 chapter distribution', async () => {
  const all = await loadAll();

  for (const lang of ALL_LESSON_LANGUAGES) {
    const list = all[lang].slice(0, 100);
    const band1 = list.filter((l) => l.difficultyLabel === 'Beginner');
    const band2 = list.filter((l) => l.difficultyLabel === 'Elementary to Intermediate');
    const band3 = list.filter((l) => l.difficultyLabel === 'Intermediate to Advanced');
    const band4 = list.filter((l) => l.difficultyLabel === 'Advanced');

    assert.equal(band1.length, 25, `${lang} Beginner count`);
    assert.equal(band2.length, 25, `${lang} Elementary to Intermediate count`);
    assert.equal(band3.length, 25, `${lang} Intermediate to Advanced count`);
    assert.equal(band4.length, 25, `${lang} Advanced count`);
  }
});

test('All 1100+ lessons have unique IDs, complete metadata, and non-empty code', async () => {
  const all = await loadAll();
  const seenIds = new Set<string>();

  for (const lang of ALL_LESSON_LANGUAGES) {
    const seenTitles = new Set<string>();
    for (const lesson of all[lang]) {
      assert.ok(!seenIds.has(lesson.id), `Duplicate ID: ${lesson.id}`);
      seenIds.add(lesson.id);

      assert.ok(!seenTitles.has(lesson.title.toLowerCase()), `Duplicate title in ${lang}: ${lesson.title}`);
      seenTitles.add(lesson.title.toLowerCase());

      assert.equal(lesson.language, lang);
      assert.ok(lesson.number.length >= 3, `Missing number on ${lesson.id}`);
      assert.ok(lesson.title.trim().length >= 3, `Empty title on ${lesson.id}`);
      assert.ok(lesson.topic.trim().length >= 2, `Empty topic on ${lesson.id}`);
      assert.ok(lesson.objective.trim().length >= 10, `Short objective on ${lesson.id}`);
      assert.ok(lesson.code.trim().length >= 12, `Code too short on ${lesson.id}`);
      assert.ok(lesson.estimatedSeconds >= 15, `Invalid estimatedSeconds on ${lesson.id}`);
      assert.ok(lesson.recommendedWpm >= 20, `Invalid recommendedWpm on ${lesson.id}`);
      assert.ok(lesson.recommendedAccuracy >= 90 && lesson.recommendedAccuracy <= 100, `Invalid accuracy on ${lesson.id}`);
    }
  }
});

test('No duplicate code snippets exist within any language or across the entire library', async () => {
  const all = await loadAll();
  const globalCodeMap = new Map<string, string>();

  for (const lang of ALL_LESSON_LANGUAGES) {
    for (const lesson of all[lang]) {
      const normalized = normalizeCodeForDedup(lesson.code);
      const existing = globalCodeMap.get(normalized);
      assert.equal(
        existing,
        undefined,
        `Duplicate code detected between ${existing} and ${lesson.id}`
      );
      globalCodeMap.set(normalized, lesson.id);
    }
  }
});

test('mergeExtendedLessons preserves existing lessons 001-100 without overwriting IDs', async () => {
  const py = await loadLanguageLessons('python');
  const first = py[0];
  const duplicateAttempt: Lesson = { ...first, title: 'Overwritten Fake' };
  const extraLesson: Lesson = {
    ...first,
    id: 'python-101',
    number: '101',
    numericOrder: 101,
    chapter: 5,
    chapterTitle: 'Extended Mastery',
    title: 'Extra Custom Lesson',
    code: 'print("extended lesson 101")',
  };

  const merged = mergeExtendedLessons(py, [duplicateAttempt, extraLesson]);
  assert.equal(merged.length, py.length + 1);
  assert.equal(merged[0].title, first.title);
  assert.equal(merged[merged.length - 1].id, 'python-101');
});

test('filterLessonMeta, groupLessonsByChapter, and computeLanguageLessonStats work cleanly', async () => {
  const pyMeta = (await loadLanguageLessons('python')).map(({ code: _code, ...m }) => m);
  const completed = {
    'python-001': {
      lessonId: 'python-001',
      language: 'python' as const,
      completedAt: '2026-12-27T00:00:00.000Z',
      bestWpm: 62,
      bestAccuracy: 98,
      attempts: 1,
    },
  };

  const stats = computeLanguageLessonStats(pyMeta, completed);
  assert.equal(stats.total, 100);
  assert.equal(stats.completed, 1);
  assert.equal(stats.remaining, 99);
  assert.equal(stats.percentComplete, 1);

  const filtered = filterLessonMeta(pyMeta, completed, {
    difficulty: 'All',
    chapter: 'All',
    status: 'Completed',
    query: 'hello',
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 'python-001');

  const chapters = groupLessonsByChapter(pyMeta, completed);
  assert.equal(chapters.length, 4);
  assert.equal(chapters[0].completed, 1);
  assert.equal(chapters[0].total, 25);
});
