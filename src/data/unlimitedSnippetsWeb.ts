import type { Exercise } from '../types';

export const UNLIMITED_WEB_SNIPPETS: Exercise[] = [
  // JavaScript
  {
    id: 'ujs-01',
    number: 'U-JS1',
    language: 'javascript',
    title: 'Debounce Helper Closure',
    category: 'Functions',
    difficulty: 'Intermediate',
    estimatedSeconds: 35,
    description: 'Delay invoking a callback until typing pauses.',
    code: `function debounce(fn, delay = 200) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}`,
  },
  {
    id: 'ujs-02',
    number: 'U-JS2',
    language: 'javascript',
    title: 'Group By Reduce Pattern',
    category: 'Arrays',
    difficulty: 'Intermediate',
    estimatedSeconds: 35,
    description: 'Bucket array entries by a property key using reduce.',
    code: `const groupBy = (items, key) =>
  items.reduce((acc, item) => {
    const group = item[key];
    acc[group] = [...(acc[group] || []), item];
    return acc;
  }, {});`,
  },
  {
    id: 'ujs-03',
    number: 'U-JS3',
    language: 'javascript',
    title: 'Object Destructuring Defaults',
    category: 'Objects',
    difficulty: 'Beginner',
    estimatedSeconds: 25,
    description: 'Unpack nested options with safe default values.',
    code: `const config = { host: "localhost", port: 3000 };
const { host, port = 8080, secure = false } = config;
const url = \`\${secure ? "https" : "http"}://\${host}:\${port}\`;`,
  },
  {
    id: 'ujs-04',
    number: 'U-JS4',
    language: 'javascript',
    title: 'LocalStorage JSON Wrapper',
    category: 'DOM',
    difficulty: 'Intermediate',
    estimatedSeconds: 35,
    description: 'Read and parse cached state with a try/catch fallback.',
    code: `function readCache(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}`,
  },

  // TypeScript
  {
    id: 'uts-01',
    number: 'U-TS1',
    language: 'typescript',
    title: 'Result Union Helper',
    category: 'Generics',
    difficulty: 'Intermediate',
    estimatedSeconds: 35,
    description: 'Model success or error outcomes with discriminated types.',
    code: `type Result<T, E = string> =
  | { ok: true; value: T }
  | { ok: false; error: E };

const ok = <T>(value: T): Result<T> => ({ ok: true, value });`,
  },
  {
    id: 'uts-02',
    number: 'U-TS2',
    language: 'typescript',
    title: 'Readonly Settings Partial',
    category: 'Utility Types',
    difficulty: 'Beginner',
    estimatedSeconds: 30,
    description: 'Merge partial updates cleanly without mutating defaults.',
    code: `interface DeskConfig {
  fontSize: number;
  volume: number;
}

function mergeConfig(base: DeskConfig, patch: Partial<DeskConfig>): DeskConfig {
  return { ...base, ...patch };
}`,
  },
  {
    id: 'uts-03',
    number: 'U-TS3',
    language: 'typescript',
    title: 'Typed Async Loader',
    category: 'Async/Await',
    difficulty: 'Intermediate',
    estimatedSeconds: 35,
    description: 'Fetch typed JSON data with explicit generic return type.',
    code: `async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(\`Request failed: \${response.status}\`);
  }
  return (await response.json()) as T;
}`,
  },
  {
    id: 'uts-04',
    number: 'U-TS4',
    language: 'typescript',
    title: 'Record Map Aggregation',
    category: 'Basic Types',
    difficulty: 'Beginner',
    estimatedSeconds: 25,
    description: 'Index numeric counts with TypeScript Record utility.',
    code: `const tally: Record<string, number> = {};
for (const token of ["a", "b", "a"]) {
  tally[token] = (tally[token] ?? 0) + 1;
}`,
  },

  // HTML
  {
    id: 'uhtml-01',
    number: 'U-HT1',
    language: 'html',
    title: 'Navigation Landmark List',
    category: 'Semantic Sections',
    difficulty: 'Beginner',
    estimatedSeconds: 30,
    description: 'Accessible primary navigation structure with aria-label.',
    code: `<nav aria-label="Primary">
  <ul>
    <li><a href="/">Home</a></li>
    <li><a href="/languages">Languages</a></li>
    <li><a href="/records">Records</a></li>
  </ul>
</nav>`,
  },
  {
    id: 'uhtml-02',
    number: 'U-HT2',
    language: 'html',
    title: 'Figure with Caption',
    category: 'Typography and Links',
    difficulty: 'Beginner',
    estimatedSeconds: 25,
    description: 'Semantic media figure element with descriptive caption.',
    code: `<figure>
  <img src="/desk.jpg" alt="Vintage typewriter on cream paper" />
  <figcaption>Fig. 1 — Archival practice desk.</figcaption>
</figure>`,
  },
  {
    id: 'uhtml-03',
    number: 'U-HT3',
    language: 'html',
    title: 'Fieldset Radio Group',
    category: 'Forms and Inputs',
    difficulty: 'Intermediate',
    estimatedSeconds: 40,
    description: 'Group related radio options inside fieldset and legend.',
    code: `<fieldset>
  <legend>Duration</legend>
  <label><input type="radio" name="time" value="60" /> 1 Min</label>
  <label><input type="radio" name="time" value="300" /> 5 Min</label>
</fieldset>`,
  },
  {
    id: 'uhtml-04',
    number: 'U-HT4',
    language: 'html',
    title: 'Description List Metadata',
    category: 'Semantic Sections',
    difficulty: 'Intermediate',
    estimatedSeconds: 35,
    description: 'Key-value archival metadata rendered using dl/dt/dd.',
    code: `<dl>
  <dt>Title</dt>
  <dd>The Art of Typing Code</dd>
  <dt>Edition</dt>
  <dd>Offline Archive</dd>
</dl>`,
  },

  // CSS
  {
    id: 'ucss-01',
    number: 'U-CS1',
    language: 'css',
    title: 'Flexbox Center Stack',
    category: 'Flexbox',
    difficulty: 'Beginner',
    estimatedSeconds: 25,
    description: 'Clean horizontal header spacing using flexbox.',
    code: `.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}`,
  },
  {
    id: 'ucss-02',
    number: 'U-CS2',
    language: 'css',
    title: 'Fluid Clamp Heading',
    category: 'Typography',
    difficulty: 'Intermediate',
    estimatedSeconds: 30,
    description: 'Responsive display heading scale with balanced wrapping.',
    code: `.hero-title {
  font-size: clamp(2rem, 4vw, 3.25rem);
  line-height: 1.12;
  letter-spacing: -0.02em;
  text-wrap: balance;
}`,
  },
  {
    id: 'ucss-03',
    number: 'U-CS3',
    language: 'css',
    title: 'Accessible Focus Ring',
    category: 'Selectors and Colors',
    difficulty: 'Beginner',
    estimatedSeconds: 25,
    description: 'High-contrast keyboard focus outline matching antique gold.',
    code: `button:focus-visible {
  outline: 2px solid #7d5e32;
  outline-offset: 2px;
}`,
  },
  {
    id: 'ucss-04',
    number: 'U-CS4',
    language: 'css',
    title: 'Reduced Motion Rule',
    category: 'Media Queries',
    difficulty: 'Intermediate',
    estimatedSeconds: 30,
    description: 'Respect system accessibility motion preferences.',
    code: `@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms;
    transition-duration: 0.01ms;
  }
}`,
  },

  // SQL
  {
    id: 'usql-01',
    number: 'U-SQ1',
    language: 'sql',
    title: 'Insert New Session Row',
    category: 'Table Definitions',
    difficulty: 'Beginner',
    estimatedSeconds: 30,
    description: 'Insert a completed typing record with explicit columns.',
    code: `INSERT INTO sessions (language, wpm, accuracy, duration_sec)
VALUES ('python', 54, 97.5, 120);`,
  },
  {
    id: 'usql-02',
    number: 'U-SQ2',
    language: 'sql',
    title: 'Conditional CASE Buckets',
    category: 'Filtering and Sorting',
    difficulty: 'Intermediate',
    estimatedSeconds: 40,
    description: 'Classify typing speed into archival honors tiers.',
    code: `SELECT language, wpm,
  CASE
    WHEN wpm >= 60 THEN 'Distinction'
    WHEN wpm >= 40 THEN 'Merit'
    ELSE 'Developing'
  END AS standing
FROM sessions;`,
  },
  {
    id: 'usql-03',
    number: 'U-SQ3',
    language: 'sql',
    title: 'Create Exercises Table',
    category: 'Table Definitions',
    difficulty: 'Intermediate',
    estimatedSeconds: 40,
    description: 'Define normalized exercise metadata with primary key.',
    code: `CREATE TABLE exercises (
  id INT PRIMARY KEY,
  language VARCHAR(32) NOT NULL,
  title VARCHAR(120) NOT NULL,
  difficulty VARCHAR(24) NOT NULL
);`,
  },
  {
    id: 'usql-04',
    number: 'U-SQ4',
    language: 'sql',
    title: 'Left Join Unpracticed Languages',
    category: 'Joins',
    difficulty: 'Advanced',
    estimatedSeconds: 40,
    description: 'Show all languages including those with zero runs.',
    code: `SELECT l.name, COUNT(s.id) AS total_runs
FROM languages AS l
LEFT JOIN sessions AS s ON s.language = l.id
GROUP BY l.name
ORDER BY total_runs DESC;`,
  },

  // PHP
  {
    id: 'uphp-01',
    number: 'U-PH1',
    language: 'php',
    title: 'Safe Array Map Transform',
    category: 'Arrays',
    difficulty: 'Beginner',
    estimatedSeconds: 25,
    description: 'Trim and normalize a list of language labels.',
    code: `$names = [" python ", " SQL", "php "];
$clean = array_map(fn($n) => strtolower(trim($n)), $names);
print_r($clean);`,
  },
  {
    id: 'uphp-02',
    number: 'U-PH2',
    language: 'php',
    title: 'Typed Speed Calculator',
    category: 'Functions',
    difficulty: 'Beginner',
    estimatedSeconds: 30,
    description: 'PHP function with strict scalar parameter and return types.',
    code: `function calcWpm(int $chars, int $seconds): float {
  if ($seconds <= 0) return 0.0;
  return round(($chars / 5) / ($seconds / 60), 1);
}`,
  },
  {
    id: 'uphp-03',
    number: 'U-PH3',
    language: 'php',
    title: 'Compact Session Class',
    category: 'Classes',
    difficulty: 'Intermediate',
    estimatedSeconds: 35,
    description: 'Constructor property promotion storing drill results.',
    code: `class PracticeRun {
  public function __construct(
    public string $language,
    public int $wpm,
    public float $accuracy
  ) {}
}`,
  },
  {
    id: 'uphp-04',
    number: 'U-PH4',
    language: 'php',
    title: 'Null Coalescing Config',
    category: 'Conditionals',
    difficulty: 'Beginner',
    estimatedSeconds: 25,
    description: 'Apply sensible defaults using ?? operator.',
    code: `$style = $input["style"] ?? "typewriter";
$volume = (int) ($input["volume"] ?? 70);
echo "{$style}: {$volume}%\\n";`,
  },
];
