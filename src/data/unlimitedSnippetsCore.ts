import type { Exercise } from '../types';

export const UNLIMITED_CORE_SNIPPETS: Exercise[] = [
  // C
  {
    id: 'uc-01',
    number: 'U-C1',
    language: 'c',
    title: 'String Length Pointer Scan',
    category: 'Pointers',
    difficulty: 'Intermediate',
    estimatedSeconds: 30,
    description: 'Walk a null-terminated character array using pointer arithmetic.',
    code: `size_t str_len(const char *s) {
  const char *p = s;
  while (*p != '\\0') p++;
  return (size_t)(p - s);
}`,
  },
  {
    id: 'uc-02',
    number: 'U-C2',
    language: 'c',
    title: 'Binary Search Loop',
    category: 'Arrays',
    difficulty: 'Intermediate',
    estimatedSeconds: 45,
    description: 'Iterative binary search over a sorted integer array.',
    code: `int bsearch_int(const int a[], int n, int key) {
  int lo = 0, hi = n - 1;
  while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == key) return mid;
    if (a[mid] < key) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
  },
  {
    id: 'uc-03',
    number: 'U-C3',
    language: 'c',
    title: 'Euclidean GCD Function',
    category: 'Functions',
    difficulty: 'Beginner',
    estimatedSeconds: 25,
    description: 'Compute greatest common divisor using modulo iteration.',
    code: `int gcd(int a, int b) {
  while (b != 0) {
    int rem = a % b;
    a = b;
    b = rem;
  }
  return a;
}`,
  },
  {
    id: 'uc-04',
    number: 'U-C4',
    language: 'c',
    title: 'Reverse Array In Place',
    category: 'Arrays',
    difficulty: 'Beginner',
    estimatedSeconds: 30,
    description: 'Two-index swap reversing elements without extra memory.',
    code: `void reverse(int arr[], int len) {
  for (int i = 0, j = len - 1; i < j; i++, j--) {
    int tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
}`,
  },
  {
    id: 'uc-05',
    number: 'U-C5',
    language: 'c',
    title: 'Bit Flag Mask Helpers',
    category: 'Basic Syntax',
    difficulty: 'Intermediate',
    estimatedSeconds: 25,
    description: 'Set, clear, and check bit flags using bitwise operators.',
    code: `unsigned int set_bit(unsigned int mask, int pos) {
  return mask | (1u << pos);
}
int has_bit(unsigned int mask, int pos) {
  return (mask & (1u << pos)) != 0;
}`,
  },

  // C++
  {
    id: 'ucpp-01',
    number: 'U-PP1',
    language: 'cpp',
    title: 'Template Clamp Helper',
    category: 'Functions',
    difficulty: 'Intermediate',
    estimatedSeconds: 25,
    description: 'Generic clamp function using const references.',
    code: `template <typename T>
const T& clampVal(const T& v, const T& lo, const T& hi) {
  if (v < lo) return lo;
  if (v > hi) return hi;
  return v;
}`,
  },
  {
    id: 'ucpp-02',
    number: 'U-PP2',
    language: 'cpp',
    title: 'Map Word Counter',
    category: 'STL',
    difficulty: 'Intermediate',
    estimatedSeconds: 35,
    description: 'Count token occurrences with std::unordered_map.',
    code: `std::unordered_map<std::string, int> countTokens(
    const std::vector<std::string>& items) {
  std::unordered_map<std::string, int> freq;
  for (const auto& word : items) freq[word]++;
  return freq;
}`,
  },
  {
    id: 'ucpp-03',
    number: 'U-PP3',
    language: 'cpp',
    title: 'RAII Scope Guard Struct',
    category: 'Classes',
    difficulty: 'Advanced',
    estimatedSeconds: 35,
    description: 'Minimal non-copyable timer-style scope wrapper.',
    code: `struct Point {
  double x = 0.0;
  double y = 0.0;
  double distanceSq(const Point& other) const {
    double dx = x - other.x, dy = y - other.y;
    return dx * dx + dy * dy;
  }
};`,
  },
  {
    id: 'ucpp-04',
    number: 'U-PP4',
    language: 'cpp',
    title: 'Vector Filter Copy',
    category: 'STL',
    difficulty: 'Beginner',
    estimatedSeconds: 30,
    description: 'Collect positive numbers into a new vector.',
    code: `std::vector<int> positives(const std::vector<int>& src) {
  std::vector<int> out;
  for (int x : src) {
    if (x > 0) out.push_back(x);
  }
  return out;
}`,
  },

  // Python
  {
    id: 'upy-01',
    number: 'U-PY1',
    language: 'python',
    title: 'Safe Dictionary Lookup',
    category: 'Dictionaries',
    difficulty: 'Beginner',
    estimatedSeconds: 25,
    description: 'Normalize key strings and return fallback defaults.',
    code: `def lookup(table, key, default=None):
  cleaned = key.strip().lower()
  return table.get(cleaned, default)

print(lookup({"py": "Python"}, " PY "))`,
  },
  {
    id: 'upy-02',
    number: 'U-PY2',
    language: 'python',
    title: 'Fibonacci Generator',
    category: 'Functions',
    difficulty: 'Intermediate',
    estimatedSeconds: 30,
    description: 'Yield Fibonacci numbers lazily using tuple unpacking.',
    code: `def fib(limit):
  a, b = 0, 1
  while a <= limit:
    yield a
    a, b = b, a + b

print(list(fib(50)))`,
  },
  {
    id: 'upy-03',
    number: 'U-PY3',
    language: 'python',
    title: 'Unique Sorted Tags',
    category: 'Lists and Tuples',
    difficulty: 'Beginner',
    estimatedSeconds: 25,
    description: 'Deduplicate and sort string tags cleanly.',
    code: `raw = ["Python", "sql", "python", "CSS", "SQL"]
tags = sorted({item.strip().lower() for item in raw})
print(", ".join(tags))`,
  },
  {
    id: 'upy-04',
    number: 'U-PY4',
    language: 'python',
    title: 'JSON Config Reader',
    category: 'File Handling',
    difficulty: 'Intermediate',
    estimatedSeconds: 35,
    description: 'Load JSON safely with explicit UTF-8 encoding.',
    code: `import json

def read_config(path):
  try:
    with open(path, "r", encoding="utf-8") as fh:
      return json.load(fh)
  except FileNotFoundError:
    return {}`,
  },
  {
    id: 'upy-05',
    number: 'U-PY5',
    language: 'python',
    title: 'Dataclass Record Model',
    category: 'Classes and Objects',
    difficulty: 'Intermediate',
    estimatedSeconds: 35,
    description: 'Compact typed dataclass with a computed property.',
    code: `from dataclasses import dataclass

@dataclass
class Drill:
  title: str
  wpm: int
  accuracy: float

  def passed(self) -> bool:
    return self.accuracy >= 92.0`,
  },

  // Java
  {
    id: 'ujv-01',
    number: 'U-JV1',
    language: 'java',
    title: 'Reverse String Builder',
    category: 'Methods',
    difficulty: 'Beginner',
    estimatedSeconds: 25,
    description: 'Reverse a string efficiently with StringBuilder.',
    code: `public static String reverse(String input) {
  if (input == null) return "";
  return new StringBuilder(input).reverse().toString();
}`,
  },
  {
    id: 'ujv-02',
    number: 'U-JV2',
    language: 'java',
    title: 'Array Maximum Finder',
    category: 'Loops',
    difficulty: 'Beginner',
    estimatedSeconds: 30,
    description: 'Enhanced for-loop locating the largest integer value.',
    code: `public static int findMax(int[] values) {
  int max = values[0];
  for (int v : values) {
    if (v > max) max = v;
  }
  return max;
}`,
  },
  {
    id: 'ujv-03',
    number: 'U-JV3',
    language: 'java',
    title: 'Map Frequency Counter',
    category: 'Classes',
    difficulty: 'Intermediate',
    estimatedSeconds: 35,
    description: 'Populate a HashMap using merge for concise tallying.',
    code: `Map<String, Integer> freq = new HashMap<>();
for (String word : words) {
  freq.merge(word.toLowerCase(), 1, Integer::sum);
}
System.out.println("Unique: " + freq.size());`,
  },
  {
    id: 'ujv-04',
    number: 'U-JV4',
    language: 'java',
    title: 'Bank Account Guard',
    category: 'Exception Handling',
    difficulty: 'Intermediate',
    estimatedSeconds: 40,
    description: 'Validate withdrawal amount before mutating balance.',
    code: `public void withdraw(double amount) {
  if (amount <= 0 || amount > balance) {
    throw new IllegalArgumentException("Invalid amount");
  }
  balance -= amount;
}`,
  },

  // C#
  {
    id: 'ucs-01',
    number: 'U-CS1',
    language: 'csharp',
    title: 'Guard Clause Validator',
    category: 'Control Flow',
    difficulty: 'Beginner',
    estimatedSeconds: 25,
    description: 'Null and whitespace check with ArgumentException.',
    code: `public static string CleanName(string? raw) {
  if (string.IsNullOrWhiteSpace(raw)) {
    return "Untitled";
  }
  return raw.Trim();
}`,
  },
  {
    id: 'ucs-02',
    number: 'U-CS2',
    language: 'csharp',
    title: 'Dictionary Safe Lookup',
    category: 'Methods',
    difficulty: 'Intermediate',
    estimatedSeconds: 30,
    description: 'Use TryGetValue to avoid unnecessary key exceptions.',
    code: `public int GetScore(Dictionary<string, int> map, string key) {
  return map.TryGetValue(key, out var value) ? value : 0;
}`,
  },
  {
    id: 'ucs-03',
    number: 'U-CS3',
    language: 'csharp',
    title: 'LINQ Grouping Summary',
    category: 'LINQ',
    difficulty: 'Intermediate',
    estimatedSeconds: 35,
    description: 'Group sessions by language and compute average WPM.',
    code: `var summary = sessions
  .GroupBy(s => s.Language)
  .Select(g => new { Lang = g.Key, Avg = g.Average(x => x.Wpm) })
  .OrderByDescending(x => x.Avg)
  .ToList();`,
  },
  {
    id: 'ucs-04',
    number: 'U-CS4',
    language: 'csharp',
    title: 'Switch Expression Rating',
    category: 'Control Flow',
    difficulty: 'Intermediate',
    estimatedSeconds: 30,
    description: 'Pattern-matching switch expression assigning tiers.',
    code: `string tier = wpm switch {
  >= 65 => "Master",
  >= 45 => "Fluent",
  >= 28 => "Steady",
  _ => "Apprentice"
};`,
  },
];
