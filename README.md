# CS 250 — Object-Oriented Programming with Python

A self-contained, university-style course delivered as a static site. No build step, no runtime dependencies, and no backend: everything is plain HTML, CSS, and ES modules, so it deploys directly to GitHub Pages.

## What is in the course

- **Syllabus** — premise, learning outcomes, a 14-week schedule, assessment weights, grade scale, policies, tools, and a reading list.
- **Python refresher** — a fast track covering values, strings, control flow, functions, collections, errors, modules, and a first class, plus a syntax cheat sheet.
- **Ten modules** — from names and control flow, through classes, inheritance, composition, the data model, SOLID and UML, all three GoF pattern categories, and on to testing and architecture.
- **23 pattern studies** — each with intent, when to use it, participants, a runnable Python sketch, trade-offs, and a link back to its module.
- **Worked walkthroughs** — every module builds one example in steps, including a bank account refactor, a money value type, an invoice redesign, and an editor built from Command, Memento, State, and Observer.
- **Exercises and quizzes** — three exercises per module with hints and worked solutions, plus five auto-marked questions with explanations.
- **Capstone** — *Athenaeum*, a library lending system, with requirements, constraints, milestones, a layered architecture, starter code, a worked slice of the loan lifecycle, a 100-point rubric, and a submission checklist.

Progress and best quiz scores are stored in the browser's `localStorage`. Nothing is sent to a server.

## Run locally

Because the site uses ES modules, open it through a local HTTP server rather than `file://`:

```bash
cd cs250
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

Any static server works (`npx serve`, `bun serve`, nginx, GitHub Pages). There is no install step and no lockfile.

## Deploy to GitHub Pages

1. Create a repository and push the contents of this folder to the default branch (`main`).
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then select `main` and `/ (root)`.
4. Save. The site appears at `https://<user>.github.io/<repo>/`.

The included `.nojekyll` file tells GitHub Pages to serve the files as-is rather than running Jekyll. All asset paths are relative, so the site works from a project subpath as well as a user site root.

No GitHub Actions workflow is required. If you prefer one, publish the repository root as a Pages artifact.

## Structure

```
index.html                 single-page shell
.nojekyll                  disable Jekyll processing
assets/
  css/styles.css           design system and all component styles
  js/
    app.js                 hash router, copy buttons, in-page navigation
    lib/
      chrome.js            sidebar, topbar, footer, toast
      format.js            HTML helpers, Python highlighter, pattern cards
      progress.js          localStorage progress and quiz scores
      quiz.js              quiz rendering and marking
    data/
      course.js            syllabus metadata, schedule, tracks, module registry
      modules/m01–m10.js   module content: notes, walkthrough, exercises, quiz
      patterns.js          the 23-pattern reference catalogue
      glossary.js          course glossary
      capstone.js          capstone brief and starter code
    pages/                 one renderer per route
```

### Adding or editing content

Module content lives in `assets/js/data/modules/`. Each file exports an object with:

```js
{
  id, number, track, kicker, title, summary, minutes, outcomes,
  sections: [{ id, title, html }],
  walkthrough: { title, intro, steps: [{ title, code, note }] },
  exercises: [{ title, prompt, hint, solution }],
  quiz: [{ q, options, answer, why }]
}
```

Use the helpers from `assets/js/lib/format.js` — `py()`, `out()`, `table()`, `callout()`, `patternCard()`, `diagram()` — to keep markup consistent. Python code passed to `py()` should use a `String.raw` template literal so backslashes survive.

Routes are hash-based (`#/module/3`, `#/patterns`), so no server rewrite rules are needed.

## Verification

The site has no compiler or test runner. Before publishing, check JavaScript syntax and serve the page:

```bash
node --check assets/js/app.js
python3 -m http.server 8000
```

Then read through at least one module, the pattern catalogue, and the capstone in the browser, and run a quiz to confirm scoring and progress persistence.

## Credits

The pattern catalogue follows *Design Patterns: Elements of Reusable Object-Oriented Software* by Erich Gamma, Richard Helm, Ralph Johnson, and John Vlissides (Addison-Wesley, 1994). Names and intents are summarised for teaching; the Python implementations and the course structure are original.

Code samples and prose are provided for learning. Adapt them freely for your own teaching.
