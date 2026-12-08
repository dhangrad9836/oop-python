/**
 * Course-wide metadata: the syllabus, schedule, assessment, and navigation groups.
 */

import m01 from "./modules/m01.js";
import m02 from "./modules/m02.js";
import m03 from "./modules/m03.js";
import m04 from "./modules/m04.js";
import m05 from "./modules/m05.js";
import m06 from "./modules/m06.js";
import m07 from "./modules/m07.js";
import m08 from "./modules/m08.js";
import m09 from "./modules/m09.js";
import m10 from "./modules/m10.js";

export const course = {
  code: "CS 250",
  title: "Object-Oriented Programming with Python",
  subtitle: "Lecture notes, worked examples, and a capstone",
  term: "Self-paced edition",
  version: "2026 edition",
  summary:
    "A complete, university-style introduction to object-oriented design in Python. Begin with a focused language refresher, build a working model of Python's object system, learn to judge design against SOLID principles, then work through all twenty-three Gang of Four patterns with runnable sketches. Finish by designing and building a capstone system of your own.",
  prerequisites:
    "Comfort using a text editor and a terminal. No prior Python required: Modules 1 and 2 assume no programming background beyond ordinary computer literacy.",
  effort: "10 modules · about 14 hours of reading and practice · capstone 10–15 hours",
  language: "Python 3.11 or newer",
  outcomes: [
    "Read and write Python confidently: values, collections, control flow, functions, errors, and modules.",
    "Model a problem domain with classes, encapsulation, inheritance, composition, and Python's data model.",
    "Evaluate a design against cohesion, coupling, SOLID, and the common code smells.",
    "Recognise, select, and implement the twenty-three Gang of Four design patterns in idiomatic Python.",
    "Test object-oriented code with pytest, isolate collaborators, and structure a layered application.",
    "Deliver a documented capstone program with a defensible design rationale.",
  ],
  assessment: [
    {
      component: "Problem sets (Modules 1–6 and 10)",
      weight: "30%",
      notes: "Three to four exercises per module. Marked for correctness, edge cases, and clarity.",
    },
    {
      component: "Module quizzes",
      weight: "10%",
      notes: "Five questions per module, auto-marked. Best attempt counts; aim for 80% before moving on.",
    },
    {
      component: "Pattern journal (Modules 7–9)",
      weight: "20%",
      notes: "For ten patterns of your choice: intent in your own words, a use from your own code, and one critique.",
    },
    {
      component: "Capstone project",
      weight: "40%",
      notes: "Design document, working program, test suite, and a short design defence. See the capstone brief.",
    },
  ],
  scale: [
    ["A", "93–100", "Excellent: correct, well-tested, and clearly reasoned design."],
    ["A−", "90–92", "Strong work with minor gaps in testing or rationale."],
    ["B+", "87–89", "Good work; design mostly justified, some rough edges."],
    ["B", "83–86", "Competent; requirements met, limited depth."],
    ["B−", "80–82", "Adequate; notable gaps in tests or documentation."],
    ["C", "70–79", "Basic requirements met; design needs revision."],
    ["D", "60–69", "Partial implementation; significant defects."],
    ["F", "below 60", "Not submitted, or does not run."],
  ],
  schedule: [
    ["Week 1", "Course orientation; values, names, and control flow", "Module 1", "Exercise set 1"],
    ["Week 2", "Functions, collections, errors, and modules", "Module 2", "Exercise set 1"],
    ["Week 3", "Classes, attributes, properties, invariants", "Module 3", "Exercise set 2"],
    ["Week 4", "Inheritance, composition, polymorphism, dataclasses", "Module 4", "Exercise set 2"],
    ["Week 5", "The Python data model and dunder protocols", "Module 5", "Exercise set 3"],
    ["Week 6", "Design principles, SOLID, UML, refactoring", "Module 6", "Portfolio review"],
    ["Week 7", "Reading week: revise, refactor, catch up", "Modules 1–6", "Reflection memo"],
    ["Week 8", "Creational patterns", "Module 7", "Pattern journal, part 1"],
    ["Week 9", "Structural patterns", "Module 8", "Pattern journal, part 2"],
    ["Week 10", "Behavioural patterns I", "Module 9", "Pattern journal, part 3"],
    ["Week 11", "Behavioural patterns II; choosing patterns", "Module 9", "Pattern journal due"],
    ["Week 12", "Testing, architecture, packaging", "Module 10", "Capstone design document"],
    ["Week 13", "Capstone studio: build and test", "Capstone", "Working prototype"],
    ["Week 14", "Capstone submission and design defence", "Capstone", "Final submission"],
  ],
  policies: [
    {
      title: "Self-paced study",
      body:
        "There are no live lectures. Work through a module in one sitting if you can (about 60–90 minutes including exercises), then let it settle before the next. The quizzes are diagnostic, not punitive: retake them freely.",
    },
    {
      title: "Academic integrity",
      body:
        "Exercises are for your own learning. You may read documentation and discuss ideas, but the code you submit should be yours. For the capstone, cite every pattern, library, and tutorial that shaped your design. Copying a design without understanding it is both plagiarism and poor engineering.",
    },
    {
      title: "Collaboration",
      body:
        "Discussing design trade-offs with peers is encouraged. Do not share complete solutions. If you help someone, explain the reasoning rather than handing over code.",
    },
    {
      title: "Late work",
      body:
        "This edition is self-paced, so there are no deadlines. Keep a personal rhythm: one module per week is a comfortable pace. The capstone assumes you have finished Modules 1–9.",
    },
    {
      title: "Accessibility",
      body:
        "The site is keyboard navigable, respects reduced-motion settings, and prints cleanly for offline reading. Code samples are text, never images.",
    },
  ],
  tools: [
    ["Python", "3.11 or newer, from python.org. Check with python3 --version."],
    ["Editor", "VS Code with the Python extension, PyCharm, or any editor with syntax highlighting."],
    ["Terminal", "Any shell. You will run python, pytest, and git."],
    ["pytest", "Install into a virtual environment: python -m pip install pytest."],
    ["Version control", "Git and a GitHub account for the capstone submission."],
  ],
  references: [
    {
      label: "Gamma, Helm, Johnson & Vlissides, Design Patterns: Elements of Reusable Object-Oriented Software (1994)",
      note: "The original catalogue. Dense, C++-flavoured, and still the reference for pattern intent.",
    },
    {
      label: "Freeman & Robson, Head First Design Patterns (2nd ed.)",
      note: "A friendlier tour of the same catalogue with Java examples. Useful for intuition.",
    },
    {
      label: "Martin, Clean Architecture (2017)",
      note: "Layered design, dependency inversion, and the rationale behind boundaries.",
    },
    {
      label: "Fowler, Refactoring (2nd ed.)",
      note: "The catalogue of code smells and the small, safe transformations that remove them.",
    },
    {
      label: "Python documentation: The Python Tutorial and Data Model reference",
      note: "The authoritative description of classes, protocols, and special methods.",
    },
    {
      label: "PEP 8 — Style Guide for Python Code; PEP 257 — Docstring Conventions",
      note: "Conventions used throughout these notes.",
    },
  ],
};

export const modules = [m01, m02, m03, m04, m05, m06, m07, m08, m09, m10].sort(
  (a, b) => a.number - b.number
);

export const groups = [
  { id: "foundations", title: "Part I · Foundations", modules: ["m01", "m02"] },
  { id: "object-model", title: "Part II · The object model", modules: ["m03", "m04", "m05"] },
  { id: "design", title: "Part III · Design", modules: ["m06"] },
  { id: "patterns", title: "Part IV · Gang of Four", modules: ["m07", "m08", "m09"] },
  { id: "delivery", title: "Part V · Delivery", modules: ["m10"] },
];

export const tracks = [
  {
    id: "foundations",
    label: "Foundations",
    title: "Python, from names to modules",
    blurb:
      "Two brisk refresher modules: how values and names relate, how control flow shapes a program, then functions, collections, errors, and modules. Everything later depends on this vocabulary.",
    modules: ["m01", "m02"],
  },
  {
    id: "object-model",
    label: "The object model",
    title: "Think in objects",
    blurb:
      "Classes, attributes, properties, inheritance, composition, and the dunder protocols that let your types behave like Python's own. You will build value objects, containers, and context managers.",
    modules: ["m03", "m04", "m05"],
  },
  {
    id: "design",
    label: "Design",
    title: "Principles before patterns",
    blurb:
      "Cohesion, coupling, SOLID, UML, and refactoring. Patterns are only useful when you can see the forces they resolve; this module gives you that lens.",
    modules: ["m06"],
  },
  {
    id: "patterns",
    label: "Gang of Four",
    title: "The twenty-three patterns",
    blurb:
      "Creational, structural, and behavioural patterns, each with intent, participants, a Python sketch, trade-offs, and guidance on when not to use it.",
    modules: ["m07", "m08", "m09"],
  },
  {
    id: "delivery",
    label: "Delivery",
    title: "Test, structure, ship",
    blurb:
      "pytest, test doubles, dependency injection, layered architecture, packaging, and the refactoring habits that keep an OO codebase alive.",
    modules: ["m10"],
  },
];
