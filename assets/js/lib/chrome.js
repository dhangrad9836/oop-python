/**
 * Persistent site chrome: sidebar, topbar, footer.
 */

import { course, groups, modules } from "../data/course.js";
import { getStats, isComplete } from "./progress.js";

const sidebarEl = () => document.getElementById("sidebar");
const topbarEl = () => document.getElementById("topbar");
const footerEl = () => document.getElementById("footer");

function moduleById(id) {
  return modules.find((module) => module.id === id);
}

function navItem(module, active) {
  const done = isComplete(module.id);
  const classes = [
    "nav-item",
    active === `module:${module.id}` ? "is-active" : "",
    done ? "is-done" : "",
  ]
    .filter(Boolean)
    .join(" ");
  return `<a class="${classes}" href="#/module/${module.number}" aria-current="${
    active === `module:${module.id}` ? "page" : "false"
  }">
    <span class="nav-num">${String(module.number).padStart(2, "0")}</span>
    <span class="nav-title">${module.title}</span>
    <span class="nav-mark" title="Completed">✓</span>
  </a>`;
}

function plainItem(label, href, active, key) {
  return `<a class="nav-item plain${active === key ? " is-active" : ""}" href="${href}">
    <span class="nav-title">${label}</span>
    <span class="nav-mark">→</span>
  </a>`;
}

export function renderSidebar(active = "home") {
  const el = sidebarEl();
  if (!el) return;
  const stats = getStats(modules.length);
  const groupMarkup = groups
    .map((group) => {
      const ids = group.modules.map((id) => moduleById(id)).filter(Boolean);
      return `<div class="nav-group">
        <p class="nav-label">${group.title}</p>
        ${ids.map((module) => navItem(module, active)).join("")}
      </div>`;
    })
    .join("");

  el.innerHTML = `
  <a class="brand" href="#/">
    <span class="brand-code">${course.code}</span>
    <span class="brand-title">${course.title}</span>
    <span class="brand-sub">${course.subtitle}</span>
  </a>

  <div class="progress-box">
    <div class="progress-row"><span>Modules complete</span><strong>${stats.completed} / ${stats.total}</strong></div>
    <div class="progress-track"><div class="progress-fill" style="width:${stats.percent}%"></div></div>
  </div>

  <nav aria-label="Course sections">
    <div class="nav-group">
      <p class="nav-label">Start here</p>
      ${plainItem("Course home", "#/", active, "home")}
      ${plainItem("Syllabus &amp; schedule", "#/syllabus", active, "syllabus")}
      ${plainItem("Python refresher", "#/refresher", active, "refresher")}
    </div>
    ${groupMarkup}
    <div class="nav-group">
      <p class="nav-label">Reference</p>
      ${plainItem("Pattern catalogue", "#/patterns", active, "patterns")}
      ${plainItem("Glossary", "#/glossary", active, "glossary")}
    </div>
    <div class="nav-group">
      <p class="nav-label">Assessment</p>
      ${plainItem("Capstone project", "#/capstone", active, "capstone")}
    </div>
  </nav>

  <div class="sidebar-foot">
    <p>${course.term} · ${course.version}</p>
    <p>Progress is stored in this browser only.</p>
  </div>`;
}

export function renderTopbar(crumbs = [{ label: "Course home" }]) {
  const el = topbarEl();
  if (!el) return;
  const stats = getStats(modules.length);
  const crumbMarkup = crumbs
    .map((crumb, index) => {
      const last = index === crumbs.length - 1;
      return `<li>${
        last || !crumb.href
          ? `<span class="current">${crumb.label}</span>`
          : `<a href="${crumb.href}">${crumb.label}</a>`
      }</li>`;
    })
    .join("");

  el.innerHTML = `
    <button class="menu-btn" id="menu-btn" type="button" aria-expanded="false" aria-controls="sidebar">
      <span aria-hidden="true">☰</span> Menu
    </button>
    <ol class="crumbs">${crumbMarkup}</ol>
    <div class="topbar-right">
      <span class="pill">${stats.percent}% complete</span>
      <a href="#/capstone">Capstone</a>
    </div>`;

  const menuBtn = el.querySelector("#menu-btn");
  menuBtn?.addEventListener("click", () => toggleNav());
}

export function renderFooter() {
  const el = footerEl();
  if (!el) return;
  el.innerHTML = `
  <div class="footer-inner">
    <p class="footer-brand">${course.code} · ${course.title}</p>
    <p>Pattern catalogue after Gamma, Helm, Johnson &amp; Vlissides, <em>Design Patterns</em> (1994). Built for GitHub Pages.</p>
    <p><a href="#/syllabus">Syllabus</a> · <a href="#/patterns">Pattern catalogue</a> · <a href="#/capstone">Capstone</a></p>
  </div>`;
}

export function renderChrome({ active = "home", crumbs } = {}) {
  renderSidebar(active);
  renderTopbar(crumbs);
  renderFooter();
  syncNavButton();
}

export function toggleNav(force) {
  const open = typeof force === "boolean" ? force : !document.body.classList.contains("nav-open");
  document.body.classList.toggle("nav-open", open);
  const scrim = document.getElementById("scrim");
  if (scrim) scrim.hidden = !open;
  const menuBtn = document.getElementById("menu-btn");
  if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
}

function syncNavButton() {
  const open = document.body.classList.contains("nav-open");
  const menuBtn = document.getElementById("menu-btn");
  if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
  const scrim = document.getElementById("scrim");
  if (scrim) scrim.hidden = !open;
}

/** Toast message used by copy-to-clipboard and progress actions. */
let toastTimer = null;
export function toast(message) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2200);
}
