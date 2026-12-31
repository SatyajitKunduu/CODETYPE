import type { Difficulty, LanguageId, Lesson, LessonDifficultyLabel } from '../../types';

/** Compact tuple: [title, topic, objective, code] */
export type LessonTuple = readonly [string, string, string, string];

export const CHAPTER_DEFINITIONS: ReadonlyArray<{
  chapter: number;
  title: string;
  rangeLabel: string;
  difficultyLabel: LessonDifficultyLabel;
  difficulty: Difficulty;
}> = [
  {
    chapter: 1,
    title: 'Foundations',
    rangeLabel: '001–025',
    difficultyLabel: 'Beginner',
    difficulty: 'Beginner',
  },
  {
    chapter: 2,
    title: 'Core Structures',
    rangeLabel: '026–050',
    difficultyLabel: 'Elementary to Intermediate',
    difficulty: 'Intermediate',
  },
  {
    chapter: 3,
    title: 'Idioms & Patterns',
    rangeLabel: '051–075',
    difficultyLabel: 'Intermediate to Advanced',
    difficulty: 'Intermediate',
  },
  {
    chapter: 4,
    title: 'Mastery & Systems',
    rangeLabel: '076–100',
    difficultyLabel: 'Advanced',
    difficulty: 'Advanced',
  },
];

export function buildLessons(language: LanguageId, tuples: readonly LessonTuple[]): Lesson[] {
  return tuples.map(([title, topic, objective, code], idx) => {
    const order = idx + 1;
    const chapterIndex = Math.min(3, Math.floor(idx / 25));
    const isExtended = idx >= 100;
    const def = isExtended
      ? {
          chapter: 5 + Math.floor((idx - 100) / 25),
          title: 'Extended Mastery',
          difficultyLabel: 'Advanced' as LessonDifficultyLabel,
          difficulty: 'Advanced' as Difficulty,
        }
      : CHAPTER_DEFINITIONS[chapterIndex];

    const recommendedWpm = isExtended
      ? 58
      : chapterIndex === 0
      ? 26 + Math.floor((idx % 25) / 3)
      : chapterIndex === 1
      ? 35 + Math.floor((idx % 25) / 4)
      : chapterIndex === 2
      ? 42 + Math.floor((idx % 25) / 4)
      : 50 + Math.floor((idx % 25) / 4);

    const recommendedAccuracy = chapterIndex === 0 ? 94 : chapterIndex === 1 ? 95 : chapterIndex === 2 ? 96 : 97;
    const cleanCode = code.trimEnd();
    const codeLength = cleanCode.length;
    const lineCount = cleanCode.split('\n').length;
    const estimatedSeconds = Math.max(
      15,
      Math.round((codeLength / 5) / (recommendedWpm / 60))
    );

    return {
      id: `${language}-${String(order).padStart(3, '0')}`,
      number: String(order).padStart(3, '0'),
      numericOrder: order,
      title,
      language,
      difficulty: def.difficulty,
      difficultyLabel: def.difficultyLabel,
      chapter: def.chapter,
      chapterTitle: def.title,
      topic,
      objective,
      code: cleanCode,
      codeLength,
      lineCount,
      estimatedSeconds,
      recommendedWpm,
      recommendedAccuracy,
    };
  });
}
