export interface DurationPreset {
  id: string;
  label: string;
  sublabel: string;
  minutes: number | null;
  seconds: number | null; // null = Unlimited Time (No Timer)
}

export const UNLIMITED_DURATION_PRESETS: DurationPreset[] = [
  { id: '1m', label: '1 Minute', sublabel: 'Quick sprint', minutes: 1, seconds: 60 },
  { id: '2m', label: '2 Minutes', sublabel: 'Warm-up cadence', minutes: 2, seconds: 120 },
  { id: '5m', label: '5 Minutes', sublabel: 'Focused drill', minutes: 5, seconds: 300 },
  { id: '10m', label: '10 Minutes', sublabel: 'Steady endurance', minutes: 10, seconds: 600 },
  { id: '15m', label: '15 Minutes', sublabel: 'Deep fluency', minutes: 15, seconds: 900 },
  { id: '30m', label: '30 Minutes', sublabel: 'Archival marathon', minutes: 30, seconds: 1800 },
  { id: 'unlimited', label: 'Unlimited Time', sublabel: 'No timer · Stop anytime', minutes: null, seconds: null },
];

export interface CustomDurationValidation {
  valid: boolean;
  seconds: number | null;
  error: string | null;
}

export function validateCustomMinutes(raw: string): CustomDurationValidation {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, seconds: null, error: 'Enter a duration in minutes.' };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num <= 0) {
    return { valid: false, seconds: null, error: 'Duration must be greater than 0 minutes.' };
  }
  if (num > 180) {
    return { valid: false, seconds: null, error: 'Maximum custom duration is 180 minutes.' };
  }
  return {
    valid: true,
    seconds: Math.max(15, Math.round(num * 60)),
    error: null,
  };
}

/**
 * Pick the next snippet from a language-specific pool while avoiding recently used items.
 */
export function pickNextSnippet<T extends { id: string }>(
  pool: T[],
  recentIds: string[],
  randomValue: number = Math.random()
): { snippet: T; nextRecentIds: string[] } {
  if (pool.length === 0) {
    throw new Error('Snippet pool cannot be empty');
  }
  if (pool.length === 1) {
    return { snippet: pool[0], nextRecentIds: [pool[0].id] };
  }

  // Keep a window up to pool.length - 1 so we cycle thoroughly before repeating
  const maxWindow = Math.max(1, pool.length - 1);
  let candidates = pool.filter((item) => !recentIds.includes(item.id));

  // Fallback if all items were somehow marked recent: exclude only the immediate last item
  if (candidates.length === 0) {
    const lastId = recentIds[recentIds.length - 1];
    candidates = pool.filter((item) => item.id !== lastId);
  }
  if (candidates.length === 0) {
    candidates = pool;
  }

  const clamped = Math.min(0.999999, Math.max(0, randomValue));
  const snippet = candidates[Math.floor(clamped * candidates.length)];
  const nextRecentIds = [...recentIds.filter((id) => id !== snippet.id), snippet.id].slice(-maxWindow);

  return { snippet, nextRecentIds };
}

export interface CumulativeTotals {
  correctChars: number;
  incorrectChars: number;
  correctKeystrokes: number;
  totalKeystrokes: number;
  errors: number;
  snippetsCompleted: number;
}

export interface UnlimitedMetricsResult {
  wpm: number;
  cpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  totalCharsTyped: number;
  errors: number;
  wordsTyped: number;
  timeProgressPct: number;
  remainingSeconds: number | null;
}

/**
 * Compute cumulative typing metrics across completed snippets + the active snippet.
 */
export function aggregateUnlimitedMetrics(params: {
  carried: CumulativeTotals;
  currentTarget: string;
  currentTyped: string;
  elapsedSeconds: number;
  targetDurationSeconds: number | null;
}): UnlimitedMetricsResult {
  const { carried, currentTarget, currentTyped, elapsedSeconds, targetDurationSeconds } = params;

  let curCorrect = 0;
  let curIncorrect = 0;
  const len = Math.min(currentTyped.length, currentTarget.length);
  for (let i = 0; i < len; i++) {
    if (currentTyped[i] === currentTarget[i]) {
      curCorrect++;
    } else {
      curIncorrect++;
    }
  }
  if (currentTyped.length > currentTarget.length) {
    curIncorrect += currentTyped.length - currentTarget.length;
  }

  const correctChars = carried.correctChars + curCorrect;
  const incorrectChars = carried.incorrectChars + curIncorrect;
  const totalCharsTyped = correctChars + incorrectChars;
  const safeElapsed = Math.max(0, elapsedSeconds);
  const minutes = safeElapsed > 0 ? safeElapsed / 60 : 0;
  const wordsTyped = correctChars / 5;

  const wpm = minutes > 0.008 ? Math.round(wordsTyped / minutes) : 0;
  const cpm = minutes > 0.008 ? Math.round(correctChars / minutes) : 0;
  const accuracy =
    carried.totalKeystrokes > 0
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round((carried.correctKeystrokes / carried.totalKeystrokes) * 1000) / 10
          )
        )
      : 100;

  const remainingSeconds =
    targetDurationSeconds !== null ? Math.max(0, targetDurationSeconds - safeElapsed) : null;

  const timeProgressPct =
    targetDurationSeconds !== null && targetDurationSeconds > 0
      ? Math.min(100, Math.round((safeElapsed / targetDurationSeconds) * 100))
      : 0;

  return {
    wpm,
    cpm,
    accuracy,
    correctChars,
    incorrectChars,
    totalCharsTyped,
    errors: carried.errors,
    wordsTyped: Math.round(wordsTyped * 10) / 10,
    timeProgressPct,
    remainingSeconds,
  };
}
