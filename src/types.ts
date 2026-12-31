export type LanguageId =
  | 'c'
  | 'cpp'
  | 'python'
  | 'java'
  | 'javascript'
  | 'typescript'
  | 'html'
  | 'css'
  | 'sql'
  | 'php'
  | 'csharp';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type PracticeMode =
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'symbol'
  | 'blind'
  | 'timed'
  | 'custom'
  | 'unlimited';

export type ViewId =
  | 'dashboard'
  | 'languages'
  | 'lessons'
  | 'unlimited'
  | 'practice'
  | 'symbols'
  | 'progress'
  | 'settings'
  | 'results';

export type SymbolCategory =
  | 'brackets'
  | 'operators'
  | 'punctuation'
  | 'special'
  | 'mixed';

export interface LanguageMeta {
  id: LanguageId;
  name: string;
  monogram: string;
  fileExt: string;
  difficulty: Difficulty;
  tagline: string;
  categories: string[];
  accentHue: string;
}

export type LessonDifficultyLabel =
  | 'Beginner'
  | 'Elementary to Intermediate'
  | 'Intermediate to Advanced'
  | 'Advanced';

export interface Lesson {
  id: string;
  number: string;
  numericOrder: number;
  title: string;
  language: LanguageId;
  difficulty: Difficulty;
  difficultyLabel: LessonDifficultyLabel;
  chapter: number;
  chapterTitle: string;
  topic: string;
  objective: string;
  code: string;
  codeLength?: number;
  lineCount?: number;
  estimatedSeconds: number;
  recommendedWpm: number;
  recommendedAccuracy: number;
}

export type LessonMeta = Omit<Lesson, 'code'>;

export interface LessonCompletion {
  lessonId: string;
  language: LanguageId;
  completedAt: string;
  bestWpm: number;
  bestAccuracy: number;
  attempts: number;
  difficulty?: Difficulty;
  difficultyLabel?: LessonDifficultyLabel;
  codeLength?: number;
  lineCount?: number;
  totalCharsTyped?: number;
  lastWpm?: number;
  lastAccuracy?: number;
  lastMistakes?: number;
  lastDurationSeconds?: number;
}

export interface Exercise {
  id: string;
  number: string;
  language: LanguageId | 'symbols' | 'custom';
  title: string;
  category: string;
  difficulty: Difficulty;
  estimatedSeconds: number;
  code: string;
  description: string;
  symbolCategory?: SymbolCategory;
  topic?: string;
  objective?: string;
  recommendedWpm?: number;
  recommendedAccuracy?: number;
  difficultyLabel?: LessonDifficultyLabel;
  chapter?: number;
  chapterTitle?: string;
  codeLength?: number;
  lineCount?: number;
  isLesson?: boolean;
}

export interface SymbolStat {
  symbol: string;
  attempts: number;
  correct: number;
}

export interface TypingSession {
  id: string;
  timestamp: string; // ISO date string
  dateKey: string; // YYYY-MM-DD
  exerciseId: string;
  exerciseTitle: string;
  language: LanguageId | 'symbols' | 'custom';
  mode: PracticeMode;
  difficulty: Difficulty;
  wpm: number;
  cpm: number;
  accuracy: number;
  errors: number;
  correctChars: number;
  incorrectChars: number;
  totalKeystrokes: number;
  durationSeconds: number;
  wordsTyped: number;
  snippetsCompleted?: number;
  highestWpm?: number;
  totalCharsTyped?: number;
  codeLength?: number;
  lineCount?: number;
  difficultyLabel?: LessonDifficultyLabel;
  symbolBreakdown: Record<string, { attempts: number; correct: number }>;
  timeline: Array<{ sec: number; wpm: number; accuracy: number }>;
}

export type ThemeIntensity = 'light' | 'warm' | 'deep';

export type SoundStyle = 'mechanical' | 'soft' | 'clicky' | 'silent';

export type SoundEventKind =
  | 'key'
  | 'space'
  | 'enter'
  | 'backspace'
  | 'tab'
  | 'shift'
  | 'error'
  | 'complete';

export interface UserSettings {
  soundEnabled: boolean;
  soundVolume: number; // 0 - 100
  soundStyle: SoundStyle;
  specialKeySounds: boolean;
  errorSoundEnabled: boolean;
  completionSoundEnabled: boolean;
  caretBlink: boolean;
  fontSize: number; // px, 14 - 22
  testDuration: number; // seconds, 30 | 60 | 120 | 180
  themeIntensity: ThemeIntensity;
  showKeyboard: boolean;
  strictMode: boolean;
  highlightErrors: boolean;
  autoScroll: boolean;
}

export interface StoredProgress {
  sessions: TypingSession[];
  symbolStats: Record<string, SymbolStat>;
  customCodeDraft: string;
  completedLessons?: Record<string, LessonCompletion>;
}

export interface LiveMetrics {
  wpm: number;
  cpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  totalKeystrokes: number;
  errors: number;
  progress: number;
  elapsedSeconds: number;
  wordsTyped: number;
}

export type SyntaxTokenType =
  | 'plain'
  | 'keyword'
  | 'string'
  | 'comment'
  | 'number'
  | 'type'
  | 'operator'
  | 'function'
  | 'tag';

export interface SyntaxToken {
  type: SyntaxTokenType;
  start: number;
  end: number;
}
