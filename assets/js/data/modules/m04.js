import { py, out, note, tip, warn, pitfall, definition, table, diagram } from "../../lib/format.js";

export default {
  id: "m04",
  number: 4,
  track: "Object model",
  kicker: "Object-Oriented Python",
  title: "Inheritance, Composition, and Polymorphism",
  summary:
    "Inheritance is the most over-used tool in object-oriented programming. This module shows what it is genuinely good at, how Python resolves method calls, why abstract base classes and protocols exist, and why composition is usually the safer way to reuse behaviour.",
  minutes: 75,
  outcomes: [
    "Build a subclass that extends behaviour without duplicating the parent's work.",
    "Explain polymorphic dispatch and Python's duck typing, with and without ABCs.",
    "Read a method resolution order and use mixins without creating a diamond disaster.",
    "Apply the Liskov Substitution Principle to reject a bad inheritance relationship.",
    "Replace an inheritance hierarchy with composition when the relationship is has-a, not is-a.",
    "Use dataclasses for value-shaped data and understand what they generate.",
  ],
  sections: [
    {
      id: "inheritance",
      title: "4.1 Inheritance and the is-a test",
      html: `
<p>Inheritance expresses a taxonomic relationship: a <code>Book</code> <em>is a</em> <code>Publication</code>. The subclass inherits attributes and methods, may add new ones, and may override existing ones. The test before you write <code>class Child(Parent)</code> is simple and brutal: can you substitute a child wherever the parent is expected, without surprises?</p>

${py(
  String.raw`
class Publication:
    def __init__(self, title, year):
        self.title = title
        self.year = year

    def citation(self):
        return f"{self.title} ({self.year})"


class Book(Publication):
    def __init__(self, title, year, author):
        super().__init__(title, year)     # let the parent initialise its part
        self.author = author

    def citation(self):
        return f"{self.author}. {self.title} ({self.year})"


class Article(Publication):
    def __init__(self, title, year, journal):
        super().__init__(title, year)
        self.journal = journal

    def citation(self):
        return f"{self.title}. {self.journal} ({self.year})"


book = Book("Design Patterns", 1994, "Gamma, Helm, Johnson, Vlissides")
article = Article("On the Criteria To Be Used in Decomposing Systems", 1972, "CACM")

for item in [book, article]:
    print(item.citation())
`,
  "publication.py"
)}

${out(`
Gamma, Helm, Johnson, Vlissides. Design Patterns (1994)
On the Criteria To Be Used in Decomposing Systems. CACM (1972)
`)}

<p><code>super().__init__(...)</code> is not optional ceremony. It runs the parent's initialiser so inherited attributes exist. Forget it and <code>self.title</code> is missing at the first call to <code>citation</code>.</p>

${definition(
  "Override",
  "To replace a parent method in a subclass. <code>Book.citation</code> overrides <code>Publication.citation</code>. An override should honour the parent's contract: same meaning, compatible arguments, compatible return type."
)}

<h3>Extending rather than replacing</h3>
${py(
  String.raw`
class JournalArticle(Publication):
    def __init__(self, title, year, journal):
        super().__init__(title, year)
        self.journal = journal

    def citation(self):
        base = super().citation()          # reuse the parent formatting
        return f"{base}. {self.journal}"


print(JournalArticle("A Note on Types", 2024, "Software Journal").citation())
`,
  "extend.py"
)}

${out(`
A Note on Types (2024). Software Journal
`)}

<p>Calling <code>super().citation()</code> reuses the parent's logic and appends the new detail. When overriding, ask whether the parent's work is still wanted; if it is, call it rather than copying it.</p>

${pitfall(
  "Inheritance for code reuse alone",
  "If the child does not genuinely satisfy the is-a relationship, inheritance will leak the parent's assumptions into the child. 'I wanted the methods' is not a reason to subclass. Use composition, which we return to in 4.4."
)}
`,
    },
    {
      id: "polymorphism",
      title: "4.2 Polymorphism: one message, many behaviours",
      html: `
<p>Polymorphism is the ability to call the same operation on different types and get behaviour appropriate to each. In the previous example, <code>item.citation()</code> was written once and did two different things. That is the point: the caller does not branch on type.</p>

${py(
  String.raw`
def print_citations(publications):
    for publication in publications:
        print(publication.citation())


print_citations([book, article])
`,
  "polymorphic.py"
)}

<p>Python implements this through dynamic dispatch: <code>publication.citation</code> is looked up on the actual object at call time. There are no interfaces to declare. This is often called <em>duck typing</em>: if it has the method, it can be used.</p>

${definition(
  "Duck typing",
  "A style of polymorphism based on behaviour rather than declared type: any object with the required methods can stand in. The name comes from the idea that if it walks like a duck and quacks like a duck, treat it as a duck."
)}

<h3>Abstract base classes: making the contract explicit</h3>
<p>Duck typing is flexible but silent: a typo in a method name is discovered at runtime. An abstract base class documents the required surface and refuses to instantiate incomplete subclasses.</p>

${py(
  String.raw`
from abc import ABC, abstractmethod


class Shape(ABC):
    @abstractmethod
    def area(self):
        """Return the area in square units."""

    @abstractmethod
    def perimeter(self):
        """Return the perimeter in linear units."""

    def describe(self):
        return f"{type(self).__name__}: area={self.area():.1f}"


class Circle(Shape):
    def __init__(self, radius):
        if radius <= 0:
            raise ValueError("radius must be positive")
        self.radius = radius

    def area(self):
        return 3.14159 * self.radius ** 2

    def perimeter(self):
        return 2 * 3.14159 * self.radius


print(Circle(2).describe())
`,
  "shapes_abc.py"
)}

${out(`
Circle: area=12.6
`)}

<p>Trying to instantiate <code>Shape()</code> raises <code>TypeError: Can't instantiate abstract class Shape with abstract methods area, perimeter</code>. That error is the contract doing its job. Subclasses are still free to add methods, but they must provide the abstract ones.</p>

${note(
  "ABC vs Protocol",
  "An ABC requires inheritance. A <code>typing.Protocol</code> describes the same behaviour structurally, so a class can satisfy it without knowing it exists. Protocols are better for boundaries you do not own; ABCs are better when you want shared implementation and a hard guarantee."
)}

<h3>Structural typing with Protocol</h3>
${py(
  String.raw`
from typing import Protocol


class HasArea(Protocol):
    def area(self) -> float:
        ...


class Triangle:
    def __init__(self, base, height):
        self.base = base
        self.height = height

    def area(self):
        return 0.5 * self.base * self.height


def total_area(shapes):
    return sum(shape.area() for shape in shapes)


print(total_area([Circle(1), Triangle(4, 3)]))
`,
  "protocols.py"
)}

${out(`
6.14159
`)}

<p><code>Triangle</code> never imports or inherits <code>HasArea</code>. A type checker can still verify the call because the shape matches. At runtime, only the method matters. This is the most Pythonic form of an interface, and it is ideal for dependency injection in Module 10.</p>

${tip(
  "Program to a role, not a class",
  "Functions should depend on the smallest behaviour they need: a method to compute area, a callable that logs, an object with a send method. Small roles make test doubles trivial."
)}
`,
    },
    {
      id: "mro",
      title: "4.3 The MRO and cooperative multiple inheritance",
      html: `
<p>A class can inherit from more than one parent. Python needs a deterministic order to search for attributes; that order is the method resolution order (MRO), computed with the C3 linearisation algorithm. You can inspect it at runtime.</p>

${py(
  String.raw`
class A:
    def greet(self):
        return "A"


class B(A):
    def greet(self):
        return "B -> " + super().greet()


class C(A):
    def greet(self):
        return "C -> " + super().greet()


class D(B, C):
    pass


print(D().greet())
print([cls.__name__ for cls in D.__mro__])
`,
  "mro.py"
)}

${out(`
B -> C -> A
['D', 'B', 'C', 'A', 'object']
`)}

<p><code>D</code> is searched first, then <code>B</code>, then <code>C</code>, then <code>A</code>. The <code>super()</code> call inside <code>B</code> does not jump to <code>A</code>; it continues along the MRO to <code>C</code>. That is what makes cooperative multiple inheritance work: every class in the chain passes the message along.</p>

${definition(
  "Mixin",
  "A class that contributes a small, orthogonal behaviour and is not meant to be instantiated alone. Mixins are usually placed to the left of the main base class: <code>class Ticket(Auditable, Entity)</code>."
)}

${py(
  String.raw`
class Auditable:
    def mark(self, note):
        self.audit_note = note
        return self


class Entity:
    def __init__(self, identifier):
        self.identifier = identifier


class Ticket(Auditable, Entity):
    def __init__(self, identifier, title):
        super().__init__(identifier)
        self.title = title


ticket = Ticket(14, "Printer offline").mark("created by Ada")
print(ticket.identifier, ticket.title, ticket.audit_note)
`,
  "mixins.py"
)}

${out(`
14 Printer offline created by Ada
`)}

${warn(
  "Keep inheritance shallow",
  "Two levels of concrete inheritance is usually enough. Deep hierarchies are hard to change because every subclass is coupled to the shape of the parents. Prefer a small mixin plus composition to a five-level taxonomy."
)}

${pitfall(
  "Diamond hazards",
  "If two parents share a grandparent and neither calls <code>super()</code> cooperatively, the grandparent may be initialised twice or not at all. The discipline is: in a cooperative hierarchy, every <code>__init__</code> calls <code>super().__init__()</code> with only its own arguments, using keyword arguments for anything shared."
)}
`,
    },
    {
      id: "composition",
      title: "4.4 Composition and the Liskov test",
      html: `
<p>Composition says: this object <em>has a</em> collaborator and delegates work to it. It is the alternative to inheritance, and it is usually the better one when the relationship is not truly taxonomic.</p>

${py(
  String.raw`
class PetrolEngine:
    def start(self):
        return "engine running"


class ElectricMotor:
    def start(self):
        return "motor humming"


class Car:
    def __init__(self, motor):
        self.motor = motor

    def start(self):
        return f"Car: {self.motor.start()}"


print(Car(PetrolEngine()).start())
print(Car(ElectricMotor()).start())
`,
  "composition.py"
)}

${out(`
Car: engine running
Car: motor humming
`)}

<p>The car does not inherit an engine; it delegates to one. Swapping the motor is a constructor argument, not a new subclass. Dependencies are explicit, and the collaborator can be replaced by a test double.</p>

${table(
  ["Question", "Inheritance", "Composition"],
  [
    ["Relationship", "is-a", "has-a / uses-a"],
    ["Reuse", "inherited implementation", "delegated behaviour"],
    ["Change at runtime", "no", "yes, swap the collaborator"],
    ["Coupling", "child depends on parent's shape", "depends on a small interface"],
    ["Best for", "stable taxonomies, shared contracts", "varying behaviour, plugins, strategies"],
  ],
  { caption: "Choosing between inheritance and composition" }
)}

<h3>The Liskov Substitution Principle, demonstrated</h3>
<p>The principle says subclasses must be usable wherever the parent is expected, without breaking the caller's assumptions. Here is the canonical violation:</p>

${py(
  String.raw`
class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def set_width(self, value):
        self.width = value

    def set_height(self, value):
        self.height = value

    @property
    def area(self):
        return self.width * self.height


class Square(Rectangle):
    def __init__(self, side):
        super().__init__(side, side)

    def set_width(self, value):
        super().set_width(value)
        super().set_height(value)

    def set_height(self, value):
        super().set_height(value)
        super().set_width(value)


def stretch(rectangle):
    rectangle.set_width(4)
    rectangle.set_height(5)
    assert rectangle.area == 20, f"expected 20, got {rectangle.area}"


print(stretch(Rectangle(2, 3)))
print(stretch(Square(2)))
`,
  "liskov.py"
)}

${out(`
None
Traceback (most recent call last):
  ...
AssertionError: expected 20, got 25
`, "Terminal (abridged)")}

<p>A square is mathematically a rectangle, but it is not substitutable for a <em>mutable</em> rectangle: it must violate the parent's setter guarantees to stay square. The fix is not a cleverer override; it is to stop modelling Square as a subclass of a mutable Rectangle. Give both an immutable <code>area</code>, or let each be constructed independently.</p>

${pitfall(
  "The contract is behavioural",
  "LSP is not about method names or type signatures. It is about what callers are entitled to assume: return ranges, side effects, invariants, and error behaviour. A subclass that throws where the parent returned has broken the contract."
)}

<h3>Prefer delegation when in doubt</h3>
<p>If you cannot state the is-a relationship in one sentence without hedging, use composition. It keeps coupling low and makes the design easier to change — the theme of Module 6.</p>
`,
    },
    {
      id: "dataclasses",
      title: "4.5 Dataclasses: value-shaped classes, declared",
      html: `
<p>A large fraction of classes exist to hold a few fields with equality, printing, and a sensible constructor. Writing those methods by hand is noise. <code>@dataclass</code> generates them from annotated attributes.</p>

${py(
  String.raw`
from dataclasses import dataclass, field


@dataclass(frozen=True)
class Point:
    x: float
    y: float

    def distance_to(self, other):
        return ((self.x - other.x) ** 2 + (self.y - other.y) ** 2) ** 0.5


@dataclass
class Course:
    title: str
    students: list[str] = field(default_factory=list)


origin = Point(0, 0)
corner = Point(3, 4)
print(corner)
print(corner == Point(3, 4))
print(origin.distance_to(corner))

oop = Course("OOP")
oop.students.append("Ada")
print(oop)
`,
  "dataclasses_intro.py"
)}

${out(`
Point(x=3, y=4)
True
5.0
Course(title='OOP', students=['Ada'])
`)}

<p>Three methods were generated: <code>__init__</code>, <code>__repr__</code>, and <code>__eq__</code>. <code>frozen=True</code> also generates hash support and blocks assignment. The <code>field(default_factory=list)</code> avoids the shared-mutable-default trap from Module 3: a new list is created for each course.</p>

${definition(
  "Value object",
  "An immutable object defined by its attributes rather than its identity. Two Point(3, 4) objects are interchangeable. Value objects are safe to share, hash, and pass across boundaries."
)}

${table(
  ["Dataclass option", "Effect"],
  [
    ["<code>frozen=True</code>", "immutable; generates <code>__hash__</code>; assignment raises"],
    ["<code>order=True</code>", "generates comparison methods from field order"],
    ["<code>slots=True</code>", "smaller instances, faster attribute access, no dynamic attributes"],
    ["<code>kw_only=True</code>", "all fields must be passed by keyword, which keeps call sites readable"],
    ["<code>field(default_factory=...)</code>", "a fresh default per instance for mutable types"],
    ["<code>__post_init__</code>", "validation or derived fields after the generated initialiser"],
  ]
)}

<h3>Validation in a dataclass</h3>
${py(
  String.raw`
@dataclass(frozen=True)
class Score:
    value: int

    def __post_init__(self):
        if not 0 <= self.value <= 100:
            raise ValueError(f"score out of range: {self.value}")


print(Score(91))
try:
    Score(140)
except ValueError as error:
    print("rejected:", error)
`,
  "dataclass_validation.py"
)}

${out(`
Score(value=91)
rejected: score out of range: 140
`)}

${note(
  "Dataclass limits",
  "A dataclass is still a class: add methods when behaviour belongs with the data, and stop using a dataclass when the object needs a lifecycle, private state, or polymorphic behaviour. Use <code>dataclass</code> for records, ordinary classes for processes."
)}

${tip(
  "Inheritance and dataclasses",
  "A dataclass can inherit, but field ordering and defaults become fiddly. Prefer composition: a dataclass holding another value object is almost always clearer than a dataclass hierarchy."
)}
`,
    },
  ],
  walkthrough: {
    title: "From shape hierarchy to a composable exporter",
    intro:
      "A worked evolution: begin with duplicated area formulas, formalise the contract, then discover that export behaviour does not belong in the shape hierarchy at all. This is the composition lesson in miniature.",
    steps: [
      {
        title: "The naive hierarchy",
        code: String.raw`
class Circle:
    def __init__(self, radius):
        self.radius = radius

    def area(self):
        return 3.14159 * self.radius ** 2


class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height
`,
        note:
          "There is no shared contract. A caller can pass any object with an area method, which is flexible, but nothing documents or enforces the requirement.",
      },
      {
        title: "Make the contract explicit",
        code: String.raw`
from abc import ABC, abstractmethod


class Shape(ABC):
    @abstractmethod
    def area(self):
        ...

    @abstractmethod
    def perimeter(self):
        ...


class Circle(Shape):
    def __init__(self, radius):
        self.radius = radius

    def area(self):
        return 3.14159 * self.radius ** 2

    def perimeter(self):
        return 2 * 3.14159 * self.radius
`,
        note:
          "Every concrete shape must now provide both methods. The base class can also hold shared behaviour: a describe method, a comparison, a validation helper. Contracts and reuse are both served.",
      },
      {
        title: "Add reporting without touching the classes",
        code: String.raw`
def report(shapes):
    for shape in shapes:
        print(f"{type(shape).__name__:<10}{shape.area():>8.2f}")


report([Circle(2), Rectangle(3, 4)])
`,
        note:
          "Reporting depends only on the area role. It does not need to know which shape it has. If a new shape appears later, this function does not change — the open/closed idea you will meet formally in Module 6.",
      },
      {
        title: "The export behaviour multiplies",
        code: String.raw`
class CsvExporter:
    def export(self, shapes):
        return "name,area\n" + "\n".join(
            f"{type(shape).__name__},{shape.area()}" for shape in shapes
        )


class HtmlExporter:
    def export(self, shapes):
        rows = "".join(f"<tr><td>{type(s).__name__}</td><td>{s.area()}</td></tr>" for s in shapes)
        return f"<table>{rows}</table>"
`,
        note:
          "If export methods were added to Shape, every shape would need to know about CSV and HTML, and every new format would edit every class. That is the wrong axis of change: formats vary independently of shapes.",
      },
      {
        title: "Compose the two axes",
        code: String.raw`
def export_report(shapes, exporter):
    """Any object with an export(shapes) method will do."""
    return exporter.export(shapes)


shapes = [Circle(2), Rectangle(3, 4)]
print(export_report(shapes, CsvExporter()))
print(export_report(shapes, HtmlExporter()))
`,
        note:
          "Shapes and exporters now vary independently. This is composition plus dependency injection: the function receives its collaborator instead of constructing it. In Module 8 this becomes the Bridge and Strategy patterns; in Module 7, the exporter choice becomes a factory.",
      },
    ],
  },
  exercises: [
    {
      title: "A payroll hierarchy with an abstract contract",
      prompt: `<p>Create an abstract <code>Employee</code> with <code>name</code>, an abstract <code>monthly_pay()</code>, and a concrete <code>annual_pay()</code>. Implement <code>Salaried</code> (fixed salary) and <code>Hourly</code> (rate and hours, with overtime above 160 hours paid at 1.5×). Then write a function that prints a payroll table for a mixed list. No branching on employee type in the report function.</p>`,
      hint: "Put the shared annual calculation in the base class. Keep hourly-specific overtime logic inside Hourly.monthly_pay.",
      solution: `${py(
        String.raw`
from abc import ABC, abstractmethod


class Employee(ABC):
    def __init__(self, name):
        if not name.strip():
            raise ValueError("name is required")
        self.name = name

    @abstractmethod
    def monthly_pay(self):
        ...

    def annual_pay(self):
        return self.monthly_pay() * 12


class Salaried(Employee):
    def __init__(self, name, salary):
        super().__init__(name)
        if salary < 0:
            raise ValueError("salary cannot be negative")
        self.salary = salary

    def monthly_pay(self):
        return self.salary


class Hourly(Employee):
    def __init__(self, name, rate, hours):
        super().__init__(name)
        self.rate = rate
        self.hours = hours

    def monthly_pay(self):
        regular = min(self.hours, 160) * self.rate
        overtime = max(self.hours - 160, 0) * self.rate * 1.5
        return regular + overtime


def payroll(employees):
    print(f"{'Name':<10}{'Monthly':>10}{'Annual':>12}")
    for employee in employees:
        print(f"{employee.name:<10}{employee.monthly_pay():>10.2f}{employee.annual_pay():>12.2f}")


payroll([Salaried("Ada", 8000), Hourly("Grace", 50, 180)])
`,
        "payroll.py"
      )}
      ${out(`
Name         Monthly      Annual
Ada         8000.00    96000.00
Grace       8900.00   106800.00
`)}
      <p>The report calls <code>monthly_pay</code> and <code>annual_pay</code> and never checks a type. That is polymorphism doing real work: adding a <code>Contractor</code> class later requires no change to the report.</p>`,
    },
    {
      title: "A mixin for timestamps",
      prompt: `<p>Write a <code>Timestamped</code> mixin that adds <code>created_at</code>, <code>updated_at</code>, and a <code>touch()</code> method. Use it in a <code>Note</code> class alongside a normal base class. Explain why <code>super().__init__()</code> matters in the mixin, then show that <code>touch</code> updates only the timestamp.</p>`,
      hint: "Accept **kwargs in the mixin's __init__ and pass them along. Import datetime; store ISO strings for readable output.",
      solution: `${py(
        String.raw`
from datetime import datetime, timezone


class Timestamped:
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        now = datetime.now(timezone.utc).isoformat(timespec="seconds")
        self.created_at = now
        self.updated_at = now

    def touch(self):
        self.updated_at = datetime.now(timezone.utc).isoformat(timespec="seconds")


class Note(Timestamped):
    def __init__(self, text):
        super().__init__()
        self.text = text


note = Note("Review the capstone brief")
print(note.created_at == note.updated_at)
note.touch()
print(note.text)
print(len(note.updated_at) > 0)
`,
        "timestamp_mixin.py"
      )}
      <p>The mixin passes <code>*args, **kwargs</code> along the MRO so other bases still initialise. If it swallowed them, adding a second base class would silently break. The timestamps are illustrative; in Module 10 you will inject a clock instead, so tests can control time.</p>`,
    },
    {
      title: "Fix a Liskov violation with composition",
      prompt: `<p>The <code>Square(Rectangle)</code> example breaks substitutability. Rewrite the design so both shapes exist, both are immutable, and a function that requires a rectangle can accept a rectangle without surprises. Then add a <code>Scaled</code> shape wrapper that delegates to any shape and multiplies its area. Which relationship did you use, and why?</p>`,
      hint: "Make width and height read-only on Rectangle. Give Square its own class with an area property. Scaled holds a shape and delegates.",
      solution: `${py(
        String.raw`
class Rectangle:
    def __init__(self, width, height):
        if width <= 0 or height <= 0:
            raise ValueError("dimensions must be positive")
        self._width = width
        self._height = height

    @property
    def width(self):
        return self._width

    @property
    def height(self):
        return self._height

    @property
    def area(self):
        return self._width * self._height


class Square:
    def __init__(self, side):
        if side <= 0:
            raise ValueError("side must be positive")
        self.side = side

    @property
    def area(self):
        return self.side ** 2


class Scaled:
    """A shape wrapper: has-a shape, not is-a shape."""

    def __init__(self, shape, factor):
        self.shape = shape
        self.factor = factor

    @property
    def area(self):
        return self.shape.area * self.factor ** 2


def rectangle_area(rectangle):
    return rectangle.width * rectangle.height


print(rectangle_area(Rectangle(4, 5)))
print(Scaled(Square(3), 2).area)
`,
        "shapes_fixed.py"
      )}
      <p>Square is no longer a Rectangle, because it cannot honour the mutable rectangle's contract. <code>Scaled</code> uses composition and depends only on the <code>area</code> role. Both changes reduce coupling: the design now says what is true rather than forcing a convenient taxonomy.</p>`,
    },
  ],
  quiz: [
    {
      q: "What does <code>super().__init__(title, year)</code> do inside a subclass initialiser?",
      options: [
        "Creates a new parent object that replaces the child.",
        "Runs the next initialiser along the MRO so inherited attributes are set.",
        "Copies the parent's attributes into the child after construction.",
        "It is optional and has no effect.",
      ],
      answer: 1,
      why: "super() resolves to the next class in the method resolution order. Skipping it usually leaves inherited state uninitialised.",
    },
    {
      q: "Which relationship most strongly suggests composition rather than inheritance?",
      options: [
        "A Book is a Publication.",
        "A Car has an Engine.",
        "A Square is a Shape.",
        "An HourlyEmployee is an Employee.",
      ],
      answer: 1,
      why: "Has-a relationships are delegation. Subclassing Engine from Car would expose engine methods on the car and couple the two taxonomies.",
    },
    {
      q: "Why can <code>Square(Rectangle)</code> violate the Liskov Substitution Principle when Rectangle has setters?",
      options: [
        "Because squares have a different area formula.",
        "Because a square must change both dimensions, breaking callers that set width and height independently.",
        "Because Python does not support multiple inheritance.",
        "Because Rectangle is abstract.",
      ],
      answer: 1,
      why: "The caller is entitled to the parent's guarantee that set_width changes only the width. A square cannot preserve that guarantee and remain square.",
    },
    {
      q: "What does <code>@dataclass(frozen=True)</code> provide?",
      options: [
        "A read-only view of a mutable object.",
        "An immutable class with generated equality, repr, and hash support.",
        "Automatic JSON serialisation.",
        "A singleton instance.",
      ],
      answer: 1,
      why: "frozen blocks attribute assignment and enables hashing (given immutable fields). It is the standard way to declare a value object.",
    },
    {
      q: "What is the difference between an ABC and a Protocol?",
      options: [
        "There is none; they are aliases.",
        "An ABC requires inheritance; a Protocol matches structurally, without inheritance.",
        "A Protocol can only describe functions, not methods.",
        "An ABC cannot have concrete methods.",
      ],
      answer: 1,
      why: "ABCs make the relationship explicit in the class statement. Protocols describe the shape a type must have, so existing classes can satisfy them without modification.",
    },
  ],
};
