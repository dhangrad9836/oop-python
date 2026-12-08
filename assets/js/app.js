import { modules } from "./data/course.js";
import { renderChrome, toggleNav, toast } from "./lib/chrome.js";
import { enhanceQuizzes } from "./lib/quiz.js";
import { setLastRoute } from "./lib/progress.js";
import { renderHome } from "./pages/home.js";
import { renderSyllabus } from "./pages/syllabus.js";
import { renderRefresher } from "./pages/refresher.js";
import { renderPatterns, mountPatterns } from "./pages/patterns.js";
import { renderCapstone } from "./pages/capstone.js";
import { renderGlossary, mountGlossary } from "./pages/glossary.js";
import { renderModule, mountModule } from "./pages/module.js";

const main = document.getElementById("main");
let currentChrome = { active: "home", crumbs: [{ label: "Course home" }] };

const staticRoutes = {
  "": {
    title: "Course home",
    active: "home",
    crumbs: [{ label: "Course home" }],
    render: renderHome,
  },
  syllabus: {
    title: "Syllabus",
    active: "syllabus",
    crumbs: [{ label: "Home", href: "#/" }, { label: "Syllabus" }],
    render: renderSyllabus,
  },
  refresher: {
    title: "Python refresher",
    active: "refresher",
    crumbs: [{ label: "Home", href: "#/" }, { label: "Python refresher" }],
    render: renderRefresher,
  },
  patterns: {
    title: "Pattern catalogue",
    active: "patterns",
    crumbs: [{ label: "Home", href: "#/" }, { label: "Pattern catalogue" }],
    render: renderPatterns,
    mount: mountPatterns,
  },
  capstone: {
    title: "Capstone project",
    active: "capstone",
    crumbs: [{ label: "Home", href: "#/" }, { label: "Capstone" }],
    render: renderCapstone,
  },
  glossary: {
    title: "Glossary",
    active: "glossary",
    crumbs: [{ label: "Home", href: "#/" }, { label: "Glossary" }],
    render: renderGlossary,
    mount: mountGlossary,
  },
};

function readLocation() {
  const hash = window.location.hash;
  if (!hash || hash === "#") return { path: "" };
  if (!hash.startsWith("#/")) return { anchor: hash.slice(1) };
  return { path: hash.slice(2).replace(/\/+$/, "") };
}

function notFound() {
  return {
    title: "Page not found",
    active: "home",
    crumbs: [{ label: "Home", href: "#/" }, { label: "Not found" }],
    html: `<p class="eyebrow">404</p>
      <h1 class="display">That page is not in the syllabus.</h1>
      <p class="lede">The link may be out of date, or the module number may not exist. Start from the course home or the pattern catalogue.</p>
      <div class="btn-row">
        <a class="btn btn-primary" href="#/">Course home</a>
        <a class="btn btn-outline" href="#/syllabus">Syllabus</a>
        <a class="btn btn-outline" href="#/patterns">Pattern catalogue</a>
      </div>`,
  };
}

function resolve(path) {
  if (!path) {
    const route = staticRoutes[""];
    return {
      ...route,
      html: route.render(),
      isModule: false,
    };
  }

  const moduleMatch = path.match(/^module\/(\d+)$/);
  if (moduleMatch) {
    const module = modules.find((item) => item.number === Number(moduleMatch[1]));
    if (!module) return notFound();
    const label = `Module ${String(module.number).padStart(2, "0")}`;
    const context = {
      active: `module:${module.id}`,
      crumbs: [{ label: "Home", href: "#/" }, { label }],
    };
    return {
      title: `${label} · ${module.title}`,
      active: context.active,
      crumbs: context.crumbs,
      html: renderModule(module),
      mount: (root) => mountModule(root, module, context),
      isModule: true,
    };
  }

  const page = staticRoutes[path];
  if (!page) return notFound();
  return {
    ...page,
    html: page.render(),
    isModule: false,
  };
}

function render() {
  const { path, anchor } = readLocation();

  if (anchor) {
    if (anchor === "main") {
      main.focus();
      return;
    }
    const target = document.getElementById(anchor);
    if (target) {
      target.scrollIntoView();
      return;
    }
  }

  const route = resolve(path);
  currentChrome = { active: route.active, crumbs: route.crumbs };

  main.innerHTML = route.html;
  document.title = `${route.title} · CS 250`;
  window.scrollTo(0, 0);
  renderChrome(currentChrome);
  enhanceQuizzes(main);
  if (route.mount) route.mount(main);
  if (route.isModule) setLastRoute(window.location.hash);
  toggleNav(false);
}

/* Copy-to-clipboard for every code block. */
document.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-copy]");
  if (!button) return;
  const figure = button.closest(".code");
  const code = figure?.querySelector("code")?.textContent ?? "";
  try {
    await navigator.clipboard.writeText(code);
    button.textContent = "Copied";
    toast("Code copied to clipboard");
    setTimeout(() => {
      button.textContent = "Copy";
    }, 1600);
  } catch {
    toast("Copy failed — select the code and copy it manually");
  }
});

/* In-page table of contents. */
document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-scroll]");
  if (!trigger) return;
  const target = document.getElementById(trigger.dataset.scroll);
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

/* Navigation behaviour. */
document.addEventListener("click", (event) => {
  if (event.target.closest(".nav-item") || event.target.closest(".brand")) {
    toggleNav(false);
  }
});

document.getElementById("scrim")?.addEventListener("click", () => toggleNav(false));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") toggleNav(false);
});

document.querySelector(".skip-link")?.addEventListener("click", (event) => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});

document.addEventListener("progress:change", () => {
  renderChrome(currentChrome);
});

window.addEventListener("hashchange", render);
render();
