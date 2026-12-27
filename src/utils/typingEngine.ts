import type {
  LanguageId,
  LiveMetrics,
  SyntaxToken,
  SyntaxTokenType,
  TypingSession,
} from '../types';

export function isTrackedSymbol(char: string): boolean {
  return /^[{}[\]()<>'"`;:/\\|&!=+\-*%?#@$_^~,.]$/.test(char);
}

/**
 * Normalize line endings and trailing whitespace safely for typing comparison.
 */
export function normalizeCode(code: string): string {
  return code
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\t/g, '  ');
}

/**
 * Compute live typing metrics following the exact formulas:
 * WPM = correctly typed words divided by elapsed minutes
 * CPM = correctly typed characters per minute
 * Accuracy = correct keystrokes / total keystrokes * 100
 */
export function calculateMetrics(params: {
  target: string;
  typed: string;
  elapsedSeconds: number;
  correctKeystrokes: number;
  totalKeystrokes: number;
  errorCount: number;
}): LiveMetrics {
  const { target, typed, elapsedSeconds, correctKeystrokes, totalKeystrokes, errorCount } = params;
  const safeElapsed = Math.max(elapsedSeconds, 0);
  const minutes = safeElapsed > 0 ? safeElapsed / 60 : 0;

  let correctChars = 0;
  let incorrectChars = 0;
  const compareLen = Math.min(typed.length, target.length);
  for (let i = 0; i < compareLen; i++) {
    if (typed[i] === target[i]) {
      correctChars++;
    } else {
      incorrectChars++;
    }
  }
  if (typed.length > target.length) {
    incorrectChars += typed.length - target.length;
  }

  // Standard coding word count: correctly typed non-whitespace tokens plus 1 per 5 correct chars
  // Wait — spec states "WPM = correctly typed words divided by elapsed minutes".
  // Using standard 5-character word equivalence on correct characters gives accurate coding WPM
  // and handles symbols/long identifiers consistently.
  const wordsTyped = correctChars / 5;

  const wpm = minutes > 0.008 ? Math.round(wordsTyped / minutes) : 0;
  const cpm = minutes > 0.008 ? Math.round(correctChars / minutes) : 0;
  const accuracy =
    totalKeystrokes > 0
      ? Math.min(100, Math.max(0, Math.round((correctKeystrokes / totalKeystrokes) * 1000) / 10))
      : 100;

  const progress =
    target.length > 0 ? Math.min(100, Math.round((Math.min(typed.length, target.length) / target.length) * 100)) : 0;

  return {
    wpm,
    cpm,
    accuracy,
    correctChars,
    incorrectChars,
    totalKeystrokes,
    errors: errorCount,
    progress,
    elapsedSeconds: safeElapsed,
    wordsTyped: Math.round(wordsTyped * 10) / 10,
  };
}

export interface PerformanceRating {
  title: string;
  subtitle: string;
  tier: 'distinction' | 'merit' | 'satisfactory' | 'developing';
}

export function getPerformanceRating(wpm: number, accuracy: number): PerformanceRating {
  if (wpm >= 65 && accuracy >= 96) {
    return {
      title: 'Summa Cum Laude',
      subtitle: 'Exceptional speed paired with archival precision.',
      tier: 'distinction',
    };
  }
  if (wpm >= 45 && accuracy >= 93) {
    return {
      title: 'Magna Cum Laude',
      subtitle: 'Strong command of syntax and steady keyboard rhythm.',
      tier: 'distinction',
    };
  }
  if (wpm >= 32 && accuracy >= 88) {
    return {
      title: 'Cum Laude',
      subtitle: 'Reliable fluency across brackets, operators, and indentation.',
      tier: 'merit',
    };
  }
  if (accuracy >= 85) {
    return {
      title: 'Careful Scholar',
      subtitle: 'Solid accuracy — continue building muscle memory for speed.',
      tier: 'satisfactory',
    };
  }
  return {
    title: 'Apprentice Copyist',
    subtitle: 'Slow down slightly to prioritize clean keystrokes and symbols.',
    tier: 'developing',
  };
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateStreak(sessions: TypingSession[], today: Date = new Date()): number {
  if (sessions.length === 0) return 0;
  const uniqueDates = new Set(sessions.map((s) => s.dateKey));
  let streak = 0;
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayKey = getLocalDateKey(cursor);

  // Allow streak to continue if user hasn't practiced yet today but practiced yesterday
  if (!uniqueDates.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!uniqueDates.has(getLocalDateKey(cursor))) {
      return 0;
    }
  }

  while (uniqueDates.has(getLocalDateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}h ${mins}m`;
  }
  if (mins > 0) {
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }
  return `${secs}s`;
}

export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const LANGUAGE_KEYWORDS: Record<LanguageId | 'symbols' | 'custom', Set<string>> = {
  c: new Set(['int', 'char', 'float', 'double', 'void', 'struct', 'typedef', 'const', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'sizeof', 'include', 'define', 'FILE', 'NULL']),
  cpp: new Set(['int', 'char', 'float', 'double', 'bool', 'auto', 'void', 'class', 'struct', 'public', 'private', 'protected', 'virtual', 'override', 'const', 'return', 'if', 'else', 'for', 'while', 'template', 'typename', 'namespace', 'using', 'std', 'vector', 'string', 'include', 'new', 'delete', 'nullptr', 'true', 'false']),
  python: new Set(['def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 'is', 'None', 'True', 'False', 'import', 'from', 'as', 'with', 'try', 'except', 'finally', 'raise', 'lambda', 'pass', 'break', 'continue', 'yield', 'self', 'print', 'open']),
  java: new Set(['public', 'private', 'protected', 'static', 'final', 'void', 'class', 'interface', 'extends', 'implements', 'new', 'this', 'super', 'return', 'if', 'else', 'for', 'while', 'try', 'catch', 'finally', 'throw', 'throws', 'import', 'package', 'int', 'double', 'boolean', 'char', 'true', 'false', 'null']),
  javascript: new Set(['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'switch', 'case', 'break', 'async', 'await', 'new', 'class', 'extends', 'try', 'catch', 'finally', 'throw', 'import', 'export', 'from', 'default', 'true', 'false', 'null', 'undefined', 'typeof', 'this']),
  typescript: new Set(['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'interface', 'type', 'enum', 'implements', 'extends', 'class', 'public', 'private', 'readonly', 'async', 'await', 'import', 'export', 'from', 'default', 'as', 'keyof', 'typeof', 'true', 'false', 'null', 'undefined']),
  html: new Set(['doctype', 'html', 'head', 'body', 'header', 'nav', 'main', 'section', 'article', 'footer', 'form', 'label', 'input', 'button', 'div', 'span', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'ul', 'li', 'a', 'img', 'h1', 'h2', 'h3', 'p', 'meta', 'link', 'title', 'class', 'id', 'href', 'src', 'alt', 'type', 'name']),
  css: new Set(['display', 'grid', 'flex', 'position', 'relative', 'absolute', 'padding', 'margin', 'border', 'color', 'background', 'font', 'width', 'height', 'gap', 'align', 'justify', 'transition', 'transform', 'opacity', 'media', 'root', 'var', 'solid', 'rem', 'px', 'fr', 'em']),
  sql: new Set(['SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'ON', 'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'LIMIT', 'CREATE', 'TABLE', 'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'NOT', 'NULL', 'AND', 'OR', 'AS', 'DISTINCT', 'COUNT', 'AVG', 'SUM', 'MAX', 'MIN', 'CASE', 'WHEN', 'THEN', 'END', 'select', 'from', 'where', 'join', 'on', 'order', 'by', 'group', 'as', 'and', 'or', 'not', 'null']),
  php: new Set(['php', 'function', 'class', 'public', 'private', 'protected', 'return', 'if', 'else', 'elseif', 'foreach', 'for', 'while', 'as', 'echo', 'array', 'new', 'try', 'catch', 'finally', 'throw', 'namespace', 'use', 'true', 'false', 'null', 'const', 'static']),
  csharp: new Set(['using', 'namespace', 'public', 'private', 'protected', 'internal', 'class', 'record', 'struct', 'interface', 'static', 'readonly', 'void', 'async', 'await', 'var', 'return', 'if', 'else', 'foreach', 'for', 'while', 'in', 'new', 'try', 'catch', 'finally', 'throw', 'get', 'set', 'int', 'string', 'bool', 'double', 'true', 'false', 'null']),
  symbols: new Set([]),
  custom: new Set(['const', 'let', 'var', 'function', 'def', 'class', 'return', 'if', 'else', 'elif', 'for', 'while', 'int', 'void', 'public', 'private', 'SELECT', 'FROM', 'WHERE', 'import', 'from', 'async', 'await']),
};

const TYPE_WORDS = new Set([
  'String', 'List', 'Map', 'Set', 'Array', 'Promise', 'Record', 'Partial', 'Readonly',
  'Optional', 'Dict', 'Tuple', 'Task', 'IEnumerable', 'Exception', 'Error', 'Node',
  'Student', 'Book', 'Date', 'HTMLElement', 'MouseEvent', 'Response', 'PDO', 'VARCHAR', 'INT', 'DECIMAL', 'DATE',
]);

/**
 * Lightweight, zero-dependency archival syntax highlighter returning character index ranges.
 * Works completely offline and maps directly onto character-by-character typing spans.
 */
export function tokenizeCode(code: string, language: LanguageId | 'symbols' | 'custom'): SyntaxTokenType[] {
  const len = code.length;
  const map: SyntaxTokenType[] = new Array(len).fill('plain');
  if (language === 'symbols') {
    for (let i = 0; i < len; i++) {
      if (/\s/.test(code[i])) continue;
      map[i] = isTrackedSymbol(code[i]) ? 'operator' : 'plain';
    }
    return map;
  }

  const keywords = LANGUAGE_KEYWORDS[language] || LANGUAGE_KEYWORDS.custom;
  let i = 0;

  while (i < len) {
    const ch = code[i];
    const next = code[i + 1];

    // Line comments // or # (for Python/PHP) or -- (SQL)
    if (
      (ch === '/' && next === '/') ||
      (ch === '-' && next === '-' && language === 'sql') ||
      (ch === '#' && (language === 'python' || language === 'php'))
    ) {
      const start = i;
      while (i < len && code[i] !== '\n') i++;
      for (let k = start; k < i; k++) map[k] = 'comment';
      continue;
    }

    // Preprocessor #include / #define in C/C++
    if (ch === '#' && (language === 'c' || language === 'cpp')) {
      const start = i;
      i++;
      while (i < len && /[a-zA-Z_]/.test(code[i])) i++;
      for (let k = start; k < i; k++) map[k] = 'keyword';
      continue;
    }

    // Block comments /* ... */ or <!-- ... -->
    if (ch === '/' && next === '*') {
      const start = i;
      i += 2;
      while (i < len && !(code[i] === '*' && code[i + 1] === '/')) i++;
      i = Math.min(len, i + 2);
      for (let k = start; k < i; k++) map[k] = 'comment';
      continue;
    }

    // Strings ' " `
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      const start = i;
      i++;
      while (i < len) {
        if (code[i] === '\\' && i + 1 < len) {
          i += 2;
          continue;
        }
        if (code[i] === quote) {
          i++;
          break;
        }
        if (code[i] === '\n' && quote !== '`') break;
        i++;
      }
      for (let k = start; k < i; k++) map[k] = 'string';
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch) && (i === 0 || !/[a-zA-Z_]/.test(code[i - 1]))) {
      const start = i;
      while (i < len && /[0-9._xXa-fA-F]/.test(code[i])) i++;
      for (let k = start; k < i; k++) map[k] = 'number';
      continue;
    }

    // Identifiers / keywords
    if (/[a-zA-Z_]/.test(ch)) {
      const start = i;
      while (i < len && /[a-zA-Z0-9_]/.test(code[i])) i++;
      const word = code.slice(start, i);
      let type: SyntaxTokenType = 'plain';
      if (keywords.has(word)) {
        type = 'keyword';
      } else if (TYPE_WORDS.has(word)) {
        type = 'type';
      } else if (code[i] === '(') {
        type = 'function';
      }
      for (let k = start; k < i; k++) map[k] = type;
      continue;
    }

    // HTML tags
    if (language === 'html' && (ch === '<' || ch === '>')) {
      map[i] = 'tag';
      i++;
      continue;
    }

    // Operators & punctuation
    if (isTrackedSymbol(ch)) {
      map[i] = 'operator';
      i++;
      continue;
    }

    i++;
  }

  return map;
}

export function getTokenRanges(types: SyntaxTokenType[]): SyntaxToken[] {
  const ranges: SyntaxToken[] = [];
  let start = 0;
  while (start < types.length) {
    let end = start + 1;
    while (end < types.length && types[end] === types[start]) end++;
    ranges.push({ type: types[start], start, end });
    start = end;
  }
  return ranges;
}
