import { capstone } from "../data/capstone.js";
import { py, diagram, table, tip } from "../lib/format.js";

export function renderCapstone() {
  const requirements = capstone.requirements
    .map(
      (requirement) => `<li><span class="req-id">${requirement.id}</span><span>${requirement.text}</span></li>`
    )
    .join("");

  const constraints = capstone.constraints.map((item) => `<li>${item}</li>`).join("");

  const milestones = capstone.milestones
    .map(
      (milestone) => `<div class="milestone">
      <div class="m-when">${milestone.when}</div>
      <div>
        <h3>${milestone.title}</h3>
        <p>${milestone.detail}</p>
      </div>
    </div>`
    )
    .join("");

  const rubric = table(
    ["Criterion", "Weight", "What earns full marks"],
    capstone.rubric.map((row) => [row.criterion, row.weight, row.detail]),
    { caption: "Capstone rubric (100 points)" }
  );

  const steps = capstone.walkthrough.steps
    .map(
      (step, index) => `<div class="walk-step">
      <span class="step-num">${index + 1}</span>
      <div>
        <h4>${step.title}</h4>
        <div class="step-note">${step.note}</div>
        ${step.code ? py(step.code, "step-" + (index + 1) + ".py") : ""}
      </div>
    </div>`
    )
    .join("");

  const checklist = capstone.checklist.map((item) => `<li>${item}</li>`).join("");
  const stretch = capstone.stretch.map((item) => `<li>${item}</li>`).join("");
  const submission = capstone.submission.map((item) => `<li>${item}</li>`).join("");

  return `
  <p class="eyebrow">${capstone.code} · ${capstone.weight}</p>
  <h1 class="display">${capstone.title}</h1>
  <p class="lede">${capstone.pitch}</p>

  <div class="toc">
    <span class="toc-label">Brief</span>
    <button data-scroll="c-scenario">Scenario</button>
    <button data-scroll="c-requirements">Requirements</button>
    <button data-scroll="c-constraints">Constraints</button>
    <button data-scroll="c-milestones">Milestones</button>
    <button data-scroll="c-architecture">Architecture</button>
    <button data-scroll="c-starter">Starter code</button>
    <button data-scroll="c-walkthrough">Worked slice</button>
    <button data-scroll="c-rubric">Rubric</button>
    <button data-scroll="c-checklist">Checklist</button>
    <button data-scroll="c-submission">Submission</button>
  </div>

  <div class="prose">
    <h2 id="c-scenario">The scenario</h2>
    ${capstone.scenario.map((paragraph) => `<p>${paragraph}</p>`).join("")}
    <p><strong>What you are building:</strong> a command-line application with a domain model at its centre. The interface may be modest; the design is the deliverable.</p>

    <h2>Goals</h2>
    <ul>${capstone.goals.map((goal) => `<li>${goal}</li>`).join("")}</ul>

    <h2 id="c-requirements">Functional requirements</h2>
    <ul class="requirements">${requirements}</ul>

    <h2 id="c-constraints">Technical constraints</h2>
    <ul>${constraints}</ul>

    <h2 id="c-milestones">Milestones</h2>
    <div class="brief" style="padding:0 1.2rem">
      ${milestones}
    </div>

    <h2 id="c-architecture">Suggested architecture</h2>
    <p>The dependency rule is the important part: source code dependencies point inward, toward the domain. The domain knows nothing about JSON, argparse, or email.</p>
    ${diagram(capstone.architecture, "Layered architecture — dependencies point inward")}
    ${tip(
      "Start with one vertical slice",
      "Do not build all the entities, then all the repositories, then all the commands. Implement one complete path — borrow a copy — through every layer, with a test. Then add the next path. Vertical slices expose design problems while they are still cheap to fix."
    )}

    <h2 id="c-starter">Starter code</h2>
    <p>This skeleton is valid Python and establishes the first invariants. Extend it; do not treat it as a complete design.</p>
    ${py(capstone.starterCode, "athenaeum/domain.py")}

    <h2 id="c-walkthrough">Worked slice: the loan lifecycle</h2>
    <p>${capstone.walkthrough.intro}</p>
    <div class="walkthrough">
      <div class="walkthrough-head">
        <span class="kicker">Worked example</span>
        <h3>${capstone.walkthrough.title}</h3>
        <p>A worked path from flag-based code to a lifecycle with explicit states and an injected policy.</p>
      </div>
      ${steps}
    </div>

    <h2 id="c-rubric">Rubric</h2>
    ${rubric}

    <h2 id="c-checklist">Self-review checklist</h2>
    <p>Do not submit until every line is true. These are the checks a marker will perform.</p>
    <ul>${checklist}</ul>

    <h2>Stretch goals</h2>
    <p>Optional, and only after the required behaviour is complete and tested. Each one is a design exercise, not a feature race.</p>
    <ul>${stretch}</ul>

    <h2 id="c-submission">Submission and design defence</h2>
    <ul>${submission}</ul>
    <div class="callout warn">
      <span class="callout-label">On using patterns</span>
      <p style="margin:0">A capstone that uses ten patterns badly scores lower than one that uses three well. For each pattern in your design document, state the force it resolves, the alternative you rejected, and what would make you remove it. "It is a best practice" is not a justification.</p>
    </div>
    <div class="btn-row">
      <a class="btn btn-primary" href="#/module/10">Review Module 10: testing and delivery</a>
      <a class="btn btn-outline" href="#/patterns">Browse the pattern catalogue</a>
    </div>
  </div>`;
}
