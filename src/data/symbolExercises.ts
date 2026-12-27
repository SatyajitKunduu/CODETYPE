import type { Exercise, SymbolCategory } from '../types';

export interface SymbolCategoryMeta {
  id: SymbolCategory;
  title: string;
  preview: string;
  description: string;
}

export const SYMBOL_CATEGORIES: SymbolCategoryMeta[] = [
  {
    id: 'brackets',
    title: 'Bracket Practice',
    preview: '{ }  [ ]  ( )  < >',
    description: 'Build instinctive right-pinky reach for braces, brackets, parentheses, and angle delimiters.',
  },
  {
    id: 'operators',
    title: 'Operator Practice',
    preview: '=  ==  ===  !=  &&  ||  ++  --  =>  ->',
    description: 'Master compound assignment, comparison, arrow, pointer, and exponentiation sequences.',
  },
  {
    id: 'punctuation',
    title: 'Punctuation Practice',
    preview: ";  :  '  \"  `  /  \\",
    description: 'Drill terminators, colons, string quotes, template backticks, and slash directions.',
  },
  {
    id: 'special',
    title: 'Special Character Practice',
    preview: '#  @  $  %  &  |  !  ??  **',
    description: 'Train high-row Shift symbols used in decorators, PHP variables, CSS IDs, and bitwise logic.',
  },
  {
    id: 'mixed',
    title: 'Mixed Symbol Practice',
    preview: '({ [a ?? b] => $c->d })',
    description: 'Combine nested brackets, arrows, quotes, and operators in realistic dense syntax patterns.',
  },
];

export const SYMBOL_EXERCISES: Exercise[] = [
  {
    id: 'sym-brackets-1',
    number: 'S-01',
    language: 'symbols',
    symbolCategory: 'brackets',
    title: 'Nested Brace & Parenthesis Cadence',
    category: 'Bracket Practice',
    difficulty: 'Beginner',
    estimatedSeconds: 45,
    description: 'Alternating pairs of curly braces, square brackets, parentheses, and angle brackets.',
    code: `{ } [ ] ( ) < >
({}) [()] <[]> {()}
Array<Map<string, number>>
fn(items[0], { a: [1, 2], b: (3) })
{ [ ( < > ) ] } { ( [ ] ) }`,
  },
  {
    id: 'sym-brackets-2',
    number: 'S-02',
    language: 'symbols',
    symbolCategory: 'brackets',
    title: 'Deep Delimiter Closure',
    category: 'Bracket Practice',
    difficulty: 'Intermediate',
    estimatedSeconds: 50,
    description: 'Multi-level bracket nesting modeled on TypeScript generics and JSON payloads.',
    code: `Record<string, Array<{ id: number; tags: string[] }>>
matrix[i][j] = (rows[i] ?? [0])[j]
dispatch({ type: "SAVE", payload: [{ ok: true }] })
std::vector<std::pair<int, int>> edges = {{0, 1}, {1, 2}};`,
  },
  {
    id: 'sym-operators-1',
    number: 'S-03',
    language: 'symbols',
    symbolCategory: 'operators',
    title: 'Equality, Logic & Arrow Operators',
    category: 'Operator Practice',
    difficulty: 'Beginner',
    estimatedSeconds: 50,
    description: 'Rapid transitions between single, double, and triple comparison and arrow tokens.',
    code: `= == === != !== && || !
+ ++ - -- * ** / %
x += 1; y -= 2; z *= 3;
const ok = (a === b) && (c !== d) || !e;
const sq = (n) => n ** 2;`,
  },
  {
    id: 'sym-operators-2',
    number: 'S-04',
    language: 'symbols',
    symbolCategory: 'operators',
    title: 'Pointer & Nullish Expressions',
    category: 'Operator Practice',
    difficulty: 'Intermediate',
    estimatedSeconds: 55,
    description: 'Train C/PHP member arrows alongside modern nullish coalescing operators.',
    code: `node->next = prev->next;
node->value += delta++;
const name = input?.trim() ?? "Anonymous";
if (count-- > 0 && flag != 0) { sum %= 100; }
const ratio = (a && b) ? (a / b) : (c ** 2);`,
  },
  {
    id: 'sym-punctuation-1',
    number: 'S-05',
    language: 'symbols',
    symbolCategory: 'punctuation',
    title: 'Quotes, Backticks & Slashes',
    category: 'Punctuation Practice',
    difficulty: 'Beginner',
    estimatedSeconds: 45,
    description: 'Distinguish single quotes, double quotes, backticks, forward slashes, and backslashes.',
    code: `; : ' " \` / \\
"path\\to\\file.txt"
'https://archive.example/index.html'
\`Hello, \${user.name}: "ready";\`
const esc = "line1\\nline2\\t\\"quoted\\"";`,
  },
  {
    id: 'sym-special-1',
    number: 'S-06',
    language: 'symbols',
    symbolCategory: 'special',
    title: 'Number-Row Modifiers & Sigils',
    category: 'Special Character Practice',
    difficulty: 'Intermediate',
    estimatedSeconds: 50,
    description: 'High-row symbols common to C macros, Python decorators, PHP variables, and CSS selectors.',
    code: `#include <stdio.h>
@decorator(flag=True)
$total = ($price * $qty) % 100;
#main | &mask | !flag ?? $fallback
a ** b + c % d != (e & f) || g`,
  },
  {
    id: 'sym-mixed-1',
    number: 'S-07',
    language: 'symbols',
    symbolCategory: 'mixed',
    title: 'Archival Symbol Symphony',
    category: 'Mixed Symbol Practice',
    difficulty: 'Advanced',
    estimatedSeconds: 65,
    description: 'All 33 core programming symbols interwoven in dense, realistic code idioms.',
    code: `// Symbol drill: { } [ ] ( ) < > ; : ' " \` / \\ | & && || ! != = == === + ++ - -- * ** % ?? => -> # @ $
const map = <T>(xs: T[]) => xs.filter((x) => x !== null && (x ?? "") != "");
$user->role === "admin" ? $mask |= 0x04 : $errors[] = \`denied@\${$id}\`;
for (let i = 0; i < n; i++) { acc += (i ** 2) % 7; if (!(i & 1)) acc--; }
#define SQR(x) ((x) * (x))`,
  },
];
