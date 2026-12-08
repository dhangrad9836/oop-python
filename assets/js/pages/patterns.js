import { patterns, patternCategories } from "../data/patterns.js";

export function renderPatterns() {
  const cards = patterns
    .map((pattern) => {
      const categoryLabel =
        pattern.category.charAt(0).toUpperCase() + pattern.category.slice(1);
      const search = `${pattern.name} ${pattern.aka || ""} ${pattern.intent} ${pattern.when} ${pattern.category}`.toLowerCase();
      return `<article class="pat-card" data-category="${pattern.category}" data-search="${search.replace(/"/g, "&quot;")}">
      <h3>${pattern.name}<span class="pat-cat">${categoryLabel}</span></h3>
      ${pattern.aka ? `<p class="muted" style="font-size:.75rem;margin:0">aka ${pattern.aka}</p>` : ""}
      <p>${pattern.intent}</p>
      <details><summary>When to use it</summary><p>${pattern.when}</p></details>
      <div class="pat-foot"><a href="#/module/${pattern.module}">Taught in Module ${pattern.module} →</a></div>
    </article>`;
    })
    .join("");

  const filters = patternCategories
    .map(
      (category) =>
        `<button class="filter-btn${category.id === "all" ? " is-active" : ""}" type="button" data-filter="${category.id}">${category.label}</button>`
    )
    .join("");

  return `
  <p class="eyebrow">Reference · Gang of Four, 1994</p>
  <h1 class="display">Pattern catalogue</h1>
  <p class="lede">All twenty-three patterns from <em>Design Patterns: Elements of Reusable Object-Oriented Software</em>, summarised by intent. Each entry links to the module where it is developed in full with participants, Python code, and trade-offs.</p>

  <div class="filter-bar">
    <input type="search" data-pattern-search placeholder="Filter by name, intent, or category…" aria-label="Filter patterns" />
    ${filters}
    <span class="filter-count" data-pattern-count>${patterns.length} patterns</span>
  </div>

  <div class="pat-grid" data-pattern-grid>${cards}</div>
  <p class="empty-state" data-pattern-empty hidden>No pattern matches that filter.</p>

  <div class="callout note">
    <span class="callout-label">How to use this page</span>
    <p style="margin:0">Start from the problem, not the name. If you find yourself saying "this needs a pattern", describe the force instead: creation varies, algorithms vary, a lifecycle has transitions, an interface is incompatible. Then look for the pattern that resolves that force — and check its trade-offs before committing.</p>
  </div>`;
}

export function mountPatterns(root) {
  const search = root.querySelector("[data-pattern-search]");
  const grid = root.querySelector("[data-pattern-grid]");
  const count = root.querySelector("[data-pattern-count]");
  const empty = root.querySelector("[data-pattern-empty]");
  const buttons = [...root.querySelectorAll("[data-filter]")];
  if (!search || !grid) return;

  let category = "all";

  const apply = () => {
    const query = search.value.trim().toLowerCase();
    const cards = [...grid.querySelectorAll(".pat-card")];
    let visible = 0;
    cards.forEach((card) => {
      const matchesCategory = category === "all" || card.dataset.category === category;
      const matchesQuery = !query || card.dataset.search.includes(query);
      const show = matchesCategory && matchesQuery;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (count) count.textContent = `${visible} pattern${visible === 1 ? "" : "s"}`;
    if (empty) empty.hidden = visible !== 0;
  };

  search.addEventListener("input", apply);
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      category = button.dataset.filter;
      buttons.forEach((other) => other.classList.toggle("is-active", other === button));
      apply();
    });
  });
}
