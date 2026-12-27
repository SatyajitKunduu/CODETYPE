import type { Exercise } from '../types';

export const CORE_EXERCISES: Exercise[] = [
  // ── C ──
  {
    id: 'c-01',
    number: 'I.01',
    language: 'c',
    title: 'Hello Standard Output',
    category: 'Basic Syntax',
    difficulty: 'Beginner',
    estimatedSeconds: 30,
    description: 'Minimal C entry point printing a formatted greeting line.',
    code: `#include <stdio.h>

int main(void) {
  printf("Hello, archive!\\n");
  return 0;
}`,
  },
  {
    id: 'c-02',
    number: 'I.02',
    language: 'c',
    title: 'Variables and Conditional Branch',
    category: 'If-Else',
    difficulty: 'Beginner',
    estimatedSeconds: 40,
    description: 'Reading typed numeric values and classifying a passing score.',
    code: `int score = 86;
const char *grade = "F";

if (score >= 90) {
  grade = "A";
} else if (score >= 75) {
  grade = "B";
} else {
  grade = "C";
}
printf("Score: %d (%s)\\n", score, grade);`,
  },
  {
    id: 'c-03',
    number: 'I.03',
    language: 'c',
    title: 'Array Summation Loop',
    category: 'Arrays',
    difficulty: 'Intermediate',
    estimatedSeconds: 45,
    description: 'Computing the mean of a fixed integer array with a for loop.',
    code: `int sumArray(const int values[], int count) {
  int total = 0;
  for (int i = 0; i < count; i++) {
    total += values[i];
  }
  return total;
}`,
  },
  {
    id: 'c-04',
    number: 'I.04',
    language: 'c',
    title: 'Swapping Values via Pointers',
    category: 'Pointers',
    difficulty: 'Intermediate',
    estimatedSeconds: 40,
    description: 'Dereferencing integer pointers to exchange two values in place.',
    code: `void swap(int *left, int *right) {
  int temp = *left;
  *left = *right;
  *right = temp;
}`,
  },
  {
    id: 'c-05',
    number: 'I.05',
    language: 'c',
    title: 'Struct Record and File Output',
    category: 'Structures',
    difficulty: 'Advanced',
    estimatedSeconds: 65,
    description: 'Defining a compact record struct and appending formatted lines to a file handle.',
    code: `typedef struct {
  int id;
  char title[64];
  double rating;
} Book;

int writeRecord(const char *path, const Book *b) {
  FILE *fp = fopen(path, "a");
  if (fp == NULL) {
    return -1;
  }
  fprintf(fp, "%d,%s,%.2f\\n", b->id, b->title, b->rating);
  fclose(fp);
  return 0;
}`,
  },

  // ── C++ ──
  {
    id: 'cpp-01',
    number: 'II.01',
    language: 'cpp',
    title: 'Stream Output Basics',
    category: 'Basic Syntax',
    difficulty: 'Beginner',
    estimatedSeconds: 30,
    description: 'Standard C++ stream insertion with explicit namespace qualification.',
    code: `#include <iostream>

int main() {
  std::cout << "Typing in C++" << std::endl;
  return 0;
}`,
  },
  {
    id: 'cpp-02',
    number: 'II.02',
    language: 'cpp',
    title: 'Range-Based Vector Iteration',
    category: 'Loops',
    difficulty: 'Beginner',
    estimatedSeconds: 40,
    description: 'Summing values inside a std::vector using a modern range loop.',
    code: `#include <vector>

int sumEven(const std::vector<int>& nums) {
  int sum = 0;
  for (int n : nums) {
    if (n % 2 == 0) sum += n;
  }
  return sum;
}`,
  },
  {
    id: 'cpp-03',
    number: 'II.03',
    language: 'cpp',
    title: 'Counter Class Definition',
    category: 'Classes',
    difficulty: 'Intermediate',
    estimatedSeconds: 50,
    description: 'Encapsulating private state with const-correct member methods.',
    code: `class Counter {
private:
  int value_;

public:
  explicit Counter(int start = 0) : value_(start) {}
  void increment() { value_++; }
  int value() const { return value_; }
};`,
  },
  {
    id: 'cpp-04',
    number: 'II.04',
    language: 'cpp',
    title: 'Virtual Inheritance Interface',
    category: 'Inheritance',
    difficulty: 'Advanced',
    estimatedSeconds: 60,
    description: 'Abstract base shape and derived override calculating area.',
    code: `class Shape {
public:
  virtual ~Shape() = default;
  virtual double area() const = 0;
};

class Rectangle : public Shape {
  double width_, height_;
public:
  Rectangle(double w, double h) : width_(w), height_(h) {}
  double area() const override { return width_ * height_; }
};`,
  },
  {
    id: 'cpp-05',
    number: 'II.05',
    language: 'cpp',
    title: 'STL Sorting with Lambda',
    category: 'STL',
    difficulty: 'Advanced',
    estimatedSeconds: 55,
    description: 'Sorting a vector of strings by length with std::sort and a lambda.',
    code: `#include <algorithm>
#include <string>
#include <vector>

void sortByLength(std::vector<std::string>& words) {
  std::sort(words.begin(), words.end(),
    [](const std::string& a, const std::string& b) {
      return a.size() < b.size();
    });
}`,
  },

  // ── Python ──
  {
    id: 'py-01',
    number: 'III.01',
    language: 'python',
    title: 'Variables and Formatted Output',
    category: 'Print and Input',
    difficulty: 'Beginner',
    estimatedSeconds: 30,
    description: 'Clean f-string formatting with simple variable assignments.',
    code: `author = "Ada Lovelace"
year = 1843
print(f"{author} published notes in {year}.")`,
  },
  {
    id: 'py-02',
    number: 'III.02',
    language: 'python',
    title: 'Conditional Grading Function',
    category: 'Conditional Statements',
    difficulty: 'Beginner',
    estimatedSeconds: 35,
    description: 'Using if, elif, and else blocks with consistent two-space indentation.',
    code: `def classify(score):
  if score >= 90:
    return "Distinction"
  elif score >= 75:
    return "Merit"
  else:
    return "Pass"`,
  },
  {
    id: 'py-03',
    number: 'III.03',
    language: 'python',
    title: 'List Comprehension Filter',
    category: 'Lists and Tuples',
    difficulty: 'Intermediate',
    estimatedSeconds: 40,
    description: 'Filtering and transforming numeric entries in a concise expression.',
    code: `numbers = [3, 8, 12, 5, 19, 24]
evens = [n * n for n in numbers if n % 2 == 0]
pair = (min(evens), max(evens))
print(f"Range: {pair[0]} to {pair[1]}")`,
  },
  {
    id: 'py-04',
    number: 'III.04',
    language: 'python',
    title: 'Dictionary Word Frequency',
    category: 'Dictionaries',
    difficulty: 'Intermediate',
    estimatedSeconds: 50,
    description: 'Tallying word counts safely using dict.get defaults.',
    code: `def count_words(sentence):
  counts = {}
  for token in sentence.lower().split():
    counts[token] = counts.get(token, 0) + 1
  return counts`,
  },
  {
    id: 'py-05',
    number: 'III.05',
    language: 'python',
    title: 'Ledger Class and File Writer',
    category: 'File Handling',
    difficulty: 'Advanced',
    estimatedSeconds: 60,
    description: 'Combining object-oriented methods with context-managed file I/O.',
    code: `class Ledger:
  def __init__(self, owner):
    self.owner = owner
    self.entries = []

  def add(self, label, amount):
    self.entries.append((label, float(amount)))

  def save(self, path):
    with open(path, "w", encoding="utf-8") as fh:
      for label, amount in self.entries:
        fh.write(f"{label}: {amount:.2f}\\n")`,
  },

  // ── Java ──
  {
    id: 'java-01',
    number: 'IV.01',
    language: 'java',
    title: 'Typed Variables and Print',
    category: 'Variables',
    difficulty: 'Beginner',
    estimatedSeconds: 35,
    description: 'Basic Java main method declaring primitive types and output.',
    code: `public class Greeting {
  public static void main(String[] args) {
    int chapter = 1;
    String title = "Foundations";
    System.out.println(chapter + ". " + title);
  }
}`,
  },
  {
    id: 'java-02',
    number: 'IV.02',
    language: 'java',
    title: 'Iterative Factorial Method',
    category: 'Methods',
    difficulty: 'Intermediate',
    estimatedSeconds: 45,
    description: 'Static helper method using a bounded loop and long accumulator.',
    code: `public static long factorial(int n) {
  long result = 1L;
  for (int i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}`,
  },
  {
    id: 'java-03',
    number: 'IV.03',
    language: 'java',
    title: 'Student Model Class',
    category: 'Classes',
    difficulty: 'Intermediate',
    estimatedSeconds: 50,
    description: 'Immutable fields initialized by a constructor with accessor methods.',
    code: `public class Student {
  private final String name;
  private final int score;

  public Student(String name, int score) {
    this.name = name;
    this.score = score;
  }

  public boolean passed() {
    return this.score >= 60;
  }
}`,
  },
  {
    id: 'java-04',
    number: 'IV.04',
    language: 'java',
    title: 'Guarded Parsing with Try-Catch',
    category: 'Exception Handling',
    difficulty: 'Advanced',
    estimatedSeconds: 55,
    description: 'Safe integer parsing with explicit NumberFormatException handling.',
    code: `public static int parseOrDefault(String raw, int fallback) {
  try {
    return Integer.parseInt(raw.trim());
  } catch (NumberFormatException ex) {
    System.err.println("Invalid number: " + raw);
    return fallback;
  } finally {
    raw = null;
  }
}`,
  },

  // ── C# ──
  {
    id: 'cs-01',
    number: 'XI.01',
    language: 'csharp',
    title: 'Variables and Interpolation',
    category: 'Variables and Types',
    difficulty: 'Beginner',
    estimatedSeconds: 30,
    description: 'Declaring strongly typed locals and writing interpolated strings.',
    code: `int words = 420;
double minutes = 8.5;
double rate = words / minutes;
Console.WriteLine($"Speed: {rate:F1} WPM");`,
  },
  {
    id: 'cs-02',
    number: 'XI.02',
    language: 'csharp',
    title: 'Record and Pattern Check',
    category: 'Classes and Records',
    difficulty: 'Intermediate',
    estimatedSeconds: 45,
    description: 'Concise C# record declaration with a static validation method.',
    code: `public record Book(string Title, int Pages) {
  public bool IsLong() => Pages >= 300;
}

var monograph = new Book("Elements of Style", 105);
Console.WriteLine(monograph.IsLong());`,
  },
  {
    id: 'cs-03',
    number: 'XI.03',
    language: 'csharp',
    title: 'LINQ Filtering Pipeline',
    category: 'LINQ',
    difficulty: 'Intermediate',
    estimatedSeconds: 50,
    description: 'Chaining Where, OrderByDescending, and Select on an array.',
    code: `var topScores = scores
  .Where(s => s >= 80)
  .OrderByDescending(s => s)
  .Take(3)
  .Select(s => $"Score: {s}%")
  .ToList();`,
  },
  {
    id: 'cs-04',
    number: 'XI.04',
    language: 'csharp',
    title: 'Asynchronous Data Fetcher',
    category: 'Async/Await',
    difficulty: 'Advanced',
    estimatedSeconds: 55,
    description: 'Reading a remote text payload safely with async Task and HttpClient.',
    code: `public async Task<string> FetchNoteAsync(HttpClient client, string url) {
  using var response = await client.GetAsync(url);
  response.EnsureSuccessStatusCode();
  return await response.Content.ReadAsStringAsync();
}`,
  },
];
