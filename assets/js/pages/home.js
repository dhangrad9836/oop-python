import { course, modules, tracks } from "../data/course.js";
import { getStats, isComplete, getLastRoute } from "../lib/progress.js";
import { table } from "../lib/format.js";

export function renderHome() {
  const stats = getStats(modules.length);
  const nextModule = modules.find((module) => !isComplete(module.id)) || modules[0];
  const lastHash = getLastRoute();
  const lastModule = lastHash ? modules.find((module) => lastHash === `#/module/${module.number}`) : null;

  const resume = lastModule
    ? `<div class="resume-card">
        <div>
          <span class="resume-label">Last visited</span>
          <h3>Module ${String(lastModule.number).padStart(2, "0")} · ${lastModule.title}</h3>
        </div>
        <a class="btn btn-outline" href="#/module/${lastModule.number}">Continue reading</a>
      </div>`
    : "";

  const trackRows = tracks
    .map((track, index) => {
      const trackModules = track.modules.map((id) => modules.find((module) => module.id === id)).filter(Boolean);
      const chips = trackModules
        .map(
          (module) =>
            `<a href="#/module/${module.number}" title="${module.title}">${String(module.number).padStart(2, "0")} · ${module.title}</a>`
        )
        .join("");
      return `<div class="track-row">
        <div class="track-num">${String(index + 1).padStart(2, "0")}</div>
        <div>
          <h3>${track.title}</h3>
          <p>${track.blurb}</p>
          <div class="mini-chips">${chips}</div>
        </div>
        <div class="track-count">${trackModules.length} module${trackModules.length === 1 ? "" : "s"}</div>
      </div>`;
    })
    .join("");

  const assessment = table(
    ["Component", "Weight", "What is assessed"],
    course.assessment.map((item) => [item.component, item.weight, item.notes]),
    { caption: "Assessment at a glance" }
  );

  return `
  <section class="hero">
    <p class="eyebrow">${course.code} · ${course.term}</p>
    <h1>Design software that survives its own success.</h1>
    <p class="lede">${course.summary}</p>
    <div class="btn-row">
      <a class="btn btn-primary" href="#/module/${nextModule.number}">
        ${stats.completed > 0 ? "Continue" : "Start"} Module ${nextModule.number} · ${nextModule.title}
      </a>
      <a class="btn btn-outline" href="#/syllabus">Read the syllabus</a>
      <a class="btn btn-outline" href="#/capstone">Capstone brief</a>
    </div>
    <div class="hero-stats">
      <div class="hero-stat"><span>Modules</span><strong>${modules.length}</strong></div>
      <div class="hero-stat"><span>GoF patterns</span><strong>23</strong></div>
      <div class="hero-stat"><span>Your progress</span><strong>${stats.percent}%</strong></div>
      <div class="hero-stat"><span>Language</span><strong>Python 3.11+</strong></div>
      <div class="hero-stat"><span>Capstone</span><strong>40%</strong></div>
    </div>
  </section>

  ${resume}

  <div class="section-head">
    <h2>The learning path</h2>
    <a class="link-more" href="#/syllabus">Full schedule →</a>
  </div>
  <div class="track-list">${trackRows}</div>

  <div class="section-head"><h2>How a module works</h2></div>
  <div class="card-grid">
    <div class="card">
      <span class="card-kicker">01 · Read</span>
      <h3>Lecture notes</h3>
      <p>A focused explanation with the vocabulary, the mechanism, and the trade-offs — written to be read in one sitting, not skimmed.</p>
    </div>
    <div class="card">
      <span class="card-kicker">02 · Trace</span>
      <h3>Worked walkthrough</h3>
      <p>A single example built in steps. Predict each output before you read it; the prediction is where the learning happens.</p>
    </div>
    <div class="card">
      <span class="card-kicker">03 · Build</span>
      <h3>Exercises</h3>
      <p>Three problems per module with a hint and a worked solution. Attempt first, reveal second; copying the solution teaches nothing.</p>
    </div>
    <div class="card">
      <span class="card-kicker">04 · Check</span>
      <h3>Self-check quiz</h3>
      <p>Five questions with explanations. Aim for 80% before moving on. Best scores are kept in this browser.</p>
    </div>
  </div>

  <div class="section-head"><h2>Assessment</h2></div>
  ${assessment}

  <div class="brief">
    <p class="eyebrow">Capstone · ${capstoneWeight(course)} of the final mark</p>
    <h2 style="margin:0 0 .4rem;padding:0;border:0">Athenaeum: a library lending system</h2>
    <p style="margin:0 0 .8rem;color:var(--ink-2)">Lend copies, manage holds, charge overdue fees, notify members, persist between runs — and defend every pattern you use. The brief includes requirements, milestones, a rubric, starter code, and a worked slice of the loan lifecycle.</p>
    <a class="btn btn-dark" href="#/capstone">Open the capstone brief</a>
  </div>

  <div class="callout tip">
    <span class="callout-label">How to study this material</span>
    <p style="margin:0">Read with a Python REPL open. Type every example rather than copying it; type the exercises before revealing the solution. When a pattern appears, ask what would break without it. If you cannot name the variation it isolates, you have learned a name rather than a design tool.</p>
  </div>
  `;
}

function capstoneWeight(courseData) {
  return courseData.assessment.find((item) => item.component.startsWith("Capstone"))?.weight || "40%";
}
