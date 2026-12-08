/**
 * Formatting helpers shared by all course content modules.
 * Everything here returns plain HTML strings, so content can stay declarative.
 */

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const KEYWORDS = new Set(
  (
    "False None True and as assert async await break class continue def del elif else except " +
    "finally for from global if import in is lambda nonlocal not or pass raise return try " +
    "while with yield match case"
  ).split(" ")
);

const BUILTINS = new Set(
  (
    "print len range str int float bool list dict set tuple sorted sum min max enumerate zip " +
    "open type isinstance issubclass super property staticmethod classmethod object Exception " +
    "ValueError TypeError KeyError AttributeError NotImplementedError abc dataclass field " +
    "Counter defaultdict deque namedtuple repr iter next getattr setattr hasattr abs round any all"
  ).split(" ")
);

const TOKEN =
  /("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(#[^\n]*)|\b(False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|match|case)\b|\b(self|cls)\b|\b(\d+(?:\.\d+)?)\b|(@[\w.]+)|\b([A-Za-z_]\w*)\b/g;

/** A deliberately small Python highlighter: keywords, strings, numbers, comments. */
export function highlightPython(source) {
  let out = "";
  let last = 0;
  let match;
  TOKEN.lastIndex = 0;
  while ((match = TOKEN.exec(source)) !== null) {
    out += escapeHtml(source.slice(last, match.index));
    if (match[1]) out += `<span class="tok-str">${escapeHtml(match[1])}</span>`;
    else if (match[2]) out += `<span class="tok-com">${escapeHtml(match[2])}</span>`;
    else if (match[3]) out += `<span class="tok-kw">${match[3]}</span>`;
    else if (match[4]) out += `<span class="tok-self">${match[4]}</span>`;
    else if (match[5]) out += `<span class="tok-num">${match[5]}</span>`;
    else if (match[6]) out += `<span class="tok-dec">${escapeHtml(match[6])}</span>`;
    else if (match[7] && BUILTINS.has(match[7])) {
      out += `<span class="tok-builtin">${match[7]}</span>`;
    } else {
      out += escapeHtml(match[0]);
    }
    last = match.index + match[0].length;
  }
  out += escapeHtml(source.slice(last));
  return out;
}

const clean = (source) => String(source).replace(/^\n+/, "").replace(/\s+$/, "");

/** A Python code block with a copy button. */
export function py(source, caption = "python") {
  const code = clean(source);
  return `<figure class="code">
  <div class="code-bar"><span class="code-label">${escapeHtml(caption)}</span><button class="copy-btn" type="button" data-copy>Copy</button></div>
  <pre><code class="language-python">${highlightPython(code)}</code></pre>
</figure>`;
}

/** A terminal transcript (commands or error output), unhighlighted. */
export function shell(source, caption = "terminal") {
  return `<figure class="code">
  <div class="code-bar"><span class="code-label">${escapeHtml(caption)}</span><button class="copy-btn" type="button" data-copy>Copy</button></div>
  <pre><code class="language-shell">${escapeHtml(clean(source))}</code></pre>
</figure>`;
}

/** A monospace UML sketch or other plain-text diagram. */
export function diagram(source, caption = "UML sketch") {
  return `<figure class="diagram"><figcaption>${escapeHtml(caption)}</figcaption><pre>${escapeHtml(
    clean(source)
  )}</pre></figure>`;
}

/** Expected program output. */
export function out(source, caption = "Output") {
  return `<div class="output"><span class="output-label">${escapeHtml(caption)}</span><pre>${escapeHtml(clean(source))}</pre></div>`;
}

/** Body text / transcript block for narratives inside examples. */
export function note(title, html, kind = "note") {
  return `<aside class="callout ${kind}"><span class="callout-label">${escapeHtml(title)}</span>${html}</aside>`;
}

export function tip(title, html) {
  return note(title, html, "tip");
}

export function warn(title, html) {
  return note(title, html, "warn");
}

export function pitfall(title, html) {
  return note(title, html, "pitfall");
}

export function definition(term, html) {
  return `<div class="definition"><span class="term">${escapeHtml(term)}</span><p>${html}</p></div>`;
}

/** Build a table from header labels and row arrays of HTML. */
export function table(headers, rows, options = {}) {
  const head = headers
    .map((h, i) => `<th${i === 0 && options.firstNumeric ? ' class="num"' : ""}>${h}</th>`)
    .join("");
  const body = rows
    .map(
      (row) =>
        `<tr>${row
          .map((cell) => {
            const printable = typeof cell === "object" && cell !== null ? cell.html : cell;
            const numeric = typeof cell === "object" && cell !== null && cell.numeric;
            return `<td${numeric ? ' class="num"' : ""}>${printable}</td>`;
          })
          .join("")}</tr>`
    )
    .join("");
  return `<div class="table-wrap"><table${
    options.caption ? "" : ""
  }>${options.caption ? `<caption>${escapeHtml(options.caption)}</caption>` : ""}<thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

/** A GoF pattern card used by modules 7–9. */
export function patternCard({ name, category, aka, intent, when, participants, code, codeCaption, tradeoffs, usedIn }) {
  const list = (items) =>
    items && items.length ? `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>` : "";
  return `<article class="pattern" id="pat-${escapeHtml(name.toLowerCase().replace(/[^a-z0-9]+/g, "-"))}">
  <header class="pattern-head">
    <h3>${escapeHtml(name)}</h3>
    <span class="pat-tag">${escapeHtml(category)}</span>
    ${aka ? `<span class="pat-aka">aka ${escapeHtml(aka)}</span>` : ""}
  </header>
  <div class="pattern-body">
    <p><strong>Intent.</strong> ${intent}</p>
    <div class="pat-cols">
      <div class="pat-field"><h4>When to reach for it</h4><ul>${(when || []).map((w) => `<li>${w}</li>`).join("")}</ul></div>
      <div class="pat-field"><h4>Participants</h4>${list(participants)}</div>
    </div>
    ${code ? `<div class="pat-field"><h4>Python sketch</h4>${py(code, codeCaption || name.toLowerCase() + ".py")}</div>` : ""}
    ${
      tradeoffs
        ? `<div class="pat-field pat-tradeoff"><h4>Trade-offs &amp; Python notes</h4><p>${tradeoffs}</p></div>`
        : ""
    }
    ${usedIn ? `<div class="pat-field"><h4>In this course</h4><p>${usedIn}</p></div>` : ""}
  </div>
</article>`;
}
