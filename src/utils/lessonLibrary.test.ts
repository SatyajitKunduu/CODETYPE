import test from 'node:test';
import assert from 'node:assert/strict';
import type { LanguageId, Lesson, TypingSession } from '../types';
import {
  ALL_LESSON_LANGUAGES,
  LESSON_LIBRARY_COUNTS,
  loadLanguageLessons,
  mergeExtendedLessons,
} from '../data/lessons/index';
import {
  computeDifficultyProgressionStats,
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

test('All 11 languages exhibit strict progressive code length and line count growth across Levels 1-4', async () => {
  const all = await loadAll();
  const avg = (nums: number[]) => nums.reduce((a, b) => a + b, 0) / nums.length;

  for (const lang of ALL_LESSON_LANGUAGES) {
    const list = all[lang].slice(0, 100);
    const l1 = list.slice(0, 25);
    const l2 = list.slice(25, 50);
    const l3 = list.slice(50, 75);
    const l4 = list.slice(75, 100);

    const lenMeans = [l1, l2, l3, l4].map((band) => avg(band.map((l) => l.codeLength ?? l.code.length)));
    const lineMeans = [l1, l2, l3, l4].map((band) => avg(band.map((l) => l.lineCount ?? l.code.split('\n').length)));

    assert.ok(
      lenMeans[0] < lenMeans[1] && lenMeans[1] < lenMeans[2] && lenMeans[2] < lenMeans[3],
      `${lang} avg code length not strictly increasing: ${lenMeans.map((n) => Math.round(n)).join(' -> ')}`
    );
    assert.ok(
      lineMeans[0] < lineMeans[1] && lineMeans[1] < lineMeans[2] && lineMeans[2] < lineMeans[3],
      `${lang} avg line count not strictly increasing: ${lineMeans.map((n) => n.toFixed(1)).join(' -> ')}`
    );
    assert.ok(
      (l1[0].codeLength ?? l1[0].code.length) <= 85,
      `${lang} #001 should start short, got ${l1[0].code.length}`
    );
    assert.ok(
      lenMeans[3] >= 480,
      `${lang} Level 4 avg chars should be >= 480, got ${Math.round(lenMeans[3])}`
    );
    assert.ok(
      Math.max(...l4.map((l) => l.codeLength ?? l.code.length)) >= 650,
      `${lang} Level 4 max chars should be >= 650`
    );
  }
});

test('computeDifficultyProgressionStats aggregates sessions and completions accurately by tier', () => {
  const base: Omit<TypingSession, 'id' | 'exerciseId' | 'exerciseTitle' | 'difficulty' | 'difficultyLabel' | 'wpm' | 'accuracy' | 'errors' | 'codeLength' | 'totalCharsTyped' | 'durationSeconds'> = {
    timestamp: '2026-12-30T10:00:00.000Z',
    dateKey: '2026-12-30',
    language: 'python',
    mode: 'beginner',
    cpm: 250,
    correctChars: 50,
    incorrectChars: 2,
    totalKeystrokes: 52,
    wordsTyped: 10,
    symbolBreakdown: {},
    timeline: [],
  };

  const sessions: TypingSession[] = [
    {
      ...base,
      id: 's1',
      exerciseId: 'python-001',
      exerciseTitle: 'Hello Print',
      difficulty: 'Beginner',
      difficultyLabel: 'Beginner',
      wpm: 50,
      accuracy: 98,
      errors: 1,
      codeLength: 25,
      totalCharsTyped: 26,
      durationSeconds: 12,
    },
    {
      ...base,
      id: 's2',
      exerciseId: 'python-080',
      exerciseTitle: 'LRU Cache',
      difficulty: 'Advanced',
      difficultyLabel: 'Advanced',
      wpm: 42,
      accuracy: 95,
      errors: 6,
      codeLength: 640,
      totalCharsTyped: 650,
      durationSeconds: 180,
    },
  ];

  const completed = {
    'python-001': {
      lessonId: 'python-001',
      language: 'python' as const,
      completedAt: '2026-12-30T10:00:00.000Z',
      bestWpm: 50,
      bestAccuracy: 98,
      attempts: 1,
      difficulty: 'Beginner' as const,
      difficultyLabel: 'Beginner' as const,
      codeLength: 25,
    },
  };

  const rows = computeDifficultyProgressionStats(sessions, completed);
  assert.equal(rows.length, 4);
  assert.equal(rows[0].completedLessons, 1);
  assert.equal(rows[0].avgWpm, 50);
  assert.equal(rows[0].avgCodeLength, 25);
  assert.equal(rows[0].totalCharsTyped, 26);
  assert.equal(rows[1].runs, 0);
  assert.equal(rows[3].runs, 1);
  assert.equal(rows[3].avgCodeLength, 640);
  assert.equal(rows[3].avgMistakes, 6);
  assert.equal(rows[3].avgDurationSeconds, 180);
});
