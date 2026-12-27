import type { Exercise, LanguageId } from '../types';
import { getExercisesForLanguage } from './exercises';
import { UNLIMITED_CORE_SNIPPETS } from './unlimitedSnippetsCore';
import { UNLIMITED_WEB_SNIPPETS } from './unlimitedSnippetsWeb';

const EXTRA_SNIPPETS: Exercise[] = [
  ...UNLIMITED_CORE_SNIPPETS,
  ...UNLIMITED_WEB_SNIPPETS,
];

/**
 * Return the full language-specific snippet pool for Unlimited Practice.
 * Strictly isolated to the selected language.
 */
export function getUnlimitedPoolForLanguage(language: LanguageId): Exercise[] {
  const base = getExercisesForLanguage(language);
  const extra = EXTRA_SNIPPETS.filter((s) => s.language === language);
  return [...base, ...extra];
}

export function getUnlimitedPoolCount(language: LanguageId): number {
  return getUnlimitedPoolForLanguage(language).length;
}
