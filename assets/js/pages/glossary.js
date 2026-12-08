import { glossary } from "../data/glossary.js";

export function renderGlossary() {
  const sorted = [...glossary].sort((a, b) => a.term.localeCompare(b.term));
  const groups = new Map();
  sorted.forEach((entry) => {
    const letter = entry.term.charAt(0).toUpperCase();
    if (!groups.has(letter)) groups.set(letter, []);
    groups.get(letter).push(entry);
  });

  const markup = [...groups.entries()]
    .map(
      ([letter, entries]) => `<section class="glossary-group" data-group="${letter}">
      <h2>${letter}</h2>
      <dl style="margin:0">
        ${entries
          .map(
            (entry) => `<div class="term-row" data-search="${(entry.term + " " + entry.definition)
              .toLowerCase()
              .replace(/"/g, "&quot;")}">
          <dt>${entry.term}</dt>
          <dd>${entry.definition}</dd>
        </div>`
          )
          .join("")}
      </dl>
    </section>`
    )
    .join("");

  return `
  <p class="eyebrow">Reference · ${glossary.length} terms</p>
  <h1 class="display">Glossary</h1>
  <p class="lede">The vocabulary of the course, in plain language. Use the filter when a term from another module has slipped out of memory.</p>

  <div class="filter-bar">
    <input type="search" data-glossary-search placeholder="Filter terms and definitions…" aria-label="Filter glossary" />
    <span class="filter-count" data-glossary-count>${glossary.length} terms</span>
  </div>

  <div data-glossary-list>${markup}</div>
  <p class="empty-state" data-glossary-empty hidden>No term matches that filter.</p>

  <div class="callout tip">
    <span class="callout-label">A note on definitions</span>
    <p style="margin:0">These are working definitions for this course, not formal specifications. Where a term has a contested meaning — abstraction, cohesion, pattern itself — the definition here is the one the modules use.</p>
  </div>`;
}

export function mountGlossary(root) {
  const search = root.querySelector("[data-glossary-search]");
  const list = root.querySelector("[data-glossary-list]");
  const count = root.querySelector("[data-glossary-count]");
  const empty = root.querySelector("[data-glossary-empty]");
  if (!search || !list) return;

  const apply = () => {
    const query = search.value.trim().toLowerCase();
    const rows = [...list.querySelectorAll(".term-row")];
    let visible = 0;
    rows.forEach((row) => {
      const show = !query || row.dataset.search.includes(query);
      row.hidden = !show;
      if (show) visible += 1;
    });
    list.querySelectorAll(".glossary-group").forEach((group) => {
      const any = [...group.querySelectorAll(".term-row")].some((row) => !row.hidden);
      group.hidden = !any;
    });
    if (count) count.textContent = `${visible} term${visible === 1 ? "" : "s"}`;
    if (empty) empty.hidden = visible !== 0;
  };

  search.addEventListener("input", apply);
}
