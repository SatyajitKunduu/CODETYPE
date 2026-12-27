import type { Exercise, LanguageId, SymbolCategory } from '../types';
import { CORE_EXERCISES } from './exercisesCore';
import { WEB_EXERCISES } from './exercisesWeb';
import { SYMBOL_EXERCISES } from './symbolExercises';

export const ALL_EXERCISES: Exercise[] = [...CORE_EXERCISES, ...WEB_EXERCISES];

export function getExercisesForLanguage(language: LanguageId): Exercise[] {
  return ALL_EXERCISES.filter((ex) => ex.language === language);
}

export function getExerciseCountByLanguage(language: LanguageId): number {
  return ALL_EXERCISES.filter((ex) => ex.language === language).length;
}

export function getSymbolExercises(category?: SymbolCategory): Exercise[] {
  if (!category) return SYMBOL_EXERCISES;
  return SYMBOL_EXERCISES.filter((ex) => ex.symbolCategory === category);
}

export function findNextExercise(current: Exercise): Exercise {
  if (current.language === 'symbols') {
    const idx = SYMBOL_EXERCISES.findIndex((e) => e.id === current.id);
    return SYMBOL_EXERCISES[(idx + 1) % SYMBOL_EXERCISES.length];
  }
  if (current.language === 'custom') {
    return ALL_EXERCISES[0];
  }
  const pool = getExercisesForLanguage(current.language);
  if (pool.length === 0) return ALL_EXERCISES[0];
  const idx = pool.findIndex((e) => e.id === current.id);
  return pool[(idx + 1) % pool.length];
}
