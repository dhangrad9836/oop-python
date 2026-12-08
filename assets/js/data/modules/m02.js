import { py, out, note, tip, warn, pitfall, definition, table, shell } from "../../lib/format.js";

export default {
  id: "m02",
  number: 2,
  track: "Foundations",
  kicker: "Python Refresher II",
  title: "Functions, Collections, and Errors",
  summary:
    "Programs grow by naming things. This module builds the habits that make the rest of the course possible: small functions with honest contracts, the right collection for the job, generators for lazy streams, and exceptions used as part of an interface rather than as an afterthought.",
  minutes: 65,
  outcomes: [
    "Design small functions with clear parameters, return values, and docstrings.",
    "Choose between lists, tuples, dictionaries, and sets based on access pattern and semantics.",
    "Use comprehensions and generators without sacrificing readability.",
    "Read a traceback, raise meaningful exceptions, and decide when to catch one.",
    "Split a script into importable modules with a main guard.",
  ],
  sections: [
    {
      id: "functions",
      title: "2.1 Functions are contracts",
      html: `
<p>A function is a named promise: give me these inputs, and I will return this output. The smaller the promise, the easier it is to keep and to test. A function should do one thing, and its name should say what that thing is.</p>

${py(
  String.raw`
def average(scores, *, precision=1):
    """Return the mean score, rounded to the given precision."""
    if not scores:
        raise ValueError("scores must not be empty")
    return round(sum(scores) / len(scores), precision)


print(average([91, 84, 77]))
print(average([91, 84, 77], precision=2))
`,
  "average.py"
)}

${out(`
84.0
84.0
`)}

<p>Three details matter here. The docstring states the contract. The guard clause makes the failure explicit instead of letting <code>ZeroDivisionError</code> leak out. The <code>*</code> marks <code>precision</code> as keyword-only, so a caller cannot accidentally pass a second positional argument that means something else.</p>

${definition(
  "Pure function",
  "A function whose output depends only on its arguments and which changes nothing outside itself. Pure functions are trivially testable, safe to cache, and easy to reason about. Aim for them; isolate the impure edges."
)}

<h3>Defaults and the mutable-default trap</h3>
${py(
  String.raw`
def add_student(name, roster=[]):
    roster.append(name)
    return roster


print(add_student("Ada"))
print(add_student("Grace"))
`,
  "mutable_default.py"
)}

${out(`
['Ada']
['Ada', 'Grace']
`)}

<p>The default list is created once, when the function is defined, and reused across calls. This is a direct consequence of names binding to objects. The fix is the standard idiom: default to <code>None</code> and create a fresh object inside.</p>

${py(
  String.raw`
def add_student(name, roster=None):
    if roster is None:
        roster = []
    roster.append(name)
    return roster


print(add_student("Ada"))
print(add_student("Grace"))
`,
  "fixed_default.py"
)}

${out(`
['Ada']
['Grace']
`)}

<h3>Variable arguments, used sparingly</h3>
${py(
  String.raw`
def report(title, *rows, separator=" | "):
    print(title)
    for row in rows:
        print(separator.join(str(cell) for cell in row))


report("Enrolment", ("Ada", 91), ("Grace", 88), separator="  ")
report("Enrolment", ("Ada", 91))
`,
  "variadic.py"
)}

${out(`
Enrolment
Ada  91
Grace  88
Enrolment
Ada | 91
`)}

<p><code>*rows</code> collects extra positional arguments into a tuple. <code>**options</code> would collect extra keyword arguments into a dictionary. They are useful for wrappers and decorators, but a function with many optional arguments is usually a sign that it wants a configuration object — a class.</p>

<h3>Scope: names live in namespaces</h3>
<p>Python resolves a name by searching local, enclosing, global, then built-in scopes (the LEGB rule). Assignment inside a function creates a local name; if you truly need to rebind a module-level name, you must say <code>global</code>, which is usually a design smell.</p>

${py(
  String.raw`
count = 0

def bump():
    count = 1          # local, not the module-level count
    return count

print(bump(), count)
`,
  "scope.py"
)}

${out(`
1 0
`)}

${tip(
  "Prefer parameters to globals",
  "If a function needs a value, pass it in. If it needs to produce a value, return it. Globals make data flow invisible and tests order-dependent."
)}
`,
    },
    {
      id: "collections",
      title: "2.2 Collections and their personalities",
      html: `
<p>Python gives you four workhorse collections. Choosing well is mostly a question of what you need to do most often.</p>

${table(
  ["Type", "Literal", "Ordered", "Mutable", "Best at"],
  [
    ["<code>list</code>", "<code>[1, 2, 3]</code>", "yes", "yes", "sequences you append to and iterate"],
    ["<code>tuple</code>", "<code>(1, 2, 3)</code>", "yes", "no", "fixed records; dictionary keys"],
    ["<code>dict</code>", "<code>{\"a\": 1}</code>", "insertion", "yes", "lookup by key, grouping, counts"],
    ["<code>set</code>", "<code>{1, 2, 3}</code>", "no", "yes", "membership, deduplication, algebra"],
  ],
  { caption: "The four built-in collections" }
)}

${py(
  String.raw`
waitlist = ["Ada", "Grace"]
waitlist.append("Alan")
waitlist.insert(1, "Barbara")
print(waitlist)
print(sorted(waitlist))
waitlist.remove("Grace")
print(waitlist)
print(waitlist[0], waitlist[-1], waitlist[1:])
`,
  "lists.py"
)}

${out(`
['Ada', 'Barbara', 'Grace', 'Alan']
['Ada', 'Alan', 'Barbara', 'Grace']
['Ada', 'Barbara', 'Alan']
Ada Alan ['Barbara', 'Alan']
`)}

<p><code>sorted</code> returns a new list; <code>list.sort()</code> reorders in place and returns <code>None</code>. That difference — a new object versus a mutation — is worth memorising, because it shows up again and again in API design.</p>

<h3>Dictionaries are for meaning, not just storage</h3>
${py(
  String.raw`
grades = {"Ada": 91, "Grace": 88}
grades["Alan"] = 74
grades["Ada"] = 95

print(grades["Ada"])
print(grades.get("Barbara", "not enrolled"))
print("Grace" in grades)
print(list(grades.items()))
`,
  "dicts.py"
)}

${out(`
95
not enrolled
True
[('Ada', 95), ('Grace', 88), ('Alan', 74)]
`)}

${pitfall(
  "Do not use a dict where a class belongs",
  "A dictionary with a fixed set of keys that always travels together is an unnamed record. It works, but nothing stops a typo in a key or a missing field. Once behaviour attaches to the data, a class is clearer — that is Module 3."
)}

<h3>Tuples, unpacking, and records</h3>
${py(
  String.raw`
point = (4, 7)
x, y = point
print(x, y)

records = [("Ada", 91), ("Grace", 88), ("Alan", 74)]
for name, score in records:
    print(f"{name:<8}{score:>4}")

ranked = sorted(records, key=lambda pair: pair[1], reverse=True)
print(ranked)
`,
  "tuples.py"
)}

${out(`
4 7
Ada       91
Grace     88
Alan      74
[('Ada', 91), ('Grace', 88), ('Alan', 74)]
`)}

<p>Unpacking makes tuple-shaped data pleasant to read. The <code>key</code> function is how sorting copes with complex records: Python calls it once per element and sorts by the result.</p>

<h3>Sets and membership</h3>
${py(
  String.raw`
required = {"sku", "name", "quantity"}
supplied = {"name", "quantity", "reorder"}

print(required - supplied)     # missing
print(required & supplied)     # shared
print(required | supplied)     # union
print(len({"a", "a", "b"}))    # duplicates collapse
`,
  "sets.py"
)}

${out(`
{'sku'}
{'name', 'quantity'}
{'quantity', 'sku', 'name', 'reorder'}
2
`)}

<p>Set output order is not guaranteed, so never rely on it for presentation. Membership testing in a set is effectively constant time, which matters when you check thousands of values against a collection.</p>

${warn(
  "Copying is shallow by default",
  "<code>copy.copy(row)</code> duplicates the outer list but shares the nested objects. For nested structures, use <code>copy.deepcopy(row)</code> or rebuild explicitly. This will matter when we copy configuration objects in Module 7."
)}
`,
    },
    {
      id: "comprehensions",
      title: "2.3 Comprehensions and lazy iteration",
      html: `
<p>A comprehension builds a collection from an iterable in one expression. Used for simple transforms and filters, it is clearer than an append loop; used for anything complicated, it becomes a puzzle.</p>

${py(
  String.raw`
scores = [91, 84, 77, 58, 95]
passed = [score for score in scores if score >= 60]
curved = [min(score + 5, 100) for score in scores]
print(passed)
print(curved)

names = ["Ada", "Grace", "Alan"]
lengths = {name: len(name) for name in names}
print(lengths)

initials = {name[0] for name in names}
print(sorted(initials))
`,
  "comprehensions.py"
)}

${out(`
[91, 84, 77, 95]
[96, 89, 82, 63, 100]
{'Ada': 3, 'Grace': 5, 'Alan': 4}
['A', 'G']
`)}

<p>Read a comprehension as: <em>collect this expression, for each item in that iterable, if this condition holds</em>. If you need two conditions, nested loops, or a side effect, write the loop.</p>

${tip(
  "One screen rule",
  "If a comprehension needs more than about seventy characters or a second line of conditions, give it a name and use a loop. Density is not the same as clarity."
)}

<h3>Generators produce values on demand</h3>
<p>A generator function uses <code>yield</code> instead of building a list. It produces one value at a time and remembers where it stopped. This keeps memory flat when the input is large or comes from a file.</p>

${py(
  String.raw`
def reading_minutes(rows):
    for row in rows:
        yield row["minutes"]


rows = [{"minutes": 12}, {"minutes": 30}, {"minutes": 18}]
print(sum(reading_minutes(rows)))

squares = (n * n for n in range(5))
print(list(squares))
`,
  "generators.py"
)}

${out(`
60
[0, 1, 4, 9, 16]
`)}

<p>A generator can be consumed once. If you need the values twice, turn it into a list. Generators compose beautifully: <code>sum</code>, <code>any</code>, <code>all</code>, <code>max</code>, and <code>sorted</code> all accept them without materialising an intermediate list.</p>

${py(
  String.raw`
def numbers():
    for n in range(1, 20):
        if n % 3 == 0:
            yield n


print(any(n > 15 for n in numbers()))
print(sum(numbers()))
`,
  "compose.py"
)}

${out(`
True
63
`)}
`,
    },
    {
      id: "errors",
      title: "2.4 Errors are part of the interface",
      html: `
<p>When Python cannot do what you asked, it raises an exception. An uncaught exception ends the program and prints a traceback. The traceback is not noise: it is a stack of calls, read from the bottom up, ending at the line that failed.</p>

${py(
  String.raw`
def parse_age(raw):
    return int(raw)


print(parse_age("41"))
print(parse_age("forty-one"))
`,
  "uncaught.py"
)}

${out(`
41
Traceback (most recent call last):
  File "uncaught.py", line 6, in <module>
    print(parse_age("forty-one"))
  File "uncaught.py", line 2, in parse_age
    return int(raw)
ValueError: invalid literal for int() with base 10: 'forty-one'
`, "Terminal (abridged)")}

<p>The bottom line names the exception type and message. The lines above show the path that led there. Read the bottom line first, then walk upward until you reach your own code.</p>

<h3>The four clauses of try</h3>
${py(
  String.raw`
def parse_age(raw):
    try:
        value = int(raw)
    except ValueError as error:
        print("could not convert:", error)
        return None
    else:
        print("converted successfully")
        return value
    finally:
        print("parse attempt finished")


print(parse_age("41"))
print(parse_age("forty-one"))
`,
  "try_clauses.py"
)}

${out(`
converted successfully
parse attempt finished
41
could not convert: invalid literal for int() with base 10: 'forty-one'
parse attempt finished
None
`)}

${table(
  ["Clause", "Runs when", "Use for"],
  [
    ["<code>try</code>", "always", "the code that might fail"],
    ["<code>except</code>", "a matching exception was raised", "recovery or translation"],
    ["<code>else</code>", "no exception was raised", "the success path, kept out of try"],
    ["<code>finally</code>", "always, even on return", "cleanup: files, locks, connections"],
  ]
)}

${pitfall(
  "Bare except",
  "<code>except:</code> catches everything, including KeyboardInterrupt and genuine programming errors, which hides bugs. Catch the most specific exception you can handle. If you must catch broadly, re-raise with <code>raise</code>."
)}

<h3>Raising exceptions with meaning</h3>
${py(
  String.raw`
class InsufficientFunds(Exception):
    """Raised when a withdrawal exceeds the available balance."""


def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("amount must be positive")
    if amount > balance:
        raise InsufficientFunds(f"balance {balance} cannot cover {amount}")
    return balance - amount


try:
    print(withdraw(100, 30))
    print(withdraw(100, 150))
except InsufficientFunds as error:
    print("declined:", error)
`,
  "custom_error.py"
)}

${out(`
70
declined: balance 100 cannot cover 150
`)}

<p>A custom exception class with a docstring gives callers something specific to catch and gives readers a vocabulary. Keep the hierarchy shallow: one base exception per package, specific subclasses where a caller might reasonably react differently.</p>

${tip(
  "EAFP",
  "It is easier to ask forgiveness than permission. Try the operation and handle the failure, rather than checking every precondition first (<code>try: value = data[key]</code> versus <code>if key in data</code>). Both are valid; EAFP avoids race conditions and duplicated checks, but use explicit guards when the error would be expensive."
)}

<h3>Translating errors at boundaries</h3>
<p>A low-level <code>ValueError</code> from <code>int</code> means nothing to a user of your inventory program. Catch it where the input enters your system and raise a domain-specific error with context. Do not swallow it silently; either handle it or let it propagate.</p>
`,
    },
    {
      id: "modules",
      title: "2.5 Modules, environments, and the standard library",
      html: `
<p>A module is a <code>.py</code> file. Importing it executes its top-level code once and binds its definitions to names. That fact explains both the main guard and the rule against import-time side effects.</p>

${py(
  String.raw`
# inventory.py
"""Small inventory helpers used by the rest of the program."""

def total_units(items):
    return sum(item["quantity"] for item in items)


def low_stock(items):
    return [item for item in items if item["quantity"] <= item["reorder"]]


if __name__ == "__main__":
    sample = [{"sku": "PEN-01", "quantity": 12, "reorder": 10}]
    print(total_units(sample))
`,
  "inventory.py"
)}

<p>When you run <code>python inventory.py</code>, <code>__name__</code> is <code>"__main__"</code> and the demo runs. When another module imports <code>inventory</code>, the guard is false and only the definitions load. Keep imports cheap and free of printing, network access, or file writes.</p>

${table(
  ["Module", "What it gives you"],
  [
    ["<code>collections</code>", "<code>Counter</code>, <code>defaultdict</code>, <code>deque</code>, <code>namedtuple</code>"],
    ["<code>dataclasses</code>", "Declarative classes with equality, repr, and defaults (Module 4)"],
    ["<code>pathlib</code>", 'Object-oriented filesystem paths: <code>Path("data") / "scores.csv"</code>'],
    ["<code>json</code>, <code>csv</code>", "Reading and writing structured data"],
    ["<code>datetime</code>", "Dates, times, durations, time zones"],
    ["<code>decimal</code>", "Exact decimal arithmetic for money"],
    ["<code>abc</code>", "Abstract base classes (Module 4)"],
    ["<code>typing</code>", "Type hints and protocols (Modules 4 and 10)"],
  ]
)}

<h3>Virtual environments and packages</h3>
<p>Install project dependencies into a virtual environment so they do not leak into your system Python. The workflow is short and worth memorising:</p>

${shell(
  String.raw`
# create an environment in .venv (one per project)
python3 -m venv .venv

# activate it (macOS / Linux)
source .venv/bin/activate

# activate it (Windows PowerShell)
.venv\Scripts\Activate.ps1

# install the tools this course uses
python -m pip install pytest

# record dependencies for others
python -m pip freeze > requirements.txt
`,
  "terminal"
)}

${warn(
  "Do not commit .venv",
  "Add <code>.venv/</code>, <code>__pycache__/</code>, and <code>.pytest_cache/</code> to <code>.gitignore</code>. Dependencies are rebuilt from <code>requirements.txt</code>, not stored in the repository."
)}

<h3>Writing a module people can use</h3>
${py(
  String.raw`
"""Grade book utilities.

Public API:
    letter_grade(score) -> str
    class_average(scores) -> float
"""

def letter_grade(score):
    """Return the letter grade for a numeric score from 0 to 100."""
    if not 0 <= score <= 100:
        raise ValueError(f"score out of range: {score}")
    if score >= 90:
        return "A"
    if score >= 80:
        return "B"
    if score >= 70:
        return "C"
    if score >= 60:
        return "D"
    return "F"
`,
  "gradebook.py"
)}

<p>A module docstring states what the module is for. Function docstrings state the contract. Together they are the cheapest documentation you will ever write, and the one most likely to stay accurate because it lives next to the code.</p>
`,
    },
  ],
  walkthrough: {
    title: "Refactor an inventory report into functions",
    intro:
      "This is the central skill of the module: taking a script that works once and turning it into pieces that can be tested, reused, and reasoned about. Follow the refactor, then redo it from the original script yourself.",
    steps: [
      {
        title: "The script as written",
        code: String.raw`
inventory = [
    {"sku": "PEN-01", "name": "Pen", "quantity": 12, "reorder": 10},
    {"sku": "PAD-04", "name": "Notepad", "quantity": 3, "reorder": 8},
    {"sku": "CLP-02", "name": "Clip", "quantity": 40, "reorder": 25},
]

total = 0
for item in inventory:
    total += item["quantity"]
print("units in stock:", total)

low = []
for item in inventory:
    if item["quantity"] <= item["reorder"]:
        low.append(item)

for item in low:
    print("reorder:", item["name"], item["quantity"])
`,
        note:
          "It works, but the logic is tangled with printing, there is no guard against a missing key, and nothing here can be tested without capturing stdout.",
      },
      {
        title: "Extract calculations from presentation",
        code: String.raw`
def total_units(items):
    """Return the total quantity across all items."""
    return sum(item["quantity"] for item in items)


def low_stock(items):
    """Return items at or below their reorder threshold."""
    return [item for item in items if item["quantity"] <= item["reorder"]]


def reorder_line(item):
    """Format one reorder recommendation as a single line."""
    return f"{item['sku']:<8}{item['quantity']:>4} / {item['reorder']:<4}"
`,
        note:
          "Each function now has one job and a name. The calculations return data; formatting is separate. The boundary case (quantity equal to reorder) is included by <code>&lt;=</code>.",
      },
      {
        title: "Guard the data contract",
        code: String.raw`
REQUIRED_FIELDS = {"sku", "name", "quantity", "reorder"}


def validate(item):
    """Raise ValueError if an inventory item is missing fields."""
    missing = REQUIRED_FIELDS - item.keys()
    if missing:
        label = item.get("sku", "unknown item")
        raise ValueError(f"{label} is missing {sorted(missing)}")
    if item["quantity"] < 0:
        raise ValueError(f"negative quantity for {item['sku']}")


def total_units(items):
    for item in items:
        validate(item)
    return sum(item["quantity"] for item in items)
`,
        note:
          "The guard converts a confusing <code>KeyError</code> deep in a computation into a specific, actionable message at the boundary. This is the pattern we will later call a <em>value object</em>: validate once, then trust the data.",
      },
      {
        title: "Add a main guard",
        code: String.raw`
def main():
    inventory = [
        {"sku": "PEN-01", "name": "Pen", "quantity": 12, "reorder": 10},
        {"sku": "PAD-04", "name": "Notepad", "quantity": 3, "reorder": 8},
        {"sku": "CLP-02", "name": "Clip", "quantity": 40, "reorder": 25},
    ]

    print("units in stock:", total_units(inventory))
    print(f"{'SKU':<8}{'QTY':>4} / REORDER")
    for item in low_stock(inventory):
        print(reorder_line(item))


if __name__ == "__main__":
    main()
`,
        note:
          "All side effects now live behind <code>main()</code>, called only when the file is executed. An import is silent, which makes the module reusable and testable.",
      },
      {
        title: "The payoff: a test without a framework",
        code: String.raw`
def test_low_stock_includes_the_boundary():
    items = [
        {"sku": "A", "name": "A", "quantity": 8, "reorder": 8},
        {"sku": "B", "name": "B", "quantity": 9, "reorder": 8},
    ]
    flagged = low_stock(items)
    assert flagged == [items[0]], flagged


test_low_stock_includes_the_boundary()
print("all checks passed")
`,
        note:
          "Because <code>low_stock</code> returns a value instead of printing, it can be checked with a plain assertion. Module 10 turns this into a proper pytest suite. The refactor was not cosmetic: it created a seam where a test can enter.",
      },
    ],
  },
  exercises: [
    {
      title: "Word frequency, two ways",
      prompt: `<p>Given a sentence, count how many times each word appears, ignoring case and punctuation. Print the five most common words. First solve it with a plain dictionary and a loop, then solve it again with <code>collections.Counter</code>. Which version would you want to maintain?</p>`,
      hint: "Lowercase the text, replace punctuation with spaces, split, then update a count per word. For the sort, use key=lambda pair: pair[1].",
      solution: `${py(
        String.raw`
from collections import Counter

text = "The design of the system reflects the design of the team."

words = text.lower().replace(".", " ").split()

counts = {}
for word in words:
    counts[word] = counts.get(word, 0) + 1

top = sorted(counts.items(), key=lambda pair: pair[1], reverse=True)[:5]
print(top)

print(Counter(words).most_common(5))
`,
        "word_frequency.py"
      )}
      <p>Both print the same ranking; <code>Counter</code> is shorter and already handles the accumulation. Writing the plain version once is still useful — it is exactly what <code>Counter</code> does internally.</p>`,
    },
    {
      title: "A parser that does not crash",
      prompt: `<p>Write <code>parse_int(raw, default=None)</code>. It returns the integer value of <code>raw</code>, or <code>default</code> if conversion fails, and it raises <code>TypeError</code> if <code>default</code> is provided but is not an integer. Test it with <code>"42"</code>, <code>"4.2"</code>, <code>None</code>, and <code>" 17 "</code>.</p>`,
      hint: "Catch ValueError from int(). Check the default's type before the try block, so a programming error is not disguised as bad input.",
      solution: `${py(
        String.raw`
def parse_int(raw, default=None):
    """Parse an integer, returning default when raw is not numeric."""
    if default is not None and not isinstance(default, int):
        raise TypeError("default must be an int or None")
    try:
        return int(raw)
    except (TypeError, ValueError):
        return default


for candidate in ["42", "4.2", None, " 17 "]:
    print(repr(candidate), "->", parse_int(candidate))
print(parse_int("nope", default=0))
`,
        "parse_int.py"
      )}
      ${out(`
'42' -> 42
'4.2' -> None
None -> None
' 17 ' -> 17
0
`)}
      <p>Note the two different failure modes: bad input is an expected condition handled by <code>default</code>; a non-integer default is a caller error and raises. Keeping those separate is the beginning of interface design.</p>`,
    },
    {
      title: "Chunked reading with a generator",
      prompt: `<p>Write <code>chunks(items, size)</code> that yields consecutive lists of at most <code>size</code> items. It should work for any iterable, including one too large to hold in memory. Test it on <code>range(11)</code> with size 4, and confirm the last chunk is short.</p>`,
      hint: "Accumulate into a buffer, yield and clear when the buffer reaches size, then yield any remainder after the loop.",
      solution: `${py(
        String.raw`
def chunks(items, size):
    """Yield lists containing at most size items from any iterable."""
    if size < 1:
        raise ValueError("size must be at least 1")

    buffer = []
    for item in items:
        buffer.append(item)
        if len(buffer) == size:
            yield buffer
            buffer = []
    if buffer:
        yield buffer


print(list(chunks(range(11), 4)))
`,
        "chunks.py"
      )}
      ${out(`
[[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10]]
`)}
      <p>Assigning a fresh list after <code>yield</code> matters: if you call <code>buffer.clear()</code>, the consumer may see later mutations in a chunk it already received. Generators do not copy what they yield.</p>`,
    },
  ],
  quiz: [
    {
      q: "What does <code>def add(name, basket=[])</code> do wrong?",
      options: [
        "It is a syntax error.",
        "The default list is shared across calls, so items accumulate unexpectedly.",
        "It prevents callers from passing a list.",
        "It copies the list on every call.",
      ],
      answer: 1,
      why: "Defaults are evaluated once at definition time. Use None as the sentinel and build a new list inside the function.",
    },
    {
      q: "Which operation returns a new list rather than mutating in place?",
      options: ["<code>items.append(x)</code>", "<code>items.sort()</code>", "<code>sorted(items)</code>", "<code>items.remove(x)</code>"],
      answer: 2,
      why: "<code>sorted</code> returns a new list. <code>sort</code> mutates and returns None; append and remove mutate too.",
    },
    {
      q: "<code>data.get(\"missing\")</code> returns:",
      options: ["<code>KeyError</code>", "<code>None</code>", "<code>\"\"</code>", "<code>False</code>"],
      answer: 1,
      why: "get returns None when the key is absent and no default is supplied; subscripting with [] would raise KeyError.",
    },
    {
      q: "Why prefer a generator over a list comprehension for a million records?",
      options: [
        "Generators are always faster for every operation.",
        "Generators produce values lazily, so memory stays roughly constant.",
        "List comprehensions cannot handle more than 10,000 items.",
        "Generators preserve duplicates and lists do not.",
      ],
      answer: 1,
      why: "A generator yields one item at a time instead of materialising the whole collection. It can only be consumed once.",
    },
    {
      q: "Which except clause is the best default choice when handling a failed integer conversion?",
      options: ["<code>except:</code>", "<code>except Exception:</code>", "<code>except ValueError:</code>", "<code>except BaseException:</code>"],
      answer: 2,
      why: "Catch the specific exception you can handle. Broad handlers hide programming errors and unrelated failures.",
    },
  ],
};
