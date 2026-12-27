import type { Exercise } from '../types';

export const WEB_EXERCISES: Exercise[] = [
  // ── JavaScript ──
  {
    id: 'js-01',
    number: 'V.01',
    language: 'javascript',
    title: 'Arrow Function & Template Literal',
    category: 'Functions',
    difficulty: 'Beginner',
    estimatedSeconds: 30,
    description: 'Modern ES arrow syntax returning a formatted greeting string.',
    code: `const greet = (name = "Reader") => {
  return \`Welcome back, \${name}.\`;
};

console.log(greet("Elena"));`,
  },
  {
    id: 'js-02',
    number: 'V.02',
    language: 'javascript',
    title: 'Array Map and Filter Chain',
    category: 'Arrays',
    difficulty: 'Beginner',
    estimatedSeconds: 40,
    description: 'Chaining pure array methods without mutating the original list.',
    code: `const scores = [42, 78, 91, 64, 88];
const honors = scores
  .filter((n) => n >= 75)
  .map((n) => ({ score: n, passed: true }));
console.log(honors.length);`,
  },
  {
    id: 'js-03',
    number: 'V.03',
    language: 'javascript',
    title: 'DOM Event Listener',
    category: 'Events',
    difficulty: 'Intermediate',
    estimatedSeconds: 45,
    description: 'Binding a click handler with safe optional chaining.',
    code: `const btn = document.querySelector("#save-btn");
btn?.addEventListener("click", (event) => {
  event.preventDefault();
  btn.textContent = "Saved";
});`,
  },
  {
    id: 'js-04',
    number: 'V.04',
    language: 'javascript',
    title: 'Async Fetch with Error Guard',
    category: 'Async/Await',
    difficulty: 'Advanced',
    estimatedSeconds: 55,
    description: 'Awaiting JSON from an API endpoint inside a try/catch block.',
    code: `async function loadProfile(userId) {
  try {
    const res = await fetch(\`/api/users/\${userId}\`);
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    return await res.json();
  } catch (err) {
    console.error("Load failed:", err.message);
    return null;
  }
}`,
  },
  {
    id: 'js-05',
    number: 'V.05',
    language: 'javascript',
    title: 'Promise.all Parallel Batch',
    category: 'Promises',
    difficulty: 'Advanced',
    estimatedSeconds: 50,
    description: 'Resolving multiple delayed tasks concurrently and aggregating results.',
    code: `const delay = (ms, val) =>
  new Promise((resolve) => setTimeout(() => resolve(val), ms));

const [first, second] = await Promise.all([
  delay(100, "alpha"),
  delay(150, "beta"),
]);
console.log(first, second);`,
  },

  // ── TypeScript ──
  {
    id: 'ts-01',
    number: 'VI.01',
    language: 'typescript',
    title: 'Typed Interface & Object',
    category: 'Interfaces',
    difficulty: 'Beginner',
    estimatedSeconds: 35,
    description: 'Defining a clean interface contract with optional metadata.',
    code: `interface Session {
  id: string;
  wpm: number;
  accuracy: number;
  note?: string;
}

const latest: Session = { id: "s1", wpm: 54, accuracy: 97.5 };`,
  },
  {
    id: 'ts-02',
    number: 'VI.02',
    language: 'typescript',
    title: 'Generic Lookup Helper',
    category: 'Generics',
    difficulty: 'Intermediate',
    estimatedSeconds: 45,
    description: 'Constraining a generic key argument with keyof.',
    code: `function pick<T, K extends keyof T>(item: T, key: K): T[K] {
  return item[key];
}

const user = { name: "Nadia", role: "Editor" };
const role = pick(user, "role");`,
  },
  {
    id: 'ts-03',
    number: 'VI.03',
    language: 'typescript',
    title: 'Discriminated Union Reducer',
    category: 'Utility Types',
    difficulty: 'Advanced',
    estimatedSeconds: 60,
    description: 'Exhaustive switch handling over a discriminated union action type.',
    code: `type Action =
  | { type: "start" }
  | { type: "tick"; seconds: number }
  | { type: "reset" };

function reduce(state: number, action: Action): number {
  switch (action.type) {
    case "start": return state;
    case "tick": return state + action.seconds;
    case "reset": return 0;
  }
}`,
  },

  // ── HTML ──
  {
    id: 'html-01',
    number: 'VII.01',
    language: 'html',
    title: 'Semantic Article Header',
    category: 'Semantic Sections',
    difficulty: 'Beginner',
    estimatedSeconds: 35,
    description: 'Clean HTML5 article landmark with heading and descriptive paragraph.',
    code: `<article class="sheet">
  <header>
    <h1>Typographic Rhythm</h1>
    <p>On steady cadence and clear keystrokes.</p>
  </header>
</article>`,
  },
  {
    id: 'html-02',
    number: 'VII.02',
    language: 'html',
    title: 'Accessible Login Form',
    category: 'Forms and Inputs',
    difficulty: 'Intermediate',
    estimatedSeconds: 45,
    description: 'Label-linked input controls with explicit types and submit button.',
    code: `<form action="/search" method="get">
  <label for="query">Archive Query</label>
  <input id="query" name="q" type="search" required />
  <button type="submit">Search Index</button>
</form>`,
  },
  {
    id: 'html-03',
    number: 'VII.03',
    language: 'html',
    title: 'Data Ledger Table',
    category: 'Tables',
    difficulty: 'Intermediate',
    estimatedSeconds: 50,
    description: 'Structured table markup with thead, tbody, and scoped headers.',
    code: `<table>
  <thead>
    <tr><th>Language</th><th>Best WPM</th></tr>
  </thead>
  <tbody>
    <tr><td>Python</td><td>62</td></tr>
    <tr><td>TypeScript</td><td>58</td></tr>
  </tbody>
</table>`,
  },

  // ── CSS ──
  {
    id: 'css-01',
    number: 'VIII.01',
    language: 'css',
    title: 'Custom Properties & Paper Card',
    category: 'Selectors and Colors',
    difficulty: 'Beginner',
    estimatedSeconds: 40,
    description: 'Root design tokens paired with a crisp framed surface.',
    code: `:root {
  --bg: #f3ebdd;
  --ink: #29251f;
  --rule: #d8cbb6;
}

.card {
  background: var(--bg);
  color: var(--ink);
  border: 1px solid var(--rule);
}`,
  },
  {
    id: 'css-02',
    number: 'VIII.02',
    language: 'css',
    title: 'Responsive Grid Layout',
    category: 'Grid Layout',
    difficulty: 'Intermediate',
    estimatedSeconds: 45,
    description: 'Fluid multi-column CSS Grid using auto-fit and minmax.',
    code: `.archive-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
  padding: 2rem;
}`,
  },
  {
    id: 'css-03',
    number: 'VIII.03',
    language: 'css',
    title: 'Media Query & Focus Transition',
    category: 'Media Queries',
    difficulty: 'Advanced',
    estimatedSeconds: 50,
    description: 'Refining layout spacing on narrow screens and animating opacity cleanly.',
    code: `.nav-link {
  opacity: 0.78;
  transition: opacity 160ms ease;
}

.nav-link:hover,
.nav-link:focus-visible {
  opacity: 1;
}

@media (max-width: 640px) {
  .archive-grid { padding: 1rem; gap: 1rem; }
}`,
  },

  // ── SQL ──
  {
    id: 'sql-01',
    number: 'IX.01',
    language: 'sql',
    title: 'Filtered SELECT Query',
    category: 'SELECT Queries',
    difficulty: 'Beginner',
    estimatedSeconds: 30,
    description: 'Selecting recent high-accuracy typing records ordered by speed.',
    code: `SELECT language, wpm, accuracy
FROM sessions
WHERE accuracy >= 95.0
ORDER BY wpm DESC
LIMIT 10;`,
  },
  {
    id: 'sql-02',
    number: 'IX.02',
    language: 'sql',
    title: 'Grouped Language Averages',
    category: 'Aggregations',
    difficulty: 'Intermediate',
    estimatedSeconds: 45,
    description: 'Computing session count, average speed, and peak WPM per language.',
    code: `SELECT language, COUNT(*) AS runs, ROUND(AVG(wpm), 1) AS avg_wpm
FROM sessions
GROUP BY language
HAVING COUNT(*) >= 3
ORDER BY avg_wpm DESC;`,
  },
  {
    id: 'sql-03',
    number: 'IX.03',
    language: 'sql',
    title: 'Inner Join with Schema',
    category: 'Joins',
    difficulty: 'Advanced',
    estimatedSeconds: 55,
    description: 'Joining authors and manuscripts while checking publication status.',
    code: `SELECT m.title, a.full_name, m.year
FROM manuscripts AS m
INNER JOIN authors AS a ON a.id = m.author_id
WHERE m.published = 1 AND m.year >= 1995
ORDER BY m.year ASC;`,
  },

  // ── PHP ──
  {
    id: 'php-01',
    number: 'X.01',
    language: 'php',
    title: 'Variables and Echo Output',
    category: 'Variables and Echo',
    difficulty: 'Beginner',
    estimatedSeconds: 30,
    description: 'Basic PHP variable interpolation with dollar sigils.',
    code: `<?php
$language = "PHP";
$sessions = 12;
echo "Completed {$sessions} {$language} drills.";`,
  },
  {
    id: 'php-02',
    number: 'X.02',
    language: 'php',
    title: 'Associative Array Foreach',
    category: 'Arrays',
    difficulty: 'Intermediate',
    estimatedSeconds: 45,
    description: 'Iterating key-value pairs using double-arrow syntax.',
    code: `$scores = ["C" => 44, "Python" => 58, "SQL" => 52];
foreach ($scores as $lang => $wpm) {
  if ($wpm >= 50) {
    echo "{$lang}: {$wpm} WPM\\n";
  }
}`,
  },
  {
    id: 'php-03',
    number: 'X.03',
    language: 'php',
    title: 'Prepared PDO Statement',
    category: 'Database Queries',
    difficulty: 'Advanced',
    estimatedSeconds: 55,
    description: 'Parameterized lookup protecting against injection with PDO.',
    code: `function findUser(PDO $pdo, string $email): ?array {
  $stmt = $pdo->prepare("SELECT id, name FROM users WHERE email = :email");
  $stmt->execute([":email" => $email]);
  $row = $stmt->fetch(PDO::FETCH_ASSOC);
  return $row ?: null;
}`,
  },
];
