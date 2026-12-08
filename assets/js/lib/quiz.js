/**
 * Multiple-choice quiz rendering and checking.
 * Explanations live in data attributes so no hidden markup is needed.
 */

import { escapeHtml } from "./format.js";
import { recordQuiz } from "./progress.js";

export function quizHtml(quiz, moduleId) {
  const items = quiz
    .map((question, index) => {
      const name = `${moduleId}-q${index}`;
      const options = question.options
        .map(
          (option, optionIndex) => `<label class="option">
        <input type="radio" name="${name}" value="${optionIndex}" />
        <span>${option}</span>
      </label>`
        )
        .join("");
      return `<li class="q" data-answer="${question.answer}">
      <p class="q-prompt"><span class="q-num">${index + 1}</span><span>${question.q}</span></p>
      <div class="options">${options}</div>
      <div class="feedback" hidden data-why="${escapeHtml(question.why)}"></div>
    </li>`;
    })
    .join("");

  return `<div class="quiz" data-module="${moduleId}">
    <ol class="q-list">${items}</ol>
    <div class="quiz-bar">
      <button class="btn btn-primary btn-sm" type="button" data-quiz-check>Check answers</button>
      <button class="btn btn-ghost btn-sm" type="button" data-quiz-reset>Try again</button>
      <p class="quiz-score" hidden></p>
    </div>
  </div>`;
}

function scoreQuiz(quiz) {
  const questions = [...quiz.querySelectorAll(".q")];
  const scoreEl = quiz.querySelector(".quiz-score");
  const unanswered = questions.filter((q) => !q.querySelector("input:checked"));

  if (unanswered.length) {
    scoreEl.hidden = false;
    scoreEl.innerHTML = `Answer all ${questions.length} questions first <span>(${unanswered.length} left)</span>`;
    return;
  }

  let score = 0;
  questions.forEach((question) => {
    const correct = Number(question.dataset.answer);
    const options = [...question.querySelectorAll(".option")];
    const chosenInput = question.querySelector("input:checked");
    const chosen = Number(chosenInput.value);
    const ok = chosen === correct;
    if (ok) score += 1;

    options.forEach((option, index) => {
      option.classList.toggle("is-correct", index === correct);
      if (index === chosen && !ok) option.classList.add("is-wrong");
      option.querySelector("input").disabled = true;
    });

    const feedback = question.querySelector(".feedback");
    const why = feedback.dataset.why || "";
    const letter = String.fromCharCode(65 + correct);
    feedback.hidden = false;
    feedback.classList.toggle("is-ok", ok);
    feedback.classList.toggle("is-no", !ok);
    feedback.innerHTML = ok
      ? `<strong>Correct.</strong> ${why}`
      : `<strong>Not quite — the answer is ${letter}.</strong> ${why}`;
  });

  const total = questions.length;
  const percent = Math.round((score / total) * 100);
  scoreEl.hidden = false;
  scoreEl.innerHTML = `${score} / ${total} correct · ${percent}% <span>${
    percent >= 80 ? "— ready to move on" : "— review the notes and retry"
  }</span>`;

  const result = recordQuiz(quiz.dataset.module, score, total);
  if (result && result.score === score) {
    document.dispatchEvent(new CustomEvent("quiz:recorded"));
  }
}

function resetQuiz(quiz) {
  quiz.querySelectorAll(".q").forEach((question) => {
    question.querySelectorAll(".option").forEach((option) => {
      option.classList.remove("is-correct", "is-wrong");
      const input = option.querySelector("input");
      input.disabled = false;
      input.checked = false;
    });
    const feedback = question.querySelector(".feedback");
    feedback.hidden = true;
    feedback.textContent = "";
  });
  const scoreEl = quiz.querySelector(".quiz-score");
  scoreEl.hidden = true;
  scoreEl.textContent = "";
}

export function enhanceQuizzes(root = document) {
  root.querySelectorAll(".quiz").forEach((quiz) => {
    if (quiz.dataset.wired === "true") return;
    quiz.dataset.wired = "true";
    quiz.addEventListener("click", (event) => {
      if (event.target.closest("[data-quiz-check]")) {
        scoreQuiz(quiz);
      } else if (event.target.closest("[data-quiz-reset]")) {
        resetQuiz(quiz);
      }
    });
  });
}
