import { py, out, note, tip, warn, pitfall, definition, table } from "../../lib/format.js";

export default {
  id: "m01",
  number: 1,
  track: "Foundations",
  kicker: "Python Refresher I",
  title: "Values, Names, and Control Flow",
  summary:
    "Before we design objects, we need a precise mental model of what Python is doing. This module treats the interpreter as a machine that binds names to objects, then uses that model to make decisions and repeat work without confusion.",
  minutes: 50,
  outcomes: [
    "Explain the difference between a name, an object, and a variable in the C sense.",
    "Predict when two names will see the same mutation and when they will not.",
    "Choose correctly between numbers, strings, booleans, and None, and format them for humans.",
    "Write conditionals and loops that read like prose, including guard clauses and loop else.",
  ],
  sections: [
    {
      id: "mental-model",
      title: "1.1 A program is a model of a process",
      html: `
<p>A Python program is executed from top to bottom, statement by statement. Every statement either creates an object, binds a name to an object, or asks an object to do something. That is almost the whole story. The rest is vocabulary.</p>

${definition(
  "Object",
  "A value stored in memory with three properties: an <em>identity</em> (where it lives, exposed by <code>id()</code>), a <em>type</em> (what it is, exposed by <code>type()</code>), and a <em>value</em> (what it currently contains)."
)}

${definition(
  "Name",
  "A label in a namespace that refers to an object. Assignment does not copy a value into a box; it attaches a label to an object. Python names are closer to sticky notes than to storage boxes."
)}

${py(
  String.raw`
student = "Ada Lovelace"
scores = [91, 84, 77]

print(type(student))
print(type(scores))
print(student.upper())
`,
  "types_and_names.py"
)}

${out(`
<class 'str'>
<class 'list'>
ADA LOVELACE
`)}

<p>Nothing surprising yet. But the sticky-note model has a consequence that trips up nearly everyone: assigning one name to another does not copy the object. Both names refer to the <em>same</em> object.</p>

${py(
  String.raw`
roster = ["Ada", "Grace", "Alan"]
backup = roster          # same list, two names
backup.append("Barbara")

print(roster)
print(roster is backup)  # identity comparison
print(roster == backup)  # value comparison
`,
  "aliasing.py"
)}

${out(`
['Ada', 'Grace', 'Alan', 'Barbara']
True
True
`)}

<p>The <code>append</code> was made through <code>backup</code>, but <code>roster</code> changed too, because there was only ever one list. If you want an independent copy, say so explicitly with <code>list(roster)</code> or <code>roster.copy()</code>.</p>

${tip(
  "The working rule",
  "Think <code>name → object</code>, not <code>name = box containing value</code>. Almost every surprising Python bug about mutation, default arguments, and shared state follows from this one distinction."
)}

${note(
  "Why this matters for OOP",
  "When you write <code>self.balance = balance</code> in a class, you are attaching a name inside an object to a value. If that value is a mutable list, every instance can end up sharing it unless you create a fresh list per instance. We will meet that bug in Module 3."
)}
`,
    },
    {
      id: "types",
      title: "1.2 Numbers, strings, and the values between",
      html: `
<p>Python's built-in types are small in number and generous in behaviour. For this course you need five: <code>int</code>, <code>float</code>, <code>str</code>, <code>bool</code>, and the single value <code>None</code>.</p>

<h3>Arithmetic that does what you mean</h3>
${py(
  String.raw`
subtotal = 19.95
tax_rate = 0.0875
total = subtotal * (1 + tax_rate)

print(total)
print(round(total, 2))
print(7 // 2, 7 % 2, 2 ** 10)
`,
  "arithmetic.py"
)}

${out(`
21.695625
21.7
3 1 1024
`)}

<p>Three operators deserve names: <code>//</code> is floor division (it discards the remainder), <code>%</code> is the remainder, and <code>**</code> is exponentiation. Division with <code>/</code> always produces a <code>float</code>, even when the result is whole.</p>

${warn(
  "Floats are approximate",
  "Binary floating point cannot represent <code>0.1</code> exactly, so money arithmetic can drift. For real financial code use <code>decimal.Decimal</code> or integer cents. For this course, <code>round()</code> is enough."
)}

<h3>Strings are sequences, and they are immutable</h3>
${py(
  String.raw`
course_code = "CS 250"
print(course_code[0], course_code[-1])
print(course_code[0:2])
print(course_code.replace("250", "350"))
print(course_code)

name = "Ada"
score = 91.456
print(f"{name} scored {score:.1f}%")
print("|{:>10}|{:<8}|".format(name, "pass"))
`,
  "strings.py"
)}

${out(`
C 0
CS
CS 350
CS 250
Ada scored 91.5%
|       Ada|pass    |
`)}

<p>Indexing is zero-based; negative indices count from the end. A slice <code>[start:stop]</code> includes <code>start</code> and excludes <code>stop</code>, so <code>[0:2]</code> gives two characters. <code>replace</code> returns a new string; it cannot change the original, because strings are immutable.</p>

<p>Prefer f-strings for anything a human will read. The format spec after the colon is a small language of its own: <code>.1f</code> means one decimal place, <code>&gt;10</code> means right-align in ten columns, <code>,</code> inserts thousands separators. We will use these in report walkthroughs.</p>

${py(
  String.raw`
print(f"{1234567:,.2f}")
print(f"{0.42:.0%}")
print(f"{'objects':*^20}")
`,
  "formatting.py"
)}

${out(`
1,234,567.00
42%
******objects*******
`)}

<h3>Booleans and None</h3>
<p><code>True</code> and <code>False</code> are the only two booleans. <code>None</code> is a distinct value meaning "no object here"; it is not zero, not an empty string, and not false in the sense of arithmetic. Test for it with <code>is None</code>, never <code>== None</code>.</p>

<p>Comparisons chain naturally, and logical operators short-circuit:</p>

${py(
  String.raw`
score = 84
print(0 <= score <= 100)
print(score < 60 or score >= 90)
print(not (score < 60))
`,
  "booleans.py"
)}

${out(`
True
False
True
`)}
`,
    },
    {
      id: "conditionals",
      title: "1.3 Decisions, guard clauses, and match",
      html: `
<p>An <code>if</code> statement selects a block to run. Indentation is the syntax: four spaces per level, consistently. Parentheses around the condition are unnecessary.</p>

${py(
  String.raw`
enrolled = 28
capacity = 30

if enrolled < capacity:
    print("Room available")
elif enrolled == capacity:
    print("Waitlist only")
else:
    print("Over capacity")
`,
  "capacity.py"
)}

${out(`
Room available
`)}

<p>Conditions do not need to be booleans. Python evaluates any object for <em>truthiness</em>:</p>

${table(
  ["Value", "Truthiness", "Typical meaning"],
  [
    ["<code>0</code>, <code>0.0</code>", "falsy", "nothing counted"],
    ["<code>\"\"</code>", "falsy", "no text"],
    ["<code>[]</code>, <code>{}</code>, <code>set()</code>", "falsy", "empty collection"],
    ["<code>None</code>", "falsy", "absent"],
    ["everything else", "truthy", "including <code>\"False\"</code> and <code>[0]</code>"],
  ],
  { caption: "Truthiness in Python" }
)}

${pitfall(
  "The classic trap",
  "<code>if value:</code> skips a legitimate <code>0</code> or empty string. When zero or empty is meaningful, test explicitly: <code>if value is not None:</code> or <code>if len(items) == 0:</code>."
)}

<h3>Guard clauses keep nesting flat</h3>
<p>A guard clause returns or skips early when a precondition fails, leaving the main path unindented. Compare two versions of the same validation:</p>

${py(
  String.raw`
# Nested version: the happy path drifts right
if user is not None:
    if user.is_active:
        if user.email:
            print("sending receipt")


# Guard-clause version: fail fast, then proceed
if user is None:
    raise ValueError("user is required")
if not user.is_active:
    raise PermissionError("inactive account")
if not user.email:
    raise ValueError("email is required")
print("sending receipt")
`,
  "guards.py"
)}

<p>The second version is longer in lines but far easier to scan: each precondition is checked once, and the successful path never moves sideways. Use this style inside functions.</p>

<h3>Structural pattern matching, briefly</h3>
<p>Python 3.10 added <code>match</code>. It compares a value against patterns, not just literals. Think of it as a clearer <code>elif</code> chain when you are dispatching on shape or on a small set of fixed values.</p>

${py(
  String.raw`
command = "list"

match command:
    case "list":
        print("Listing records")
    case "add":
        print("Adding a record")
    case _:
        print("Unknown command")
`,
  "commands.py"
)}

${out(`
Listing records
`)}

${tip(
  "When to use match",
  "Use it for command dispatch and for destructuring simple structures. Do not force every conditional into <code>match</code>; an <code>if</code> is often clearer, especially when the condition is a range or a compound test."
)}
`,
    },
    {
      id: "loops",
      title: "1.4 Loops and the shape of repetition",
      html: `
<p>There are two loops in Python and one of them does most of the work. <code>for</code> iterates over a sequence of values; <code>while</code> repeats while a condition holds. Reach for <code>for</code> first.</p>

${py(
  String.raw`
readings = [12, 30, 45, 8]

total = 0
longest = readings[0]
for minutes in readings:
    total += minutes
    if minutes > longest:
        longest = minutes

print(total, total / len(readings), longest)
`,
  "readings.py"
)}

${out(`
95 23.75 45
`)}

<p>This is the accumulator pattern: start with a neutral value, update it once per item. You will use it constantly: sums, counts, maxima, string building, collecting errors.</p>

<h3>Counting positions and generating ranges</h3>
<p><code>enumerate</code> gives you the index and the value together; <code>zip</code> walks several sequences in parallel. Both are preferable to manual index bookkeeping.</p>

${py(
  String.raw`
topics = ["objects", "inheritance", "patterns"]

for position, topic in enumerate(topics, start=1):
    print(f"{position}. {topic}")

letters = ["a", "b", "c"]
numbers = [1, 2, 3]
for letter, number in zip(letters, numbers):
    print(letter, number)

for attempt in range(3):
    print("attempt", attempt)
`,
  "iteration.py"
)}

${out(`
1. objects
2. inheritance
3. patterns
a 1
b 2
c 3
attempt 0
attempt 1
attempt 2
`)}

<p><code>range(stop)</code> stops before <code>stop</code>, just like slicing. <code>range(start, stop, step)</code> is the general form. If you find yourself writing <code>for i in range(len(items))</code>, pause: you almost always want <code>enumerate</code> or direct iteration.</p>

<h3>break, continue, and the forgotten else</h3>
${py(
  String.raw`
for n in range(1, 7):
    if n % 2 == 0:
        continue          # skip the rest of this iteration
    print(n)

for candidate in [3, 9, 12]:
    if candidate % 2 == 0:
        print("found an even number:", candidate)
        break
else:
    print("no even numbers at all")
`,
  "break_continue.py"
)}

${out(`
1
3
5
found an even number: 12
`)}

<p>A <code>for</code> loop's <code>else</code> block runs only if the loop finished without hitting <code>break</code>. It reads oddly at first, but it expresses "search and report nothing found" without a flag variable.</p>

${pitfall(
  "Infinite while loops",
  "Every <code>while</code> needs a path to falsify its condition. If the condition is <code>True</code>, make the exit condition obvious in a comment and use <code>break</code>. Run loops with a deliberately small range while developing."
)}

<h3>Reading input</h3>
<p><code>input()</code> always returns a string, even when the user types digits. Convert deliberately, and expect the conversion to fail on bad input — Module 2 shows how to handle that with exceptions.</p>

${py(
  String.raw`
raw_age = "37"                 # imagine: raw_age = input("Age: ")
age = int(raw_age)
print(f"Next year you will be {age + 1}")

print("a", "b", "c", sep=" | ")
`,
  "input_preview.py"
)}

${out(`
Next year you will be 38
a | b | c
`)}
`,
    },
  ],
  walkthrough: {
    title: "Trace a grade report from a dictionary",
    intro:
      "A single program built in five passes. At each step, predict the output before you read it — that prediction is the exercise. The final version handles alignment, grading, and missing data.",
    steps: [
      {
        title: "Start with the data and one loop",
        code: String.raw`
students = {
    "Ada": [91, 84, 77],
    "Grace": [88, 94],
    "Alan": [62, 58, 71],
}

for name, scores in students.items():
    average = sum(scores) / len(scores)
    print(name, round(average, 1))
`,
        note:
          "A dictionary maps each student to a list of scores. <code>.items()</code> yields key/value pairs, which is exactly the loop shape we need. The average is the sum divided by the count.",
      },
      {
        title: "Turn the average into a letter grade",
        code: String.raw`
for name, scores in students.items():
    average = sum(scores) / len(scores)

    if average >= 90:
        grade = "A"
    elif average >= 80:
        grade = "B"
    elif average >= 70:
        grade = "C"
    elif average >= 60:
        grade = "D"
    else:
        grade = "F"

    print(name, average, grade)
`,
        note:
          "Order matters. Each branch assumes the previous thresholds failed, so the chain must run from highest to lowest. This is a decision table expressed as code.",
      },
      {
        title: "Align the columns",
        code: String.raw`
for name, scores in students.items():
    average = sum(scores) / len(scores)
    grade = "B"                      # assume step 2 is in place
    print(f"{name:<8}{average:>7.1f}   {grade}")
`,
        note:
          "Format specs do the layout work: <code>&lt;8</code> left-aligns the name in eight columns, <code>&gt;7.1f</code> right-aligns a number with one decimal. Fixed-width columns are the simplest honest report.",
      },
      {
        title: "Handle a student with no scores",
        code: String.raw`
students["Barbara"] = []

for name, scores in students.items():
    if not scores:
        print(f"{name:<8}{'n/a':>7}   —")
        continue

    average = sum(scores) / len(scores)
    print(f"{name:<8}{average:>7.1f}   B")
`,
        note:
          "Without the guard, division by zero raises <code>ZeroDivisionError</code> and the whole report dies. The guard clause keeps the loop alive and tells the reader what happened. Note the em dash placeholder for a missing grade.",
      },
      {
        title: "The finished program",
        code: String.raw`
students = {
    "Ada": [91, 84, 77],
    "Grace": [88, 94],
    "Alan": [62, 58, 71],
    "Barbara": [],
}

def letter_grade(average):
    if average >= 90:
        return "A"
    if average >= 80:
        return "B"
    if average >= 70:
        return "C"
    if average >= 60:
        return "D"
    return "F"

print(f"{'Student':<10}{'Average':>8}   Grade")
print("-" * 28)
for name, scores in students.items():
    if not scores:
        print(f"{name:<10}{'n/a':>8}   —")
        continue
    average = sum(scores) / len(scores)
    print(f"{name:<10}{average:>8.1f}   {letter_grade(average)}")
`,
        note:
          "The grading rule moved into a function so it has a name and can be tested. Notice the guard clauses inside <code>letter_grade</code>: each <code>if</code> returns, so no <code>else</code> is needed. Module 2 makes this refactoring habit explicit.",
      },
    ],
  },
  exercises: [
    {
      title: "The Collatz sequence",
      prompt: `<p>Start with a positive integer <code>n</code>. If it is even, halve it; if it is odd, replace it with <code>3n + 1</code>. Repeat until you reach 1. Count the steps. Write the loop for <code>27</code> and print the count. Then answer: what happens if <code>n</code> starts at 0 or a negative number?</p>`,
      hint: "Use a while loop whose condition is n != 1, and increment a counter after each transformation.",
      solution: `${py(
        String.raw`
start = 27
n = start
steps = 0
peak = n

while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    peak = max(peak, n)
    steps += 1

print(f"{start} reaches 1 in {steps} steps (peak {peak})")
`,
        "collatz.py"
      )}
      <p>The count for 27 is 111 steps and the peak is 9232. With <code>n = 0</code> the loop never terminates (0 stays 0), so a real program should validate its input: <code>if start &lt; 1: raise ValueError(...)</code>. The Collatz conjecture is unproven, which is why the loop has no mathematical guarantee for every starting value.</p>`,
    },
    {
      title: "A temperature conversion table",
      prompt: `<p>Print a table of Celsius temperatures from −10 to 40 in steps of 10, with the Fahrenheit equivalent to one decimal place. Use a header row and aligned columns. Formula: <code>F = C × 9 / 5 + 32</code>.</p>`,
      hint: "range(-10, 41, 10) gives the Celsius values. Format the header with the same widths as the body.",
      solution: `${py(
        String.raw`
print(f"{'C':>6}{'F':>9}")
print("-" * 15)
for celsius in range(-10, 41, 10):
    fahrenheit = celsius * 9 / 5 + 32
    print(f"{celsius:>6}{fahrenheit:>9.1f}")
`,
        "temperature_table.py"
      )}
      ${out(`
     C        F
---------------
   -10       14.0
     0       32.0
    10       50.0
    20       68.0
    30       86.0
    40      104.0
`)}
      <p>Try changing the step to 5 and see whether the columns still line up. They will, because the width belongs to the format spec, not to the data.</p>`,
    },
    {
      title: "Password audit",
      prompt: `<p>Given a list of candidate passwords, accept one only if it is at least eight characters long, contains at least one digit, and contains no whitespace. Loop over the list, print each verdict, and finish with a count. Use only what this module has covered: no functions, no regular expressions.</p>
      <p>Test with: <code>["sunflower", "Tr0ub4dor", "correct horse", "S3curePass", "abc123"]</code>.</p>`,
      hint: "Use two boolean flags inside the character loop, then combine them with and/not in the decision.",
      solution: `${py(
        String.raw`
passwords = ["sunflower", "Tr0ub4dor", "correct horse", "S3curePass", "abc123"]

accepted = 0
for password in passwords:
    long_enough = len(password) >= 8
    has_digit = False
    has_space = False

    for character in password:
        if character.isdigit():
            has_digit = True
        if character.isspace():
            has_space = True

    if long_enough and has_digit and not has_space:
        accepted += 1
        print("accepted:", password)
    else:
        print("rejected:", password)

print(f"{accepted} of {len(passwords)} accepted")
`,
        "password_audit.py"
      )}
      <p>Two accepted: <code>Tr0ub4dor</code> and <code>S3curePass</code>. "correct horse" fails on the space, "sunflower" on the digit, and "abc123" on length. When we reach Module 6, this loop becomes a small policy object — and in Module 7, a Strategy.</p>`,
    },
  ],
  quiz: [
    {
      q: "After <code>a = [1, 2]</code> and <code>b = a</code>, the statement <code>b.append(3)</code> leaves <code>a</code> as:",
      options: ["<code>[1, 2]</code>", "<code>[1, 2, 3]</code>", "<code>[3]</code>", "an error, because lists are immutable"],
      answer: 1,
      why: "Assignment binds a second name to the same list object. Mutating through either name is visible through both.",
    },
    {
      q: "What is the value of <code>7 // 2</code>?",
      options: ["3.5", "3", "4", "1"],
      answer: 1,
      why: "Floor division discards the fractional part and returns an int here. Use <code>/</code> for true division and <code>%</code> for the remainder.",
    },
    {
      q: "Which of these values is falsy?",
      options: ["<code>\"0\"</code>", "<code>[0]</code>", "<code>0</code>", "<code>\"False\"</code>"],
      answer: 2,
      why: "Zero is falsy. Non-empty strings and non-empty lists are truthy, whatever they contain; this is why <code>if value:</code> is the wrong test for a meaningful zero.",
    },
    {
      q: "A <code>for</code> loop over an empty list is followed by an <code>else</code> block. What happens?",
      options: [
        "The else block is skipped.",
        "The else block runs, because the loop never hit a break.",
        "Python raises an error.",
        "The loop runs once with a None value.",
      ],
      answer: 1,
      why: "Loop else is about exhaustion, not iteration count. No break means else runs — even for zero iterations.",
    },
    {
      q: "Which test correctly checks that a variable holds no object?",
      options: ["<code>if x == None:</code>", "<code>if x is None:</code>", "<code>if not x:</code>", "<code>if x is not True:</code>"],
      answer: 1,
      why: "<code>is None</code> compares identity against the single None object. <code>not x</code> would also catch 0, empty strings, and empty collections, which are different cases.",
    },
  ],
};
