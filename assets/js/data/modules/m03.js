import { py, out, note, tip, warn, pitfall, definition, table } from "../../lib/format.js";

export default {
  id: "m03",
  number: 3,
  track: "Object model",
  kicker: "Object-Oriented Python",
  title: "Classes, Attributes, and Invariants",
  summary:
    "The move from dictionaries and functions to classes is not about syntax. It is about keeping related data and behaviour together, and about protecting the rules that make the data valid. This module builds that instinct with a bank account you will refactor four times.",
  minutes: 70,
  outcomes: [
    "Decide when a class is clearer than a dictionary plus functions.",
    "Write constructors that establish and preserve invariants.",
    "Explain what self is, and why methods receive it explicitly.",
    "Use properties to expose validated state without leaking it.",
    "Choose between instance attributes, class attributes, class methods, and static methods.",
  ],
  sections: [
    {
      id: "why-classes",
      title: "3.1 Why objects, really",
      html: `
<p>Module 2 ended with a warning: a dictionary with a fixed set of keys that always travels with the same functions is an unnamed record. Consider a bank account represented as data plus helpers.</p>

${py(
  String.raw`
account = {"owner": "Ada", "balance": 120}

def deposit(account, amount):
    account["balance"] += amount

def withdraw(account, amount):
    if amount > account["balance"]:
        raise ValueError("insufficient funds")
    account["balance"] -= amount

deposit(account, 30)
withdraw(account, 50)
print(account)
`,
  "procedural_account.py"
)}

${out(`
{'owner': 'Ada', 'balance': 100}
`)}

<p>Nothing here is wrong. But the relationship between the data and the rules is maintained by convention. Any code anywhere can write <code>account["balance"] = -500</code>, and no one notices until a report is wrong. The functions can be called with any dictionary, including one that is not an account.</p>

${definition(
  "Invariant",
  "A rule about an object that must remain true for the object to be meaningful. For a bank account: the balance is never negative, every withdrawal is positive, the owner is never blank. A good class makes its invariants hard to break."
)}

<p>A class lets us name the concept, attach the operations that preserve its rules, and keep the representation private. That is the whole argument. Everything else — inheritance, polymorphism, patterns — builds on it.</p>

${py(
  String.raw`
class BankAccount:
    """A bank account that never allows an overdraft."""

    def __init__(self, owner, balance=0):
        if not owner.strip():
            raise ValueError("owner is required")
        if balance < 0:
            raise ValueError("opening balance cannot be negative")
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self.balance += amount
        return self.balance

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("withdrawal must be positive")
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount
        return self.balance


account = BankAccount("Ada", 120)
account.deposit(30)
account.withdraw(50)
print(account.owner, account.balance)
`,
  "account_v1.py"
)}

${out(`
Ada 100
`)}

<p>The class is cohesive: the data and the operations that keep it valid live together. A caller cannot accidentally treat a customer record as an account, because the type says which is which.</p>

${note(
  "Classes are not always the answer",
  "A short script, a pure transformation, or a fixed record with no behaviour is often better as a function or a dataclass. Reach for a class when there is state plus rules, or when several implementations must satisfy one interface."
)}
`,
    },
    {
      id: "anatomy",
      title: "3.2 The anatomy of a class",
      html: `
<p>A class is a namespace of attributes. Some belong to the class itself; others belong to each instance. The distinction is the source of Python's most famous class-level bug.</p>

${py(
  String.raw`
class Course:
    school = "Example University"      # class attribute: shared

    def __init__(self, title, seats):
        self.title = title             # instance attribute: per object
        self.seats = seats

    def describe(self):
        return f"{self.title} ({self.seats} seats)"


a = Course("OOP", 30)
b = Course("Databases", 45)
print(a.describe())
print(Course.school, a.school, b.school)
`,
  "class_attributes.py"
)}

${out(`
OOP (30 seats)
Example University Example University Example University
`)}

<p><code>self</code> is the instance passed to the method automatically. Writing <code>a.describe()</code> is equivalent to <code>Course.describe(a)</code>. That is why every instance method declares <code>self</code> first: it is not magic, it is just a parameter.</p>

${definition(
  "Constructor",
  "<code>__init__</code> is not the constructor in the C++ sense; the object already exists by the time it runs. It is an initialiser: it attaches attributes and establishes invariants. <code>__new__</code>, which allocates the object, is rarely needed."
)}

<h3>The shared mutable class attribute</h3>
${py(
  String.raw`
class Course:
    students = []                      # one list shared by every instance

    def __init__(self, title):
        self.title = title

    def enroll(self, name):
        self.students.append(name)


oop = Course("OOP")
db = Course("Databases")
oop.enroll("Ada")
db.enroll("Grace")
print(oop.students)
print(oop.students is db.students)
`,
  "shared_state.py"
)}

${out(`
['Ada', 'Grace']
True
`)}

<p>Both courses enrolled the same two students. The list lives on the class, so there is exactly one. It is also reachable as <code>oop.students</code> because attribute lookup falls back from instance to class. The fix is to create the list inside <code>__init__</code>.</p>

${py(
  String.raw`
class Course:
    def __init__(self, title):
        self.title = title
        self.students = []             # fresh list per instance

    def enroll(self, name):
        self.students.append(name)
`,
  "fixed_state.py"
)}

${pitfall(
  "Never use mutable defaults, in functions or classes",
  "Lists, dictionaries, and sets created in a class body or as parameter defaults are shared. Create them in <code>__init__</code> (or default to <code>None</code> and build one). This is the same aliasing rule from Module 1 wearing a different hat."
)}

<h3>Methods that are not about one instance</h3>
${table(
  ["Kind", "First parameter", "Use when"],
  [
    ["Instance method", "<code>self</code>", "the operation reads or changes one object"],
    ["<code>@classmethod</code>", "<code>cls</code>", "an alternative constructor or class-wide configuration"],
    ["<code>@staticmethod</code>", "none", "a helper that logically belongs to the class but needs no state"],
  ]
)}

${py(
  String.raw`
class Student:
    def __init__(self, name, email):
        self.name = name
        self.email = email

    @classmethod
    def from_csv(cls, line):
        """Build a Student from a comma-separated line."""
        name, email = line.split(",")
        return cls(name.strip(), email.strip())

    @staticmethod
    def looks_like_email(value):
        return "@" in value and "." in value.split("@")[-1]

    def __repr__(self):
        return f"Student({self.name!r}, {self.email!r})"


student = Student.from_csv("Ada Lovelace, ada@example.edu")
print(student)
print(Student.looks_like_email(student.email))
`,
  "constructors.py"
)}

${out(`
Student('Ada Lovelace', 'ada@example.edu')
True
`)}

<p><code>from_csv</code> is a class method because it needs the class to construct an instance, and because a subclass should get a subclass back. <code>looks_like_email</code> is static because it is a pure helper. <code>__repr__</code> is a preview of Module 5: it gives the object a useful debugging representation.</p>

${tip(
  "Alternative constructors are a pattern",
  "<code>from_csv</code>, <code>from_dict</code>, <code>from_json</code>, and <code>from_row</code> are the idiomatic way to build objects from external formats without bloating <code>__init__</code>. Module 7 formalises the idea as Factory Method."
)}
`,
    },
    {
      id: "encapsulation",
      title: "3.3 Encapsulation without ceremony",
      html: `
<p>Python has no private keyword. It has conventions, and one small piece of name mangling. The convention is a single leading underscore: <em>internal, do not touch unless you have a reason</em>. Two leading underscores trigger name mangling, which is rarely necessary.</p>

${py(
  String.raw`
class Temperature:
    def __init__(self, celsius):
        self._celsius = celsius

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        if value < -273.15:
            raise ValueError("below absolute zero")
        self._celsius = value

    @property
    def fahrenheit(self):
        return self._celsius * 9 / 5 + 32


reading = Temperature(21.5)
print(reading.fahrenheit)
reading.celsius = 30
print(reading.celsius)
`,
  "temperature.py"
)}

${out(`
70.7
30
`)}

<p><code>fahrenheit</code> is a computed property with no setter, so it is read-only. That is deliberate: converting Celsius is the single source of truth, and Fahrenheit is derived. A property lets the public interface stay stable while the representation changes later.</p>

${warn(
  "Do not add getters and setters for everything",
  "A property that simply returns and assigns an attribute adds noise. Use one when there is validation, computation, lazy loading, or a representation you might change. Otherwise, expose a plain attribute and keep the class small."
)}

<h3>Name mangling</h3>
${py(
  String.raw`
class Vault:
    def __init__(self):
        self.__combination = "1234"    # becomes _Vault__combination

    def check(self, guess):
        return guess == self.__combination


vault = Vault()
print(vault.check("1234"))
print(vault.__dict__)
`,
  "mangling.py"
)}

${out(`
True
{'_Vault__combination': '1234'}
`)}

<p>Mangling prevents accidental collisions in subclasses; it does not make data secret. Anyone can still read the attribute. Use it when you want to signal "this name is reserved" and avoid a subclass shadowing it, not as a security measure.</p>

<h3>Value objects: validate once, trust afterwards</h3>
<p>A value object is an immutable object defined by its value, not its identity. Money, dates, email addresses, and SKUs are classic examples. Validating in the constructor means every method can assume the invariant holds.</p>

${py(
  String.raw`
class EmailAddress:
    def __init__(self, value):
        value = value.strip()
        if "@" not in value:
            raise ValueError(f"invalid email: {value!r}")
        local, domain = value.split("@", 1)
        if not local or "." not in domain:
            raise ValueError(f"invalid email: {value!r}")
        self._value = value.lower()

    @property
    def value(self):
        return self._value

    def domain(self):
        return self._value.split("@", 1)[1]

    def __str__(self):
        return self._value


address = EmailAddress("  Ada@Example.EDU ")
print(address)
print(address.domain())
`,
  "email_address.py"
)}

${out(`
ada@example.edu
example.edu
`)}

<p>Now <code>domain()</code> can split without checking, and every collaborator that receives an <code>EmailAddress</code> can rely on it being valid. This is a small idea with large consequences: it removes defensive checks from the rest of the system. In Module 5 we will make the object immutable and give it equality and hashing.</p>
`,
    },
    {
      id: "lifecycle",
      title: "3.4 Identity, equality, and the shape of an object",
      html: `
<p>Every object has an identity, a type, and a value. Two objects can be equal without being identical. For plain objects, Python's defaults are identity-based, which is often not what you want.</p>

${py(
  String.raw`
class Money:
    def __init__(self, amount, currency):
        self.amount = amount
        self.currency = currency


a = Money(10, "USD")
b = Money(10, "USD")
print(a == b)
print(a is b)
print(a)
`,
  "identity.py"
)}

${out(`
False
False
<__main__.Money object at 0x102f3a990>
`)}

<p>The default <code>__eq__</code> compares identity, so two ten-dollar bills are unequal, and the default <code>__repr__</code> is unhelpful. Module 5 fixes both with dunder methods. For now, notice that a class defines behaviour all the way down to what equality means.</p>

${table(
  ["Concept", "Question answered", "Python tool"],
  [
    ["Identity", "Is this the same object?", "<code>is</code>, <code>id()</code>"],
    ["Equality", "Do these represent the same value?", "<code>==</code>, <code>__eq__</code>"],
    ["Representation", "How does this print while debugging?", "<code>repr()</code>, <code>__repr__</code>"],
    ["Truthiness", "Should this count as true?", "<code>bool()</code>, <code>__bool__</code>"],
  ]
)}

<h3>Objects own their state, not their collaborators</h3>
<p>An object should not reach through another object to change its internals. Ask for behaviour instead of extracting data and acting on it — the Law of Demeter, which Module 6 covers properly.</p>

${py(
  String.raw`
# Fragile: the caller knows how a wallet stores cash
wallet = {"notes": [10, 20], "coins": [1, 1]}
wallet["notes"].append(5)


# Better: the wallet owns the rule and the representation
class Wallet:
    def __init__(self):
        self._notes = []
        self._coins = []

    def add_note(self, value):
        if value not in (5, 10, 20, 50):
            raise ValueError("unsupported note")
        self._notes.append(value)

    def total(self):
        return sum(self._notes) + sum(self._coins)
`,
  "wallet.py"
)}

<p>The second version is longer but safer: the rule about valid notes lives with the data, and the representation can change without touching callers. That trade — more code now, fewer broken assumptions later — is the everyday economics of design.</p>
`,
    },
  ],
  walkthrough: {
    title: "A bank account, four times",
    intro:
      "Each pass fixes a weakness exposed by the previous one. This is how classes are actually designed: start concrete, find the invariant that can be broken, then close the hole.",
    steps: [
      {
        title: "Pass 1: data and methods together",
        code: String.raw`
class BankAccount:
    def __init__(self, owner, balance):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount

    def withdraw(self, amount):
        self.balance -= amount


account = BankAccount("Ada", 100)
account.withdraw(500)
print(account.balance)
`,
        note:
          "The class is cohesive, but it permits an overdraft and a negative deposit. It has no invariant — it is a dictionary with methods.",
      },
      {
        title: "Pass 2: validate at the boundary",
        code: String.raw`
class BankAccount:
    def __init__(self, owner, balance=0):
        if not owner.strip():
            raise ValueError("owner is required")
        if balance < 0:
            raise ValueError("opening balance cannot be negative")
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self.balance += amount
        return self.balance

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("withdrawal must be positive")
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount
        return self.balance
`,
        note:
          "Now every path that changes the balance checks first. Return values make the new balance observable without the caller reading the attribute.",
      },
      {
        title: "Pass 3: protect the representation",
        code: String.raw`
class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self._balance = 0
        self.deposit(balance)          # reuse the validation

    @property
    def balance(self):
        return self._balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self._balance += amount
        return self._balance
`,
        note:
          "The attribute is now internal and exposed through a read-only property. External code cannot assign <code>account.balance = 999999</code>. Calls inside the class still go through deposit, so opening balance is validated by the same rule as every other deposit.",
      },
      {
        title: "Pass 4: operations on the concept",
        code: String.raw`
def transfer(source, target, amount):
    source.withdraw(amount)
    target.deposit(amount)


ada = BankAccount("Ada", 100)
grace = BankAccount("Grace", 40)
transfer(ada, grace, 25)
print(ada.balance, grace.balance)
`,
        note:
          "A first draft of transfer might debit one account and then fail on the other, leaving money in limbo. Here the operations are simple enough that failure is unlikely after validation, but in a real system transfer belongs to a service that can roll back. Naming the operation is still worthwhile: it is domain language.",
      },
      {
        title: "Pass 5: make it readable",
        code: String.raw`
class BankAccount:
    # ... constructor and methods from pass 3 ...

    def __repr__(self):
        return f"BankAccount(owner={self.owner!r}, balance={self._balance})"
`,
        note:
          "<code>repr</code> should look like the code that would recreate the object. It is for developers, not end users. With this one method, every debugging session and every failing test becomes easier to read. Module 5 turns this into a full data model.",
      },
    ],
  },
  exercises: [
    {
      title: "A Fraction value object",
      prompt: `<p>Implement <code>Fraction(numerator, denominator)</code>. It must reject a zero denominator, store the fraction in lowest terms (use <code>math.gcd</code>), keep the sign on the numerator, and provide <code>add</code>, <code>float_value</code>, and a readable <code>__str__</code>. Do not use the standard library <code>fractions</code> module.</p>`,
      hint: "Normalise in __init__: divide both parts by gcd, and if the denominator is negative, move the sign to the numerator.",
      solution: `${py(
        String.raw`
from math import gcd


class Fraction:
    def __init__(self, numerator, denominator=1):
        if denominator == 0:
            raise ValueError("denominator cannot be zero")
        if denominator < 0:
            numerator, denominator = -numerator, -denominator
        divisor = gcd(abs(numerator), denominator)
        self.numerator = numerator // divisor
        self.denominator = denominator // divisor

    def add(self, other):
        numerator = self.numerator * other.denominator + other.numerator * self.denominator
        denominator = self.denominator * other.denominator
        return Fraction(numerator, denominator)

    def float_value(self):
        return self.numerator / self.denominator

    def __str__(self):
        return f"{self.numerator}/{self.denominator}"


print(Fraction(2, 4))
print(Fraction(1, 3).add(Fraction(1, 6)))
print(Fraction(3, -6))
`,
        "fraction.py"
      )}
      ${out(`
1/2
1/2
-1/2
`)}
      <p>Normalising in the constructor is the value-object move: every Fraction is in lowest terms, so equality and printing never need to normalise again. In Module 5, <code>add</code> becomes <code>__add__</code> and <code>float_value</code> becomes <code>__float__</code>.</p>`,
    },
    {
      title: "A playlist with a private list",
      prompt: `<p>Write <code>Playlist</code> with a name, an internal list of <code>(title, seconds)</code> tuples, and methods <code>add</code>, <code>remove</code>, <code>total_seconds</code>, and a read-only <code>tracks</code> property. Reject duplicate titles and non-positive durations. Expose the total as a formatted <code>duration</code> property such as <code>4m 05s</code>.</p>`,
      hint: "Keep the list private. The tracks property should return a copy or a tuple so callers cannot bypass validation.",
      solution: `${py(
        String.raw`
class Playlist:
    def __init__(self, name):
        if not name.strip():
            raise ValueError("playlist name is required")
        self.name = name
        self._tracks = []

    @property
    def tracks(self):
        return tuple(self._tracks)

    def add(self, title, seconds):
        if seconds <= 0:
            raise ValueError("duration must be positive")
        if any(existing == title for existing, _ in self._tracks):
            raise ValueError(f"duplicate track: {title}")
        self._tracks.append((title, seconds))

    def remove(self, title):
        for index, (existing, _) in enumerate(self._tracks):
            if existing == title:
                del self._tracks[index]
                return
        raise KeyError(title)

    @property
    def total_seconds(self):
        return sum(seconds for _, seconds in self._tracks)

    @property
    def duration(self):
        minutes, seconds = divmod(self.total_seconds, 60)
        return f"{minutes}m {seconds:02d}s"


mix = Playlist("Focus")
mix.add("Opening", 75)
mix.add("Long walk", 170)
print(mix.tracks)
print(mix.duration)
`,
        "playlist.py"
      )}
      ${out(`
(('Opening', 75), ('Long walk', 170))
4m 05s
`)}
      <p><code>tracks</code> returns a tuple, so a caller cannot append a track without validation. That is encapsulation in practice: not secrecy, but control over the ways state can change.</p>`,
    },
    {
      title: "Refactor a record into a class",
      prompt: `<p>Take this dictionary-based record and its helper functions, then rewrite them as a <code>Ticket</code> class. Preserve every rule: a ticket starts open, can be assigned once, can be closed only when assigned, and cannot be reopened after closing. Add a <code>summary()</code> method.</p>
      <pre><code>ticket = {"id": 14, "title": "Printer offline", "assignee": None, "status": "open"}

def assign(ticket, person):
    ticket["assignee"] = person

def close(ticket):
    ticket["status"] = "closed"</code></pre>`,
      hint: "The status is derived state. If you store it, you must update it on every transition; consider using the presence of an assignee and a closed flag consistently.",
      solution: `${py(
        String.raw`
class Ticket:
    def __init__(self, ticket_id, title):
        if not title.strip():
            raise ValueError("title is required")
        self.ticket_id = ticket_id
        self.title = title
        self._assignee = None
        self._closed = False

    @property
    def assignee(self):
        return self._assignee

    @property
    def status(self):
        if self._closed:
            return "closed"
        if self._assignee is None:
            return "open"
        return "in progress"

    def assign(self, person):
        if self._closed:
            raise ValueError("cannot reassign a closed ticket")
        if self._assignee is not None:
            raise ValueError("ticket is already assigned")
        if not person.strip():
            raise ValueError("assignee is required")
        self._assignee = person

    def close(self):
        if self._assignee is None:
            raise ValueError("assign before closing")
        self._closed = True

    def summary(self):
        return f"#{self.ticket_id} [{self.status}] {self.title}"


ticket = Ticket(14, "Printer offline")
ticket.assign("Ada")
print(ticket.summary())
ticket.close()
print(ticket.summary())
`,
        "ticket.py"
      )}
      ${out(`
#14 [in progress] Printer offline
#14 [closed] Printer offline
`)}
      <p>Status is now a computed property instead of a stored string, so it cannot disagree with the assignee and closed flags. That is the deepest reason to keep state private: fewer representations means fewer ways to be inconsistent. In Module 9, this ticket becomes a State pattern.</p>`,
    },
  ],
  quiz: [
    {
      q: "What is <code>self</code> in an instance method?",
      options: [
        "A reserved keyword that Python creates automatically.",
        "The instance, passed implicitly when the method is called on an object.",
        "The class itself.",
        "A reference to the module.",
      ],
      answer: 1,
      why: "self is an ordinary parameter bound to the receiver. a.describe() is Course.describe(a); the name self is a convention, though a strong one.",
    },
    {
      q: "A class defines <code>students = []</code> in its body. What happens when two instances append through that name?",
      options: [
        "Each instance gets its own list.",
        "The second append raises an error.",
        "Both instances share one list, so both see all appends.",
        "Python copies the list on first access.",
      ],
      answer: 2,
      why: "The list is a class attribute created once. Attribute lookup finds it on the class, so every instance appends to the same object.",
    },
    {
      q: "What is the main reason to expose a read-only <code>@property</code> instead of a public attribute?",
      options: [
        "Properties execute faster than attributes.",
        "It prevents external code from assigning an invalid value directly.",
        "Properties are required for all class attributes in Python.",
        "It makes the attribute invisible to the garbage collector.",
      ],
      answer: 1,
      why: "A property with no setter and internal validation protects an invariant while keeping attribute-style access. It is not about speed or visibility.",
    },
    {
      q: "Which method is the best fit for <code>Student.from_csv(line)</code>?",
      options: [
        "An instance method, because it creates a student.",
        "A <code>@classmethod</code>, because it needs the class to construct and should respect subclasses.",
        "A <code>@staticmethod</code>, because it parses text.",
        "A module-level function only; classes cannot construct themselves.",
      ],
      answer: 1,
      why: "Alternative constructors use cls and return cls(...), so a subclass calling from_csv gets the subclass. A static method would hard-code the class.",
    },
    {
      q: "Which statement about invariants is correct?",
      options: [
        "They are assertions that should run in production on every call.",
        "They are rules the class maintains so its methods can trust the state.",
        "They are comments describing the class.",
        "They are only relevant to inheritance.",
      ],
      answer: 1,
      why: "An invariant is a guaranteed property of every valid instance. Constructors and mutators enforce it; the rest of the code can rely on it.",
    },
  ],
};
