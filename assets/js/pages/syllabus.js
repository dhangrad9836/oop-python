import { course, modules } from "../data/course.js";
import { table } from "../lib/format.js";

export function renderSyllabus() {
  const infoCells = [
    ["Course", `${course.code} · ${course.title}`],
    ["Edition", `${course.term}, ${course.version}`],
    ["Effort", course.effort],
    ["Language", course.language],
    ["Prerequisites", course.prerequisites],
    ["Structure", "10 modules, 23 pattern studies, one capstone"],
  ]
    .map(
      ([term, value], index) =>
        `<div class="info-cell${index === 5 ? " wide" : ""}"><dt>${term}</dt><dd>${value}</dd></div>`
    )
    .join("");

  const outcomes = course.outcomes
    .map((outcome) => `<li>${outcome}</li>`)
    .join("");

  const schedule = `<div class="table-wrap"><table class="schedule">
    <caption>Fourteen-week schedule (adapt freely; the order matters more than the dates)</caption>
    <thead><tr><th>Week</th><th>Focus</th><th>Reading</th><th>Deliverable</th></tr></thead>
    <tbody>${course.schedule
      .map(
        (row) =>
          `<tr><td>${row[0]}</td><td>${row[1]}</td><td>${row[2]}</td><td>${row[3]}</td></tr>`
      )
      .join("")}</tbody>
  </table></div>`;

  const assessment = table(
    ["Component", "Weight", "Notes"],
    course.assessment.map((item) => [item.component, item.weight, item.notes]),
    { caption: "Assessment" }
  );

  const scale = table(
    ["Grade", "Range", "Description"],
    course.scale.map(([grade, range, description]) => [grade, range, description]),
    { caption: "Grade scale" }
  );

  const policies = course.policies
    .map(
      (policy) => `<div class="card">
        <span class="card-kicker">Policy</span>
        <h3>${policy.title}</h3>
        <p>${policy.body}</p>
      </div>`
    )
    .join("");

  const tools = table(
    ["Tool", "Use"],
    course.tools.map(([tool, use]) => [tool, use]),
    { caption: "What you need" }
  );

  const references = course.references
    .map(
      (reference) => `<li style="margin-bottom:.6rem"><strong>${reference.label}</strong><br><span class="small">${reference.note}</span></li>`
    )
    .join("");

  const moduleMap = table(
    ["Module", "Title", "Part", "Minutes"],
    modules.map((module) => [
      `<a href="#/module/${module.number}">${String(module.number).padStart(2, "0")}</a>`,
      module.title,
      module.track,
      String(module.minutes),
    ]),
    { caption: "Module map" }
  );

  return `
  <p class="eyebrow">Course information</p>
  <h1 class="display">Syllabus</h1>
  <p class="lede">A self-paced course in object-oriented design. It assumes no prior Python, but it does not assume that object orientation is automatically good: every mechanism is taught with its costs.</p>

  <div class="info-grid">${infoCells}</div>

  <div class="prose">
    <h2>The premise</h2>
    <p>Most introductions to object-oriented programming teach syntax and stop. You can then write classes, but you cannot tell a good class from a bad one, and the design patterns look like a list of named incantations.</p>
    <p>This course works in the opposite direction. It starts with a precise model of Python's values and objects, builds up encapsulation and composition until the mechanisms are automatic, then introduces design principles as a way to judge a design. Only then does the Gang of Four catalogue make sense: each pattern is a named answer to a force you have already felt.</p>
    <p>The capstone is not an afterthought. It is where the vocabulary has to become a decision. You will build a small system, and you will defend why it is shaped the way it is.</p>

    <h2>Course learning outcomes</h2>
    <ul>${outcomes}</ul>

    <h2>Module map</h2>
    ${moduleMap}

    <h2>Schedule</h2>
    ${schedule}

    <h2>Assessment</h2>
    ${assessment}
    ${scale}

    <h2>Policies and expectations</h2>
    <div class="card-grid">${policies}</div>

    <h2>Tools and setup</h2>
    ${tools}
    <p>You can read the entire course without installing anything. To run the examples, install Python 3.11+ and create a virtual environment in your project folder. Module 2 covers the commands and the .gitignore rules.</p>

    <h2>Reading list</h2>
    <ul style="list-style:none;padding:0">${references}</ul>

    <h2>How to use this site</h2>
    <p>Modules are meant to be read in order, but each is self-contained enough to revisit. Progress and quiz scores are stored in this browser's local storage; nothing is sent anywhere. Use the sidebar to move between parts, and the pattern catalogue as a reference once you have finished Modules 7–9.</p>
    <p>Printing a module produces a clean handout: the site hides navigation and keeps the code samples intact.</p>
  </div>`;
}
