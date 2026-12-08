import { modules } from "../data/course.js";
import { isComplete, toggleComplete, quizResult } from "../lib/progress.js";
import { quizHtml } from "../lib/quiz.js";
import { py, diagram } from "../lib/format.js";
import { renderChrome } from "../lib/chrome.js";

function shortTitle(title) {
  return title.replace(/^\d+(\.\d+)?\s*/, "");
}

export function renderModule(module) {
  const index = modules.findIndex((item) => item.id === module.id);
  const previous = modules[index - 1];
  const next = modules[index + 1];
  const done = isComplete(module.id);
  const best = quizResult(module.id);

  const outcomes = module.outcomes.map((outcome) => `<li>${outcome}</li>`).join("");

  const toc = [
    ...module.sections.map((section) => ({ id: section.id, label: shortTitle(section.title) })),
    { id: "walkthrough", label: "Walkthrough" },
    { id: "exercises", label: "Exercises" },
    { id: "quiz", label: "Self-check" },
  ]
    .map((item) => `<button type="button" data-scroll="${item.id}">${item.label}</button>`)
    .join("");

  const sections = module.sections
    .map(
      (section) => `<section class="section" id="${section.id}">
      <div class="prose">
        <h2>${section.title}</h2>
        ${section.html}
      </div>
    </section>`
    )
    .join("");

  const steps = module.walkthrough.steps
    .map(
      (step, stepIndex) => `<div class="walk-step">
      <span class="step-num">${stepIndex + 1}</span>
      <div>
        <h4>${step.title}</h4>
        ${step.note ? `<div class="step-note">${step.note}</div>` : ""}
        ${
          step.code
            ? step.diagram
              ? diagram(step.code, "After the refactor")
              : py(step.code, "step-" + (stepIndex + 1) + ".py")
            : ""
        }
      </div>
    </div>`
    )
    .join("");

  const exercises = module.exercises
    .map(
      (exercise, exerciseIndex) => `<details class="exercise">
      <summary><span class="ex-tag">Exercise ${exerciseIndex + 1}</span> ${exercise.title}</summary>
      <div class="ex-body">
        ${exercise.prompt}
        <details class="reveal"><summary>Hint</summary><div class="reveal-body">${exercise.hint}</div></details>
        <details class="reveal"><summary>Worked solution</summary><div class="reveal-body">${exercise.solution}</div></details>
      </div>
    </details>`
    )
    .join("");

  const pager = `<nav class="pager" aria-label="Module navigation">
    ${
      previous
        ? `<a href="#/module/${previous.number}"><span class="pager-label">← Previous</span><span class="pager-title">${previous.title}</span></a>`
        : `<a href="#/syllabus"><span class="pager-label">← Back</span><span class="pager-title">Syllabus</span></a>`
    }
    ${
      next
        ? `<a class="next" href="#/module/${next.number}"><span class="pager-label">Next →</span><span class="pager-title">${next.title}</span></a>`
        : `<a class="next" href="#/capstone"><span class="pager-label">Next →</span><span class="pager-title">Capstone project</span></a>`
    }
  </nav>`;

  return `
  <header class="module-header">
    <p class="eyebrow"><span class="eyebrow-num">Module ${String(module.number).padStart(2, "0")}</span> · ${module.kicker}</p>
    <h1 class="display">${module.title}</h1>
    <p class="lede">${module.summary}</p>
    <div class="header-meta">
      <span class="chip"><strong>${module.minutes} min</strong> reading</span>
      <span class="chip">${module.track}</span>
      <span class="chip">${module.sections.length} sections</span>
      <span class="chip">${module.exercises.length} exercises</span>
      ${best ? `<span class="chip gold">Best quiz ${best.score}/${best.total}</span>` : ""}
    </div>
  </header>

  <div class="outcomes">
    <h2>Learning outcomes</h2>
    <ul>${outcomes}</ul>
  </div>

  <nav class="toc" aria-label="On this page">
    <span class="toc-label">On this page</span>
    ${toc}
  </nav>

  ${sections}

  <section class="section" id="walkthrough">
    <div class="prose">
      <h2>Walkthrough: ${module.walkthrough.title}</h2>
      <p>${module.walkthrough.intro}</p>
    </div>
    <div class="walkthrough">
      <div class="walkthrough-head">
        <span class="kicker">Worked example</span>
        <h3>${module.walkthrough.title}</h3>
        <p>Read each step, predict the result, then check. The code is deliberately incremental; later steps build on earlier ones.</p>
      </div>
      ${steps}
    </div>
  </section>

  <section class="section" id="exercises">
    <div class="prose">
      <h2>Exercises</h2>
      <p>Attempt each one in an editor before opening the solution. The hint is there to unblock you, not to replace thinking.</p>
    </div>
    ${exercises}
  </section>

  <section class="section" id="quiz">
    <div class="prose">
      <h2>Self-check</h2>
      <p>Five questions, no time limit, explanations after checking. Aim for at least 80% before moving to the next module.</p>
    </div>
    ${quizHtml(module.quiz, module.id)}
  </section>

  <div class="module-foot">
    <button class="btn ${done ? "btn-outline" : "btn-primary"}" type="button" data-complete="${module.id}">
      ${done ? "Mark as not complete" : "Mark module complete"}
    </button>
    <span class="complete-state">${done ? "Marked complete in this browser." : "Progress is stored locally; marking complete is optional."}</span>
  </div>

  ${pager}`;
}

export function mountModule(root, module, context) {
  const button = root.querySelector("[data-complete]");
  if (!button) return;
  button.addEventListener("click", () => {
    toggleComplete(module.id);
    const done = isComplete(module.id);
    button.textContent = done ? "Mark as not complete" : "Mark module complete";
    button.classList.toggle("btn-primary", !done);
    button.classList.toggle("btn-outline", done);
    const state = root.querySelector(".complete-state");
    if (state) {
      state.textContent = done
        ? "Marked complete in this browser."
        : "Progress is stored locally; marking complete is optional.";
    }
    renderChrome(context);
  });
}
