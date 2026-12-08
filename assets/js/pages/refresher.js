import { py, out, table, tip, warn, shell } from "../lib/format.js";

export function renderRefresher() {
  const cheatSheet = table(
    ["I want to…", "Python"],
    [
      ["Bind a name", "<code>x = 10</code>"],
      ["Print with formatting", "<code>print(f\"{x:&gt;8.2f}\")</code>"],
      ["Ask for input", "<code>name = input(\"Name: \")</code>"],
      ["Decide", "<code>if 0 &lt; x &lt; 10:</code>"],
      ["Repeat over values", "<code>for item in items:</code>"],
      ["Repeat n times", "<code>for i in range(n):</code>"],
      ["Count with an index", "<code>for i, item in enumerate(items, start=1):</code>"],
      ["Build a list", "<code>[f(x) for x in xs if p(x)]</code>"],
      ["Look up a key safely", "<code>data.get(key, default)</code>"],
      ["Loop a dict", "<code>for key, value in data.items():</code>"],
      ["Sort by a field", "<code>sorted(rows, key=lambda r: r[1])</code>"],
      ["Handle a failure", "<code>try: ... except ValueError as e: ...</code>"],
      ["Define a function", "<code>def area(width, height=1):</code>"],
      ["Return several values", "<code>return width, height</code> (a tuple)"],
      ["Import a module", "<code>from pathlib import Path</code>"],
      ["Run a script", "<code>python3 script.py</code>"],
      ["Create a virtual environment", "<code>python3 -m venv .venv</code>"],
      ["Install a package", "<code>python -m pip install pytest</code>"],
    ],
    { caption: "Syntax quick reference" }
  );

  return `
  <p class="eyebrow">Reference · No prior Python required</p>
  <h1 class="display">Python refresher</h1>
  <p class="lede">A complete fast track to the language you need for this course. Read it in order once, then use it as a lookup. Modules 1 and 2 go deeper, with exercises and worked examples.</p>

  <div class="toc">
    <span class="toc-label">Sections</span>
    <button data-scroll="r-values">Values</button>
    <button data-scroll="r-strings">Strings</button>
    <button data-scroll="r-flow">Control flow</button>
    <button data-scroll="r-functions">Functions</button>
    <button data-scroll="r-collections">Collections</button>
    <button data-scroll="r-errors">Errors</button>
    <button data-scroll="r-modules">Modules</button>
    <button data-scroll="r-classes">A first class</button>
    <button data-scroll="r-cheat">Cheat sheet</button>
  </div>

  <div class="prose">
    <h2 id="r-values">Values, names, and types</h2>
    <p>Python is dynamically typed: a name can refer to any object, and the object carries the type. Assignment binds a name to an object; it does not copy the value.</p>
    ${py(
      String.raw`
student = "Ada"          # str
score = 91.5             # float
attempts = 3             # int
passed = True            # bool
advisor = None           # absence of a value

print(type(score).__name__)
print(round(score), int(score))
`,
      "values.py"
    )}
    ${out(`float
92 91`)}
    <p>The five types you need immediately are <code>int</code>, <code>float</code>, <code>str</code>, <code>bool</code>, and <code>None</code>. Lists, tuples, dictionaries, and sets come next.</p>
    ${warn(
      "Aliasing, not copying",
      "<code>a = [1, 2]</code> then <code>b = a</code> gives two names for one list. <code>b.append(3)</code> is visible through <code>a</code>. Use <code>a.copy()</code> or <code>list(a)</code> for an independent list."
    )}

    <h2 id="r-strings">Strings and formatting</h2>
    <p>Strings are immutable sequences of characters. Indexing starts at zero; slices exclude the stop index. f-strings interpolate expressions and accept a format specification.</p>
    ${py(
      String.raw`
name = "Ada Lovelace"
print(name[0], name[-1])
print(name[0:3])
print(name.upper())

score = 91.456
print(f"{name}: {score:.1f}%")
print(f"|{name:>16}|")
print(f"{1234567:,}")
`,
      "strings.py"
    )}
    ${out(`A e
Ada
ADA LOVELACE
Ada Lovelace: 91.5%
|    Ada Lovelace|
1,234,567`)}
    <p><code>split</code>, <code>join</code>, <code>strip</code>, <code>replace</code>, and <code>startswith</code> cover most text work. String methods return new strings; the original never changes.</p>

    <h2 id="r-flow">Decisions and loops</h2>
    ${py(
      String.raw`
score = 84

if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
else:
    grade = "C"

print(grade)

total = 0
for value in [3, 7, 11]:
    total += value

print(total, total / 3)
`,
      "flow.py"
    )}
    ${out(`B
21 7.0`)}
    <p>Indentation defines blocks. Conditions use truthiness: <code>0</code>, <code>""</code>, empty collections, and <code>None</code> are falsy. Test for <code>None</code> with <code>is None</code>, and test a meaningful zero explicitly.</p>
    <p>Use <code>for</code> to iterate values and <code>while</code> when repetition depends on a condition that changes inside the loop. <code>break</code> exits early; <code>continue</code> skips to the next item.</p>
    ${py(
      String.raw`
for n in range(2, 10):
    if n % 3 == 0:
        print("first multiple of 3:", n)
        break

count = 3
while count > 0:
    print("countdown", count)
    count -= 1
`,
      "loops.py"
    )}
    ${out(`first multiple of 3: 3
countdown 3
countdown 2
countdown 1`)}

    <h2 id="r-functions">Functions</h2>
    <p>A function packages a calculation behind a name. Parameters can have defaults; arguments can be passed by position or by keyword. Return a value rather than printing from deep inside the logic.</p>
    ${py(
      String.raw`
def average(scores, *, precision=1):
    """Return the mean of a non-empty sequence of numbers."""
    if not scores:
        raise ValueError("scores must not be empty")
    return round(sum(scores) / len(scores), precision)


print(average([91, 84, 77]))
print(average([91, 84, 77], precision=2))
`,
      "functions.py"
    )}
    ${out(`84.0
84.0`)}
    ${tip(
      "Two habits worth forming now",
      "Give every function one job, and never use a mutable default (<code>def f(items=[])</code>). Defaults are created once and shared across calls; use <code>None</code> and build the object inside."
    )}

    <h2 id="r-collections">Collections</h2>
    ${table(
      ["Type", "Use it for", "Example"],
      [
        ["<code>list</code>", "ordered, changing sequences", "<code>[1, 2, 3]</code>"],
        ["<code>tuple</code>", "fixed records, dictionary keys", "<code>(x, y)</code>"],
        ["<code>dict</code>", "lookup by name; grouping and counts", "<code>{\"Ada\": 91}</code>"],
        ["<code>set</code>", "membership, deduplication", "<code>{\"a\", \"b\"}</code>"],
      ]
    )}
    ${py(
      String.raw`
scores = {"Ada": 91, "Grace": 88}
scores["Alan"] = 74
print(scores.get("Barbara", "not enrolled"))
print(list(scores))

names = ["Ada", "Grace", "Ada"]
print(sorted(set(names)))

rows = [("Ada", 91), ("Grace", 88)]
print(sorted(rows, key=lambda row: row[1], reverse=True))
`,
      "collections.py"
    )}
    ${out(`not enrolled
['Ada', 'Grace', 'Alan']
['Ada', 'Grace']
[('Ada', 91), ('Grace', 88)]`)}
    <p>A comprehension builds a collection in one expression: <code>[n * n for n in range(5) if n % 2 == 0]</code>. If it needs more than one condition or a side effect, write a loop instead.</p>

    <h2 id="r-errors">Errors and exceptions</h2>
    <p>A traceback is read from the bottom up: the last line names the exception and the message, the lines above show the path. Catch only what you can handle.</p>
    ${py(
      String.raw`
def parse_age(raw):
    try:
        return int(raw)
    except ValueError as error:
        print("bad input:", error)
        return None


print(parse_age("41"))
print(parse_age("forty-one"))
`,
      "errors.py"
    )}
    ${out(`41
bad input: invalid literal for int() with base 10: 'forty-one'
None`)}
    <p>Raise exceptions to signal a broken contract, and use custom exception classes to give callers something specific to catch. A bare <code>except:</code> hides bugs; catch <code>ValueError</code>, <code>KeyError</code>, or your own type.</p>

    <h2 id="r-modules">Modules and environments</h2>
    <p>A <code>.py</code> file is a module. Importing executes it once. Guard script-only code with <code>if __name__ == "__main__":</code> so imports stay silent and reusable.</p>
    ${py(
      String.raw`
def total(values):
    return sum(values)


if __name__ == "__main__":
    print(total([1, 2, 3]))
`,
      "module_demo.py"
    )}
    ${shell(
      String.raw`
python3 -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
python -m pip install pytest
python script.py
`,
      "terminal"
    )}
    <p>Keep a <code>.gitignore</code> with <code>.venv/</code>, <code>__pycache__/</code>, and <code>.pytest_cache/</code>. Dependencies belong in <code>requirements.txt</code> or <code>pyproject.toml</code>.</p>

    <h2 id="r-classes">A first class</h2>
    <p>A class keeps state and the rules that protect it together. <code>__init__</code> establishes the initial state; methods receive the instance as <code>self</code>; a <code>@property</code> exposes a computed or protected value.</p>
    ${py(
      String.raw`
class BankAccount:
    def __init__(self, owner, balance=0):
        if balance < 0:
            raise ValueError("negative opening balance")
        self.owner = owner
        self._balance = balance

    @property
    def balance(self):
        return self._balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self._balance += amount
        return self._balance


account = BankAccount("Ada", 100)
account.deposit(25)
print(account.owner, account.balance)
`,
      "first_class.py"
    )}
    ${out(`Ada 125`)}
    <p>That is the entire prerequisite for Module 3. From here, the course is about making that class honest, composable, and easy to change.</p>

    <h2 id="r-cheat">Cheat sheet</h2>
    ${cheatSheet}
    <div class="btn-row">
      <a class="btn btn-primary" href="#/module/1">Go deeper: Module 1</a>
      <a class="btn btn-outline" href="#/module/2">Module 2: functions and collections</a>
    </div>
  </div>`;
}
