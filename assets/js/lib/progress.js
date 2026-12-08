/**
 * Course progress, persisted in localStorage.
 * Everything degrades gracefully when storage is unavailable.
 */

const KEY = "cs250:progress:v1";

function blank() {
  return { completed: [], quizzes: {}, last: null, startedAt: new Date().toISOString() };
}

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const parsed = JSON.parse(raw);
    return {
      completed: Array.isArray(parsed.completed) ? parsed.completed : [],
      quizzes: parsed.quizzes && typeof parsed.quizzes === "object" ? parsed.quizzes : {},
      last: typeof parsed.last === "string" ? parsed.last : null,
      startedAt: parsed.startedAt || new Date().toISOString(),
    };
  } catch {
    return blank();
  }
}

function write(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* private browsing, full quota: progress simply does not persist */
  }
  document.dispatchEvent(new CustomEvent("progress:change"));
  return state;
}

export function getState() {
  return read();
}

export function isComplete(moduleId) {
  return read().completed.includes(moduleId);
}

export function toggleComplete(moduleId) {
  const state = read();
  state.completed = state.completed.includes(moduleId)
    ? state.completed.filter((id) => id !== moduleId)
    : [...state.completed, moduleId];
  return write(state);
}

export function setComplete(moduleId, done) {
  const state = read();
  const set = new Set(state.completed);
  if (done) set.add(moduleId);
  else set.delete(moduleId);
  state.completed = [...set];
  return write(state);
}

export function quizResult(moduleId) {
  return read().quizzes[moduleId] || null;
}

export function recordQuiz(moduleId, score, total) {
  const state = read();
  const previous = state.quizzes[moduleId];
  const best = previous && previous.total === total ? previous.score : -1;
  if (score >= best) {
    state.quizzes[moduleId] = { score, total, at: new Date().toISOString() };
    write(state);
  }
  return state.quizzes[moduleId];
}

export function setLastRoute(hash) {
  const state = read();
  state.last = hash;
  write(state);
}

export function getLastRoute() {
  return read().last;
}

export function getStats(totalModules) {
  const state = read();
  const completed = state.completed.length;
  const percent = totalModules > 0 ? Math.round((completed / totalModules) * 100) : 0;
  const quizScores = Object.values(state.quizzes);
  const quizAverage = quizScores.length
    ? Math.round(
        (quizScores.reduce((acc, q) => acc + q.score / Math.max(q.total, 1), 0) / quizScores.length) * 100
      )
    : null;
  return { completed, total: totalModules, percent, quizAverage, quizzesTaken: quizScores.length };
}

export function resetProgress() {
  return write(blank());
}
