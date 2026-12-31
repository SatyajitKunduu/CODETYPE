import type {
  LanguageId,
  Lesson,
  LessonCompletion,
  StoredProgress,
  TypingSession,
  UserSettings,
} from '../types';

import { DEFAULT_SOUND_STYLE, migrateSoundStyle } from './soundConfig';

const PROGRESS_KEY = 'codetype_progress_v1';
const SETTINGS_KEY = 'codetype_settings_v1';
const EXTRA_LESSONS_KEY = 'codetype_extra_lessons_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  soundEnabled: true,
  soundVolume: 70,
  soundStyle: DEFAULT_SOUND_STYLE,
  specialKeySounds: true,
  errorSoundEnabled: true,
  completionSoundEnabled: true,
  caretBlink: true,
  fontSize: 17,
  testDuration: 60,
  themeIntensity: 'warm',
  showKeyboard: true,
  strictMode: false,
  highlightErrors: true,
  autoScroll: true,
};

export const DEFAULT_PROGRESS: StoredProgress = {
  sessions: [],
  symbolStats: {},
  customCodeDraft: `function fibonacci(n) {\n  if (n <= 1) return n;\n  return fibonacci(n - 1) + fibonacci(n - 2);\n}\n\nconsole.log(fibonacci(8));`,
  completedLessons: {},
};

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      soundVolume:
        typeof parsed.soundVolume === 'number'
          ? Math.min(100, Math.max(0, Math.round(parsed.soundVolume)))
          : DEFAULT_SETTINGS.soundVolume,
      soundStyle: migrateSoundStyle(parsed.soundStyle),
      fontSize:
        typeof parsed.fontSize === 'number'
          ? Math.min(22, Math.max(14, parsed.fontSize))
          : DEFAULT_SETTINGS.fontSize,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadProgress(): StoredProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    return {
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      symbolStats: parsed.symbolStats && typeof parsed.symbolStats === 'object' ? parsed.symbolStats : {},
      customCodeDraft:
        typeof parsed.customCodeDraft === 'string' && parsed.customCodeDraft.trim().length > 0
          ? parsed.customCodeDraft
          : DEFAULT_PROGRESS.customCodeDraft,
      completedLessons:
        parsed.completedLessons && typeof parsed.completedLessons === 'object'
          ? parsed.completedLessons
          : {},
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: StoredProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function appendSession(progress: StoredProgress, session: TypingSession): StoredProgress {
  const nextSymbolStats = { ...progress.symbolStats };
  for (const [sym, data] of Object.entries(session.symbolBreakdown)) {
    const existing = nextSymbolStats[sym] || { symbol: sym, attempts: 0, correct: 0 };
    nextSymbolStats[sym] = {
      symbol: sym,
      attempts: existing.attempts + data.attempts,
      correct: existing.correct + data.correct,
    };
  }

  return {
    ...progress,
    sessions: [session, ...progress.sessions].slice(0, 200),
    symbolStats: nextSymbolStats,
  };
}

export function recordLessonCompletion(
  progress: StoredProgress,
  session: TypingSession
): StoredProgress {
  if (session.language === 'symbols' || session.language === 'custom') {
    return progress;
  }
  const existingMap: Record<string, LessonCompletion> = progress.completedLessons
    ? { ...progress.completedLessons }
    : {};
  const prev = existingMap[session.exerciseId];
  existingMap[session.exerciseId] = {
    lessonId: session.exerciseId,
    language: session.language,
    completedAt: session.timestamp,
    bestWpm: prev ? Math.max(prev.bestWpm, session.wpm) : session.wpm,
    bestAccuracy: prev ? Math.max(prev.bestAccuracy, session.accuracy) : session.accuracy,
    attempts: prev ? prev.attempts + 1 : 1,
    difficulty: session.difficulty,
    difficultyLabel: session.difficultyLabel,
    codeLength: session.codeLength ?? session.correctChars + session.incorrectChars,
    lineCount: session.lineCount,
    totalCharsTyped: session.totalCharsTyped ?? session.totalKeystrokes,
    lastWpm: session.wpm,
    lastAccuracy: session.accuracy,
    lastMistakes: session.errors,
    lastDurationSeconds: session.durationSeconds,
  };
  return {
    ...progress,
    completedLessons: existingMap,
  };
}

export function loadExtraLessonsForLanguage(language: LanguageId): Lesson[] {
  try {
    const raw = localStorage.getItem(EXTRA_LESSONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Lesson[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((l) => l && l.language === language && typeof l.id === 'string');
  } catch {
    return [];
  }
}

export function clearAllProgress(): StoredProgress {
  const empty: StoredProgress = {
    sessions: [],
    symbolStats: {},
    customCodeDraft: DEFAULT_PROGRESS.customCodeDraft,
    completedLessons: {},
  };
  saveProgress(empty);
  return empty;
}
