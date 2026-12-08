import { py, out, note, tip, warn, pitfall, definition, table } from "../../lib/format.js";

export default {
  id: "m05",
  number: 5,
  track: "Object model",
  kicker: "Object-Oriented Python",
  title: "The Data Model: Dunder Methods and Protocols",
  summary:
    "Python's syntax is a thin layer over a set of special methods. Once you know the protocol behind len(), ==, +, for, and with, you can make your own types feel native. This module builds a Money value type, an iterable deck, and a context manager.",
  minutes: 75,
  outcomes: [
    "Explain how Python translates operators, iteration, and context management into dunder calls.",
    "Implement repr, str, eq, hash, and ordering consistently.",
    "Make a class work with len, indexing, iteration, and the in operator.",
    "Accept and return NotImplemented correctly in binary operations.",
    "Write both class-based and generator-based context managers.",
  ],
  sections: [
    {
      id: "protocols",
      title: "5.1 Syntax is a protocol",
      html: `
<p>When you write <code>len(items)</code>, Python does not count anything itself. It looks for <code>type(items).__len__</code> and calls it. The same is true of <code>==</code>, <code>+</code>, <code>for</code>, <code>with</code>, <code>in</code>, and <code>bool()</code>. These are <em>protocols</em>: agreements between your type and the interpreter.</p>

${definition(
  "Dunder method",
  "A method with two leading and trailing underscores, such as <code>__eq__</code> or <code>__iter__</code>. Most are not called directly; the interpreter calls them in response to syntax or built-in functions."
)}

${table(
  ["You write", "Python calls", "Protocol"],
  [
    ["<code>len(x)</code>", "<code>x.__len__()</code>", "sized"],
    ["<code>x == y</code>", "<code>x.__eq__(y)</code>", "equality"],
    ["<code>x + y</code>", "<code>x.__add__(y)</code>", "arithmetic"],
    ["<code>for item in x</code>", "<code>iter(x)</code> / <code>__iter__</code> / <code>__next__</code>", "iteration"],
    ["<code>x[key]</code>", "<code>x.__getitem__(key)</code>", "container"],
    ["<code>with x as y</code>", "<code>x.__enter__()</code>, <code>x.__exit__()</code>", "context manager"],
    ["<code>print(x)</code>", "<code>x.__str__()</code>", "display"],
    ["<code>if x:</code>", "<code>x.__bool__()</code>", "truthiness"],
  ],
  { caption: "A small map of the data model" }
)}

<p>Implementing these methods is how user-defined types become indistinguishable from built-ins. A <code>Deck</code> that implements <code>__len__</code> and <code>__getitem__</code> works with <code>len()</code>, indexing, slicing, and <code>for</code> without any extra work.</p>

${note(
  "The design principle behind it",
  "Objects should expose behaviour through a consistent, small vocabulary. The data model is Python's version of an interface standard: learn the protocol once, and every well-behaved type composes with the language."
)}
`,
    },
    {
      id: "display-equality",
      title: "5.2 Representation, equality, and hashing",
      html: `
<p>Two methods control how an object appears: <code>__repr__</code> for developers and <code>__str__</code> for users. If you implement only one, implement <code>__repr__</code>; <code>str</code> falls back to it.</p>

${py(
  String.raw`
class Money:
    def __init__(self, amount, currency="USD"):
        self.amount = round(amount, 2)
        self.currency = currency

    def __repr__(self):
        return f"Money({self.amount!r}, {self.currency!r})"

    def __str__(self):
        return f"{self.currency} {self.amount:,.2f}"


price = Money(12.5)
print(repr(price))
print(price)
print(str(price))
`,
  "representation.py"
)}

${out(`
Money(12.5, 'USD')
USD 12.50
USD 12.50
`)}

<p><code>!r</code> in an f-string uses <code>repr</code> for the interpolated value. Use it for strings and amounts inside <code>__repr__</code> so the output is unambiguous: <code>Money('12.5')</code> is visibly wrong, while <code>Money(12.5)</code> is correct.</p>

<h3>Equality is yours to define</h3>
${py(
  String.raw`
class Money:
    # ... representation from above ...

    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return (self.amount, self.currency) == (other.amount, other.currency)


a = Money(10, "USD")
b = Money(10, "USD")
c = Money(10, "EUR")
print(a == b, a == c, a != c)
print(a == 10)
`,
  "equality.py"
)}

${out(`
True False True
False
`)}

<p>Returning <code>NotImplemented</code> is not the same as returning <code>False</code>. It tells Python "I do not know how to compare with this type; try the other operand, then fall back to identity". Returning <code>False</code> would prematurely rule out a legitimate comparison that the other object knows how to handle.</p>

${warn(
  "Equality and hashing travel together",
  "If you define <code>__eq__</code> and want instances in sets or as dictionary keys, define <code>__hash__</code> too, using the same fields. Two equal objects must have equal hashes. Mutable objects should generally not be hashable."
)}

${py(
  String.raw`
class Money:
    # ... previous methods ...

    def __hash__(self):
        return hash((self.amount, self.currency))


a = Money(10, "USD")
b = Money(10, "USD")
print({a, b})
catalog = {a: "ten dollar note"}
print(catalog[b])
`,
  "hashing.py"
)}

${out(`
{Money(10, 'USD')}
ten dollar note
`)}

<h3>Ordering without writing six methods</h3>
${py(
  String.raw`
from functools import total_ordering


@total_ordering
class Version:
    def __init__(self, major, minor):
        self.major = major
        self.minor = minor

    def _key(self):
        return (self.major, self.minor)

    def __eq__(self, other):
        if not isinstance(other, Version):
            return NotImplemented
        return self._key() == other._key()

    def __lt__(self, other):
        if not isinstance(other, Version):
            return NotImplemented
        return self._key() < other._key()

    def __repr__(self):
        return f"Version({self.major}, {self.minor})"


print(sorted([Version(2, 1), Version(1, 9), Version(2, 0)]))
print(Version(2, 1) >= Version(2, 0))
`,
  "ordering.py"
)}

${out(`
[Version(1, 9), Version(2, 0), Version(2, 1)]
True
`)}

<p><code>@total_ordering</code> fills in <code>&gt;</code>, <code>&lt;=</code>, and <code>&gt;=</code> from <code>__eq__</code> and <code>__lt__</code>. Note that a class defining <code>__eq__</code> loses its inherited hash unless it also defines <code>__hash__</code>; Version is therefore unhashable, which is correct for a mutable object.</p>
`,
    },
    {
      id: "containers",
      title: "5.3 Containers, iteration, and in",
      html: `
<p>A class becomes a collection by implementing a few methods. <code>__len__</code> provides size and truthiness; <code>__getitem__</code> provides indexing and slicing; <code>__iter__</code> provides iteration; <code>__contains__</code> provides <code>in</code>. If <code>__iter__</code> is absent, Python falls back to calling <code>__getitem__</code> with increasing integers.</p>

${py(
  String.raw`
class Deck:
    SUITS = ("hearts", "diamonds", "clubs", "spades")
    RANKS = tuple(range(2, 11)) + ("J", "Q", "K", "A")

    def __init__(self):
        self._cards = [(rank, suit) for suit in self.SUITS for rank in self.RANKS]

    def __len__(self):
        return len(self._cards)

    def __getitem__(self, index):
        return self._cards[index]

    def __iter__(self):
        return iter(self._cards)

    def __contains__(self, card):
        return card in self._cards


deck = Deck()
print(len(deck), deck[0], deck[-1])
print(("A", "spades") in deck)
print(sum(1 for card in deck if card[0] == "A"))
print(list(deck)[:3])
`,
  "deck.py"
)}

${out(`
52 (2, 'hearts') ('A', 'spades')
True
4
[(2, 'hearts'), (3, 'hearts'), (4, 'hearts')]
`)}

<p>Slicing works because <code>deck[1:4]</code> is passed to <code>__getitem__</code> as a slice object, and the underlying list already knows how to handle it. Delegation does most of the work; the class adds naming and a single point of control.</p>

${tip(
  "Return copies or immutable views",
  "A container's <code>__getitem__</code> exposes internal objects. If the contents are mutable and callers must not change them, return copies, tuples, or read-only wrappers. Encapsulation applies to collections too."
)}

<h3>Truthiness follows length</h3>
${py(
  String.raw`
class Empty:
    def __len__(self):
        return 0


print(bool(Empty()))
if not Empty():
    print("an empty container is falsy")
`,
  "truthiness.py"
)}

${out(`
False
an empty container is falsy
`)}

<h3>Writing an iterator directly</h3>
<p>A generator is usually the shortest route, but the protocol is worth seeing once. An iterator implements <code>__next__</code> and raises <code>StopIteration</code> when finished; <code>__iter__</code> returns the iterator itself.</p>

${py(
  String.raw`
class Countdown:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.current <= 0:
            raise StopIteration
        value = self.current
        self.current -= 1
        return value


print(list(Countdown(3)))
print(sum(Countdown(4)))
`,
  "countdown.py"
)}

${out(`
[3, 2, 1]
10
`)}

${pitfall(
  "An exhausted iterator stays exhausted",
  "Once StopIteration is raised, the iterator is done. If you need to traverse the data again, create a new iterator. This is why a generator cannot be reused after it is consumed."
)}
`,
    },
    {
      id: "operators-context",
      title: "5.4 Operators, calls, and context managers",
      html: `
<p>Arithmetic methods let your types participate in expressions. Each binary operator has a reflected counterpart for the case where your object is on the right: <code>__add__</code> and <code>__radd__</code>. Returning <code>NotImplemented</code> lets Python try the reflected method.</p>

${py(
  String.raw`
class Money:
    # ... representation, equality, hashing ...

    def __add__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        if self.currency != other.currency:
            raise ValueError("cannot add different currencies")
        return Money(self.amount + other.amount, self.currency)

    def __format__(self, spec):
        return format(self.amount, spec)


total = Money(12.5) + Money(3.75)
print(repr(total))
print(f"{total:,.2f}")

try:
    print(total + 5)
except TypeError as error:
    print("TypeError:", error)
`,
  "money_math.py"
)}

${out(`
Money(16.25, 'USD')
16.25
TypeError: unsupported operand type(s) for +: 'Money' and 'int'
`)}

<p>When both operands return <code>NotImplemented</code>, Python raises the TypeError for you, with a message that names both types. That is a better error than a silent wrong answer, and it is why you should not raise TypeError inside <code>__add__</code> for an unsupported type.</p>

${definition(
  "Reflected method",
  "<code>__radd__</code> handles <code>other + self</code> when the left operand does not know how to add your type. Implement it when your type should work on either side of the operator, for example <code>2 * vector</code>."
)}

<h3>Callable objects</h3>
${py(
  String.raw`
class Multiplier:
    def __init__(self, factor):
        self.factor = factor

    def __call__(self, value):
        return value * self.factor


double = Multiplier(2)
print(double(21))
print(callable(double))
print(list(map(double, [1, 2, 3])))
`,
  "callable.py"
)}

${out(`
42
True
[2, 4, 6]
`)}

<p>An object with <code>__call__</code> is a function-like value that can also hold configuration and state. This is the basis of the Command pattern in Module 9, and a lightweight alternative to closures when the configuration deserves a name.</p>

<h3>Context managers</h3>
<p><code>with</code> guarantees cleanup. Implement <code>__enter__</code> and <code>__exit__</code>, or wrap a generator with <code>contextlib.contextmanager</code>. The generator version is shorter and is what you will use most of the time.</p>

${py(
  String.raw`
import time
from contextlib import contextmanager


@contextmanager
def timed(label):
    start = time.perf_counter()
    try:
        yield
    finally:
        elapsed = time.perf_counter() - start
        print(f"{label}: {elapsed:.4f}s")


with timed("sum"):
    total = sum(range(1_000_000))

print("total computed:", total)
`,
  "timed.py"
)}

${note(
  "Timing output varies",
  "The elapsed time depends on the machine and load; expect something like <code>sum: 0.0192s</code>. The structure of the output, not the number, is the point."
)}

<p>Inside a generator-based context manager, code before <code>yield</code> is setup, the yielded value is what the <code>as</code> target receives, and code after <code>yield</code> is cleanup. The <code>finally</code> block guarantees cleanup even when the body raises.</p>

${py(
  String.raw`
class Rollback:
    """Restore a list to its original contents if the block fails."""

    def __init__(self, target):
        self.target = target

    def __enter__(self):
        self.snapshot = list(self.target)
        return self.target

    def __exit__(self, exc_type, exc, traceback):
        if exc_type is not None:
            self.target[:] = self.snapshot
        return False        # do not suppress the exception


readings = [12, 30]
try:
    with Rollback(readings) as data:
        data.append(45)
        raise RuntimeError("sensor went offline")
except RuntimeError as error:
    print("caught:", error)

print(readings)
`,
  "rollback.py"
)}

${out(`
caught: sensor went offline
[12, 30]
`)}

<p>Returning <code>False</code> from <code>__exit__</code> propagates the exception. Returning <code>True</code> would swallow it, which is almost always a bad idea outside very specific cases. The rollback pattern is a preview of the Memento pattern and of unit-of-work transactions in Module 10.</p>
`,
    },
  ],
  walkthrough: {
    title: "Design Money as a value type",
    intro:
      "A single type built through five decisions, each one fixing a defect in the previous version. By the end you have a hashable, formattable value object that behaves like a built-in.",
    steps: [
      {
        title: "Start with representation",
        code: String.raw`
class Money:
    def __init__(self, amount, currency="USD"):
        self.amount = round(amount, 2)
        self.currency = currency

    def __repr__(self):
        return f"Money({self.amount!r}, {self.currency!r})"


print(Money(12.5))
print(repr(Money(12.5)))
`,
        note:
          "Rounding in the constructor enforces a representation invariant: every Money has at most two decimal places. The repr shows both fields, so debugging output is unambiguous.",
      },
      {
        title: "Add human formatting",
        code: String.raw`
def __str__(self):
    return f"{self.currency} {self.amount:,.2f}"
`,
        note:
          "<code>str</code> is for end users: currency code, grouped thousands, two decimals. Keeping it separate from <code>repr</code> means logs and error messages can use one while reports use the other.",
      },
      {
        title: "Define equality",
        code: String.raw`
def __eq__(self, other):
    if not isinstance(other, Money):
        return NotImplemented
    return (self.amount, self.currency) == (other.amount, other.currency)
`,
        note:
          "Value equality compares the fields, not identity. Currency is part of the value: ten dollars is not ten euros. Returning NotImplemented lets unrelated types decide for themselves.",
      },
      {
        title: "Make it hashable",
        code: String.raw`
def __hash__(self):
    return hash((self.amount, self.currency))
`,
        note:
          "Money is effectively immutable: the constructor is the only writer, and fields are not reassigned. Hashing is therefore safe, and the type can be used in sets and as a dictionary key — useful for price catalogues.",
      },
      {
        title: "Add arithmetic with a guard",
        code: String.raw`
def __add__(self, other):
    if not isinstance(other, Money):
        return NotImplemented
    if self.currency != other.currency:
        raise ValueError("cannot add different currencies")
    return Money(self.amount + other.amount, self.currency)

def __format__(self, spec):
    return format(self.amount, spec)
`,
        note:
          "The currency mismatch is a genuine domain error, so it raises. The unsupported type is not: returning NotImplemented lets Python produce its standard TypeError. <code>__format__</code> means f-strings format the amount without extra syntax.",
      },
    ],
  },
  exercises: [
    {
      title: "A Vector type",
      prompt: `<p>Implement an immutable-ish <code>Vector(x, y)</code> supporting addition, subtraction, scalar multiplication from either side (<code>v * 2</code> and <code>2 * v</code>), equality, <code>abs(v)</code> for magnitude, and a readable <code>repr</code>. Reject addition with a non-vector by returning <code>NotImplemented</code>.</p>`,
      hint: "Define __add__, __sub__, __mul__, __rmul__, __eq__, __abs__, and __repr__. Store x and y as public attributes and avoid mutating them in operations.",
      solution: `${py(
        String.raw`
class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Vector({self.x!r}, {self.y!r})"

    def __eq__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __add__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return Vector(self.x + other.x, self.y + other.y)

    def __sub__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return Vector(self.x - other.x, self.y - other.y)

    def __mul__(self, factor):
        if not isinstance(factor, (int, float)):
            return NotImplemented
        return Vector(self.x * factor, self.y * factor)

    def __rmul__(self, factor):
        return self * factor

    def __abs__(self):
        return (self.x ** 2 + self.y ** 2) ** 0.5


print(Vector(1, 2) + Vector(3, 4))
print(2 * Vector(3, 4))
print(abs(Vector(3, 4)))
print(Vector(1, 2) == Vector(1, 2))
`,
        "vector.py"
      )}
      ${out(`
Vector(4, 6)
Vector(6, 8)
5.0
True
`)}
      <p><code>__rmul__</code> returns <code>self * factor</code>, which dispatches to <code>__mul__</code>. That small symmetry is what makes <code>2 * v</code> work. Notice there is no <code>__hash__</code>: the class is mutable, so hashing would be a bug waiting to happen.</p>`,
    },
    {
      title: "A polynomial you can call",
      prompt: `<p>Implement <code>Polynomial</code> holding coefficients from lowest power upward, e.g. <code>Polynomial(2, 0, 3)</code> means 3x² + 2. Support <code>p(2)</code> evaluation via <code>__call__</code>, addition, equality, and a readable <code>repr</code>. Handle different lengths correctly.</p>`,
      hint: "For addition, pad the shorter coefficient list with zeros. For __call__, use sum(coefficient * x ** power).",
      solution: `${py(
        String.raw`
class Polynomial:
    def __init__(self, *coefficients):
        self.coefficients = tuple(coefficients) or (0,)

    def __repr__(self):
        return f"Polynomial{self.coefficients!r}"

    def __eq__(self, other):
        if not isinstance(other, Polynomial):
            return NotImplemented
        return self.coefficients == other.coefficients

    def __call__(self, x):
        return sum(coefficient * x ** power for power, coefficient in enumerate(self.coefficients))

    def __add__(self, other):
        if not isinstance(other, Polynomial):
            return NotImplemented
        length = max(len(self.coefficients), len(other.coefficients))
        left = self.coefficients + (0,) * (length - len(self.coefficients))
        right = other.coefficients + (0,) * (length - len(other.coefficients))
        return Polynomial(*(a + b for a, b in zip(left, right)))


p = Polynomial(2, 0, 3)
q = Polynomial(1, -2)
print(p(2))
print(p + q)
print((p + q)(1))
`,
        "polynomial.py"
      )}
      ${out(`
14
Polynomial(3, -2, 3)
4
`)}
      <p><code>p(2)</code> is 3·4 + 0·2 + 2 = 14. The padded addition is the kind of edge case that a value-type test suite should cover; different lengths are the norm, not the exception.</p>`,
    },
    {
      title: "A rollback context manager",
      prompt: `<p>Write a <code>transaction(target)</code> context manager using <code>contextlib</code> that snapshots a list, yields it, and restores the snapshot if the body raises. Test both the success and failure paths. Then explain why returning a value from the generator does not affect the <code>as</code> binding.</p>`,
      hint: "Use a generator-based context manager with try/except: capture list(target) before yield, restore in except, and re-raise.",
      solution: `${py(
        String.raw`
from contextlib import contextmanager


@contextmanager
def transaction(target):
    snapshot = list(target)
    try:
        yield target
    except Exception:
        target[:] = snapshot
        raise


readings = [12, 30]

with transaction(readings) as data:
    data.append(45)
print(readings)

try:
    with transaction(readings) as data:
        data.append(99)
        raise RuntimeError("sensor failure")
except RuntimeError:
    pass
print(readings)
`,
        "transaction.py"
      )}
      ${out(`
[12, 30, 45]
[12, 30, 45]
`)}
      <p>The successful block keeps its append; the failed block is rolled back to the state at entry. <code>raise</code> without an argument re-raises the original exception after cleanup, so the caller still sees the failure. This is the smallest honest transaction you can build without a database.</p>`,
    },
  ],
  quiz: [
    {
      q: "Which dunder method makes <code>for item in obj</code> work?",
      options: ["<code>__getitem__</code> only", "<code>__iter__</code> (or <code>__getitem__</code> as a fallback)", "<code>__len__</code>", "<code>__contains__</code>"],
      answer: 1,
      why: "Iteration uses __iter__/__next__. If __iter__ is missing, Python falls back to __getitem__ with increasing indices, but implementing __iter__ is the clear contract.",
    },
    {
      q: "What should <code>__eq__</code> return when the other operand is an unrelated type?",
      options: ["<code>False</code>", "<code>None</code>", "<code>NotImplemented</code>", "It should raise TypeError."],
      answer: 2,
      why: "NotImplemented lets Python try the reflected comparison, then fall back. Returning False would prevent a valid comparison the other type might support.",
    },
    {
      q: "If a class defines <code>__eq__</code> but not <code>__hash__</code>, what happens?",
      options: [
        "Python generates a hash from the attributes.",
        "Instances become unhashable.",
        "All instances share one hash.",
        "Equality stops working in sets.",
      ],
      answer: 1,
      why: "Defining __eq__ sets __hash__ to None, because a mutable equality would make hash-based collections unsound. Define both, using the same fields, when instances should be hashable.",
    },
    {
      q: "What does <code>__len__</code> also control?",
      options: ["Iteration order", "Truthiness when <code>__bool__</code> is absent", "String formatting", "Attribute access"],
      answer: 1,
      why: "bool(obj) falls back to len(obj) != 0, which is why empty containers are falsy.",
    },
    {
      q: "In a generator-based context manager, where does the <code>as</code> value come from?",
      options: ["The value returned by the generator function", "The value passed to <code>yield</code>", "The generator object itself", "The <code>__exit__</code> return value"],
      answer: 1,
      why: "Whatever is yielded becomes the as target. Code after the yield runs as cleanup when the with block exits.",
    },
  ],
};
