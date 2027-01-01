# CODETYPE --- The Art of Typing Code

> **Master your keyboard. Master your code.**

CODETYPE is a coding-focused typing practice platform designed to help
students, programmers, and developers improve typing speed, accuracy,
keyboard familiarity, and muscle memory through real programming syntax.

Unlike traditional typing tutors that focus on ordinary paragraphs,
CODETYPE uses language-specific code snippets, programming symbols,
operators, indentation, and realistic coding patterns.

The visual direction combines the atmosphere of historical academic
papers and vintage documents with the functionality of a modern
developer workstation.

------------------------------------------------------------------------

## Table of Contents

-   [Project Overview](#project-overview)
-   [Goals](#goals)
-   [Core Features](#core-features)
-   [Supported Languages](#supported-languages)
-   [Lesson Library](#lesson-library)
-   [Progressive Difficulty and Code
    Length](#progressive-difficulty-and-code-length)
-   [Practice Modes](#practice-modes)
-   [Typing Engine](#typing-engine)
-   [Programming Symbol Training](#programming-symbol-training)
-   [Sound System](#sound-system)
-   [Virtual Keyboard](#virtual-keyboard)
-   [Performance and Progress
    Tracking](#performance-and-progress-tracking)
-   [Design System](#design-system)
-   [Technical Architecture](#technical-architecture)
-   [Offline and Data Persistence](#offline-and-data-persistence)
-   [Accessibility and
    Responsiveness](#accessibility-and-responsiveness)
-   [Suggested Project Structure](#suggested-project-structure)
-   [Getting Started](#getting-started)
-   [Development Roadmap](#development-roadmap)
-   [Quality and Validation
    Checklist](#quality-and-validation-checklist)
-   [Contributing](#contributing)
-   [License](#license)

------------------------------------------------------------------------

## Project Overview

**Project name:** CODETYPE\
**Tagline:** The Art of Typing Code\
**Category:** Coding Typing Practice / Developer Learning Tool\
**Primary audience:** Students, beginner programmers, coding learners,
and developers.

CODETYPE aims to provide a focused environment where users can practise
typing code for a selected programming language. Users should be able to
choose a language, select a lesson or practice mode, type code character
by character, and review detailed performance results.

The platform is intended to support repeated practice without artificial
session or lesson limits. The initial lesson library target is at least
100 lessons for each supported language.

> **Project status:** This README describes the intended product scope
> and technical direction. A feature should only be marked as
> implemented after it has been built and tested in the application.

------------------------------------------------------------------------

## Goals

1.  Improve coding typing speed (WPM and CPM).
2.  Improve typing accuracy and reduce mistakes.
3.  Build familiarity with programming symbols and keyboard
    combinations.
4.  Provide language-specific typing exercises.
5.  Increase lesson difficulty progressively.
6.  Increase code length as users advance through lessons.
7.  Give users flexible timed and untimed practice.
8.  Track progress across languages and practice modes.
9.  Provide a pleasant, distraction-free, responsive experience.
10. Support offline access to the application and locally available
    lessons.

------------------------------------------------------------------------

## Core Features

### 1. Language-specific practice

Users can select a programming language and practise only code relevant
to that language.

Each language should have its own: - Lesson collection. - Syntax and
keyword examples. - Difficulty progression. - Practice history. -
Performance statistics.

### 2. Lesson Library

A dedicated library organises lessons by language, topic, and
difficulty.

### 3. Unlimited Time Practice

Users can choose a practice duration or practise without a timer. When a
snippet is completed, the next snippet should load automatically without
resetting the session timer or statistics.

### 4. Unlimited Lessons

The lesson library should be expandable beyond its initial collection.
The initial target is 100 lessons per supported language.

### 5. Symbol Training

A dedicated mode focuses on programming symbols, punctuation, operators,
brackets, and keyboard combinations.

### 6. Live typing feedback

During practice, users should see: - Correctly typed characters. -
Incorrect characters. - Current typing position. - WPM and CPM. -
Accuracy. - Error count. - Elapsed or remaining time.

### 7. Results and practice history

Each completed session should produce a result summary and be saved
locally for later review.

------------------------------------------------------------------------

## Supported Languages

The initial target language list is:

  Language       Initial lesson target
  ------------ -----------------------
  C                                100
  C++                              100
  Python                           100
  Java                             100
  JavaScript                       100
  TypeScript                       100
  HTML                             100
  CSS                              100
  SQL                              100
  PHP                              100
  C#                               100
  **Total**                  **1,100**

The lesson count is a content target, not a claim that all lessons have
already been authored or verified.

Each language must use appropriate syntax and topics. For example,
Python lessons should not contain C syntax, and HTML lessons should
focus on markup rather than unrelated programming constructs.

------------------------------------------------------------------------

## Lesson Library

### Lesson content model

Each lesson should contain:

-   Stable unique lesson ID.
-   Lesson number.
-   Lesson title.
-   Programming language.
-   Difficulty level.
-   Topic or chapter.
-   Short learning objective.
-   Code snippet.
-   Estimated completion time.
-   Suggested WPM target.
-   Suggested accuracy target.

### Suggested lesson topics

#### C

-   Hello World
-   Variables and data types
-   Input and output
-   Operators
-   Conditional statements
-   Loops
-   Functions
-   Arrays
-   Strings
-   Pointers
-   Structures
-   Unions
-   File handling
-   Dynamic memory
-   Recursion

#### C++

-   Basic syntax
-   Variables and data types
-   Input and output
-   Conditions and loops
-   Functions
-   Arrays and strings
-   Pointers and references
-   Classes and objects
-   Constructors and destructors
-   Inheritance and polymorphism
-   Templates
-   STL containers and algorithms
-   Exception handling
-   File handling

#### Python

-   Print and input
-   Variables and data types
-   Operators
-   Conditions
-   Loops
-   Functions
-   Lists and tuples
-   Sets and dictionaries
-   String operations
-   Comprehensions
-   Modules and packages
-   File handling
-   Exceptions
-   Classes and objects
-   Iterators and generators

#### Java

-   Basic syntax
-   Variables and data types
-   Operators
-   Conditions and loops
-   Methods
-   Arrays and strings
-   Classes and objects
-   Constructors
-   Inheritance and interfaces
-   Collections
-   Exception handling
-   Generics
-   File handling
-   Streams

#### JavaScript

-   Variables and data types
-   Operators
-   Conditions and loops
-   Functions
-   Arrays and objects
-   Array methods
-   DOM
-   Events
-   Promises
-   Async/await
-   Modules
-   Error handling
-   Classes

#### TypeScript

-   Basic types
-   Type annotations
-   Interfaces
-   Type aliases
-   Functions
-   Arrays and tuples
-   Unions and intersections
-   Generics
-   Classes
-   Enums
-   Utility types
-   Modules

#### HTML

-   Document structure
-   Headings and paragraphs
-   Links and images
-   Lists
-   Tables
-   Forms and inputs
-   Semantic elements
-   Audio and video
-   Accessibility attributes
-   Metadata

#### CSS

-   Selectors
-   Colors and units
-   Typography
-   Box model
-   Display and positioning
-   Flexbox
-   Grid
-   Pseudo-classes
-   Pseudo-elements
-   Transitions and animations
-   Responsive design
-   Custom properties

#### SQL

-   SELECT and WHERE
-   ORDER BY
-   GROUP BY
-   Aggregate functions
-   INSERT, UPDATE, DELETE
-   Joins
-   Subqueries
-   Constraints
-   Views
-   Indexes
-   Transactions
-   Common table expressions

#### PHP

-   Basic syntax
-   Variables and data types
-   Operators
-   Conditions and loops
-   Functions
-   Arrays
-   Strings
-   Forms
-   Sessions and cookies
-   File handling
-   Classes and objects
-   Error handling
-   Database access

#### C

-   Basic syntax
-   Variables and data types
-   Operators
-   Conditions and loops
-   Methods
-   Arrays and collections
-   Classes and objects
-   Properties
-   Inheritance and interfaces
-   Generics
-   LINQ
-   Exception handling
-   Async and await
-   File handling

These are topic suggestions. The final lesson catalogue should be
reviewed for accuracy and balanced coverage.

------------------------------------------------------------------------

## Progressive Difficulty and Code Length

Difficulty must increase in two ways:

1.  **Conceptual complexity:** New syntax, programming concepts, nested
    structures, and more complex patterns.
2.  **Typing workload:** Longer snippets, more lines, more characters,
    and more varied symbols.

Increasing only the topic difficulty while keeping every snippet equally
short does not satisfy the intended progression.

### Target progression

  -------------------------------------------------------------------------
  Level                   Lesson range     Approximate code Typical
                                                     length structure
  --------------- -------------------- -------------------- ---------------
  Beginner                    001--025  20--100 characters, 2--5 short
                                       gradually increasing lines

  Elementary                  026--050  100--250 characters 5--10 lines

  Intermediate                051--075  250--500 characters 10--20 lines

  Advanced                    076--100          500--1,000+ 20--40 lines
                                                 characters 
  -------------------------------------------------------------------------

These are approximate targets. Code length should be adapted to the
selected language and should not be increased by repeating meaningless
lines.

### Progression requirements

-   Lesson 001 should be very easy.
-   Difficulty should increase gradually, not suddenly.
-   Lesson 025 should be a challenging beginner exercise.
-   Lesson 050 should be a challenging elementary exercise.
-   Lesson 075 should be a challenging intermediate exercise.
-   Lesson 100 should be a genuinely advanced exercise.
-   Every lesson should contain meaningful, valid code.
-   Avoid near-duplicate snippets and title-only variations.
-   Preserve correct indentation and formatting.

------------------------------------------------------------------------

## Practice Modes

### 1. Lesson Practice

Users select a lesson from the library and type its code.

### 2. Unlimited Time Practice

Available durations: - 1 minute - 2 minutes - 5 minutes - 10 minutes -
15 minutes - 30 minutes - Unlimited time (no timer) - Custom duration

When one snippet ends, load another snippet for the selected language.
Do not reset the timer or session statistics between snippets.

For untimed practice, users manually stop the session.

### 3. Beginner Mode

Short and simple snippets for new learners.

### 4. Intermediate Mode

Functions, loops, conditions, and moderately complex code.

### 5. Advanced Mode

Longer snippets, nested structures, and more complex programming
patterns.

### 6. Symbol Mode

Focused practice for programming symbols and keyboard combinations.

### 7. Blind Typing Mode

Users type without seeing the full code in advance, if this mode is
enabled in the implementation.

### 8. Time Challenge

Users attempt to complete a selected exercise within a chosen time.

### 9. Custom Practice

Users can paste their own code and practise typing it. Custom code
should remain local unless the user explicitly chooses to export or
share it.

------------------------------------------------------------------------

## Typing Engine

The typing engine is the central component of CODETYPE.

### Required behaviour

-   Display the target code in a monospaced font.
-   Show line numbers where appropriate.
-   Preserve whitespace and indentation.
-   Highlight correct characters in green.
-   Highlight incorrect characters in red.
-   Highlight the current character or caret position.
-   Track mistakes in real time.
-   Support Enter, Tab, Space, Backspace, punctuation, and symbols.
-   Provide restart and stop controls.
-   Automatically advance to the next snippet when appropriate.
-   Prevent duplicate input handling.
-   Keep the input responsive during sound playback and visual updates.

### Input accuracy

The engine should compare typed input with the target code character by
character. It should not silently autocorrect errors.

Backspace behaviour should be consistent and clearly defined. The
application should distinguish between the number of incorrect
keystrokes and the number of currently incorrect characters.

### Suggested metrics

**WPM (Words Per Minute)**

A conventional typing metric can be calculated using five characters as
one standard word:

`WPM = (correct characters / 5) / elapsed minutes`

**CPM (Characters Per Minute)**

`CPM = correct characters / elapsed minutes`

**Accuracy**

`Accuracy = (correct keystrokes / total counted keystrokes) × 100`

The implementation should define how corrections and Backspace are
counted and use the same rule consistently across all sessions. Avoid
division by zero before the first counted keystroke.

------------------------------------------------------------------------

## Programming Symbol Training

Programming requires frequent use of punctuation and symbols. CODETYPE
should provide focused exercises for:

### Brackets

-   `()`
-   `{}`
-   `[]`
-   `<>`

### Operators and punctuation

-   `;`
-   `:`
-   `,`
-   `.`
-   `=`
-   `==`
-   `===`
-   `!=`
-   `!==`
-   `+`
-   `++`
-   `-`
-   `--`
-   `*`
-   `**`
-   `/`
-   `%`
-   `&&`
-   `||`
-   `!`
-   `?`
-   `??`
-   `=>`
-   `->`
-   `&`
-   `|`
-   `^`
-   `~`

### Other common characters

-   Single and double quotes
-   Backticks
-   Backslash
-   Forward slash
-   Hash
-   At sign
-   Dollar sign
-   Underscore

Practice categories: - Bracket Practice - Operator Practice -
Punctuation Practice - Special Character Practice - Mixed Symbol
Practice

Include Shift-based combinations and a standard English QWERTY keyboard
layout.

------------------------------------------------------------------------

## Sound System

The default sound direction is a realistic, premium mechanical keyboard
rather than a vintage typewriter.

### Sound styles

-   Mechanical Keyboard (default)
-   Soft Mechanical Keyboard
-   Clicky Mechanical Keyboard
-   Silent Mode

### Sound events

Different sounds may be used for: - Normal character keys - Spacebar -
Enter - Backspace - Tab - Incorrect keypress - Exercise completion

### Sound settings

-   Sound on/off
-   Volume control from 0% to 100%
-   Sound-style selection
-   Special-key sounds on/off
-   Error sounds on/off
-   Sound preview

### Audio requirements

-   Keep sounds synchronised with keypresses.
-   Avoid noticeable latency.
-   Avoid excessively loud overlapping sounds.
-   Respect browser autoplay restrictions.
-   Start audio only after user interaction.
-   Persist user preferences locally.
-   Never allow audio playback to block typing input.

Sound assets should be original, appropriately licensed, or otherwise
cleared for use in a public repository.

------------------------------------------------------------------------

## Virtual Keyboard

An optional on-screen keyboard can help users understand key positions.

Suggested features: - Standard QWERTY layout. - Highlight the next
required key. - Show correct and incorrect keypresses. - Highlight Shift
combinations. - Provide a symbol-learning mode.

The virtual keyboard should be optional and should not obstruct the
typing workspace.

------------------------------------------------------------------------

## Performance and Progress Tracking

### Live statistics

During a session, display: - WPM - CPM - Accuracy - Errors - Correct
characters - Incorrect characters - Elapsed time - Remaining time, for
timed sessions - Session progress

### Session result

After a session, show: - Programming language - Practice mode -
Duration - Average WPM - Highest WPM - CPM - Accuracy - Total characters
typed - Correct and incorrect characters - Mistakes - Completion status

### User progress

Track: - Total sessions - Total practice duration - Best WPM - Average
WPM - Average accuracy - Language-wise performance - Lesson completion -
Symbol accuracy - Daily practice streak - Weekly and monthly progress

Keep lesson completion records separate from timed-practice records. A
combined dashboard may show an overall summary.

### Lesson filters

-   Programming language
-   Difficulty
-   Topic
-   Completed
-   Not completed
-   Recently practised
-   Best WPM

Provide lesson search by title or topic.

------------------------------------------------------------------------

## Design System

### Visual direction

The design combines historical academic paper aesthetics with a modern
coding workspace.

The dashboard and lesson library should feel like an elegant archive,
old textbook, or carefully designed academic record book. The typing
area should remain highly readable and resemble a modern code editor.

### Suggested colour palette

  Purpose         Colour
  --------------- -----------
  Background      `#F3EBDD`
  Paper surface   `#FFF9ED`
  Primary ink     `#29251F`
  Secondary ink   `#716657`
  Antique gold    `#B18A55`
  Border          `#D8CBB6`
  Success         `#547A55`
  Error           `#B64C40`

### Typography

-   Headings: Playfair Display or Libre Baskerville
-   Body: Lora or Source Serif 4
-   Code: JetBrains Mono
-   UI statistics: Inter

Use readable font sizes and sufficient contrast. Paper textures should
be subtle and must not reduce readability.

### Main screens

1.  Dashboard
2.  Language Selection
3.  Lesson Library
4.  Lesson Details
5.  Typing Workspace
6.  Unlimited Time Practice
7.  Symbol Training
8.  Results
9.  Practice History
10. Settings

------------------------------------------------------------------------

## Technical Architecture

### Suggested technology stack

  Area                Suggested technology
  ------------------- -----------------------------------------------
  Frontend            React
  Language            TypeScript
  Styling             Tailwind CSS
  Icons               Lucide
  Local persistence   IndexedDB / LocalStorage
  Offline support     PWA and service worker
  Fonts               Google Fonts or locally hosted licensed fonts
  Build tool          Vite (if used by the existing project)

This is a suggested stack. Keep the actual implementation consistent
with the existing repository rather than replacing working project
infrastructure without a reason.

### Suggested architecture principles

-   Keep the typing engine independent from UI components.
-   Keep lesson content separate from presentation.
-   Use stable lesson IDs.
-   Store user progress separately from lesson definitions.
-   Load lesson content when needed rather than rendering every code
    snippet at once.
-   Reuse shared WPM, CPM, and accuracy calculations.
-   Keep sound playback independent from typing input.
-   Validate lesson data before adding it to the library.

------------------------------------------------------------------------

## Offline and Data Persistence

CODETYPE is intended to work offline after the initial successful load.

### Offline requirements

-   Provide an installable PWA where supported.
-   Cache the application shell and essential assets.
-   Make locally available lessons accessible offline.
-   Keep user progress available after refresh.
-   Avoid requiring a server request for basic typing sessions.
-   Handle unavailable network resources gracefully.

### Suggested storage responsibilities

**IndexedDB** - Lesson content where a larger local collection is
required. - Practice session history. - Larger structured datasets.

**LocalStorage** - Sound preferences. - Display settings. - Small user
preferences. - Lightweight configuration.

Do not store sensitive information unnecessarily. Provide a clear way to
export or reset locally stored progress if such controls are
implemented.

------------------------------------------------------------------------

## Accessibility and Responsiveness

The application should work on: - Desktop - Laptop - Tablet - Mobile

The typing experience should be optimised primarily for physical desktop
and laptop keyboards.

Requirements: - Responsive layouts. - No unnecessary horizontal
scrolling. - Readable contrast. - Keyboard-accessible controls. -
Visible focus states. - Clear labels for settings. - Respect
reduced-motion preferences where possible. - Do not rely on colour alone
to communicate typing errors.

------------------------------------------------------------------------

## Suggested Project Structure

The following is an example structure. Adapt it to the actual codebase.

``` text
codetype/
├── public/
│   ├── icons/
│   ├── sounds/
│   ├── textures/
│   ├── manifest.webmanifest
│   └── service-worker.js
├── src/
│   ├── components/
│   │   ├── layout/
│   │   ├── typing/
│   │   ├── keyboard/
│   │   ├── lessons/
│   │   ├── statistics/
│   │   └── settings/
│   ├── pages/
│   │   ├── Dashboard/
│   │   ├── LanguageSelection/
│   │   ├── LessonLibrary/
│   │   ├── TypingWorkspace/
│   │   ├── UnlimitedPractice/
│   │   ├── SymbolPractice/
│   │   ├── Results/
│   │   └── Settings/
│   ├── data/
│   │   └── lessons/
│   ├── hooks/
│   ├── services/
│   │   ├── audio/
│   │   ├── storage/
│   │   └── statistics/
│   ├── utils/
│   ├── types/
│   ├── App.tsx
│   └── main.tsx
├── README.md
├── package.json
├── tsconfig.json
└── vite.config.ts
```

------------------------------------------------------------------------

## Getting Started

The exact commands depend on the repository's package manager and
configuration.

For a typical React + TypeScript + Vite project:

### 1. Clone the repository

``` bash
git clone https://github.com/YOUR-USERNAME/codetype.git
cd codetype
```

### 2. Install dependencies

``` bash
npm install
```

### 3. Start the development server

``` bash
npm run dev
```

### 4. Create a production build

``` bash
npm run build
```

### 5. Preview the production build

``` bash
npm run preview
```

Replace `YOUR-USERNAME` with the actual GitHub username and confirm the
commands against the repository's `package.json`.

------------------------------------------------------------------------

## Development Roadmap

### Phase 1 --- Core application

-   [ ] Dashboard
-   [ ] Language selection
-   [ ] Typing engine
-   [ ] Live WPM and accuracy
-   [ ] Results screen

### Phase 2 --- Lesson library

-   [ ] 100 C lessons
-   [ ] 100 C++ lessons
-   [ ] 100 Python lessons
-   [ ] 100 Java lessons
-   [ ] 100 JavaScript lessons
-   [ ] 100 TypeScript lessons
-   [ ] 100 HTML lessons
-   [ ] 100 CSS lessons
-   [ ] 100 SQL lessons
-   [ ] 100 PHP lessons
-   [ ] 100 C# lessons
-   [ ] Lesson search and filters
-   [ ] Progressive difficulty and code length validation

### Phase 3 --- Practice modes

-   [ ] Unlimited Time Practice
-   [ ] Custom duration
-   [ ] Automatic next-snippet loading
-   [ ] Symbol Practice
-   [ ] Blind Typing
-   [ ] Custom Code Practice
-   [ ] Time Challenge

### Phase 4 --- Audio and keyboard

-   [ ] Mechanical keyboard sound
-   [ ] Multiple sound styles
-   [ ] Volume controls
-   [ ] Special-key sounds
-   [ ] Virtual keyboard
-   [ ] Sound preview

### Phase 5 --- Progress and offline

-   [ ] Practice history
-   [ ] Language-wise statistics
-   [ ] Lesson completion tracking
-   [ ] Daily streak
-   [ ] IndexedDB persistence
-   [ ] PWA installation
-   [ ] Offline application shell
-   [ ] Offline lesson access

### Phase 6 --- Quality assurance

-   [ ] Verify lesson uniqueness
-   [ ] Verify code syntax
-   [ ] Test WPM and accuracy calculations
-   [ ] Test keyboard input edge cases
-   [ ] Test audio latency
-   [ ] Test mobile responsiveness
-   [ ] Test offline behaviour
-   [ ] Test data persistence

------------------------------------------------------------------------

## Quality and Validation Checklist

Before considering a feature complete, verify the following.

### Lesson library

-   [ ] Each of the 11 languages has at least 100 real lessons.
-   [ ] Every lesson has a unique ID.
-   [ ] Code is meaningful and syntactically appropriate.
-   [ ] Lessons are not duplicated with superficial changes.
-   [ ] Lesson difficulty increases progressively.
-   [ ] Code length increases with difficulty.
-   [ ] Lesson completion records persist.

### Typing engine

-   [ ] Character matching works correctly.
-   [ ] Whitespace and indentation are handled correctly.
-   [ ] Enter, Tab, Space, and Backspace work correctly.
-   [ ] Errors are highlighted accurately.
-   [ ] WPM, CPM, and accuracy use consistent definitions.
-   [ ] Session metrics continue across snippet changes.

### Sound

-   [ ] Sound styles can be changed.
-   [ ] Volume control works.
-   [ ] Preferences persist after refresh.
-   [ ] Audio does not block typing.
-   [ ] Browser autoplay restrictions are respected.

### Offline and responsive behaviour

-   [ ] Application loads offline after initial caching.
-   [ ] Available lessons work offline.
-   [ ] Progress persists after refresh.
-   [ ] Desktop and mobile layouts are usable.
-   [ ] No unnecessary horizontal overflow exists.

------------------------------------------------------------------------

## Contributing

Contributions, suggestions, bug reports, and improvements are welcome.

If you want to contribute:

1.  Fork the repository.
2.  Create a feature branch.
3.  Make a focused change.
4.  Test the change.
5.  Submit a pull request with a clear description.

When contributing lesson content: - Use valid syntax for the selected
language. - Give each lesson a unique ID. - Avoid duplicate snippets. -
Follow the intended difficulty and code-length progression. - Check
indentation and formatting.

------------------------------------------------------------------------

## License

Choose and add a suitable open-source license before publishing the
repository.

If you want others to freely use, modify, and distribute CODETYPE,
consider a permissive license such as the MIT License. Add the full
license text in a `LICENSE` file and ensure that any third-party fonts,
sound effects, icons, and assets are compatible with the chosen license.

------------------------------------------------------------------------

## Acknowledgements

CODETYPE is inspired by the idea that learning to code also means
learning to communicate with a keyboard confidently.

**CODETYPE --- The Art of Typing Code.**
