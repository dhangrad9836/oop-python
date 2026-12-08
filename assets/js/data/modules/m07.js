import { py, out, note, tip, warn, pitfall, definition, table, patternCard } from "../../lib/format.js";

export default {
  id: "m07",
  number: 7,
  track: "Patterns",
  kicker: "Gang of Four · Creational",
  title: "Creational Patterns: Controlling How Objects Arrive",
  summary:
    "The catalogue begins with the five patterns that decide which class gets instantiated, when, and how. They range from the indispensable (Factory Method, Builder) to the frequently misused (Singleton). Learn the intent behind each, then learn when Python makes the pattern unnecessary.",
  minutes: 85,
  outcomes: [
    "Explain what a design pattern is, and what it is not.",
    "Name the three GoF categories and the problem each category addresses.",
    "Apply Factory Method, Abstract Factory, Builder, Prototype, and Singleton in Python.",
    "Recognise when a registry, first-class function, or module-level instance replaces the classical structure.",
    "Justify a creational pattern by naming the variation it isolates.",
  ],
  sections: [
    {
      id: "what-is-a-pattern",
      title: "7.1 What a pattern is, and what it is not",
      html: `
<p>In 1994, Erich Gamma, Richard Helm, Ralph Johnson, and John Vlissides published <em>Design Patterns: Elements of Reusable Object-Oriented Software</em>. The book described twenty-three recurring solutions to design problems in object-oriented systems. The authors became known as the Gang of Four.</p>

${definition(
  "Design pattern",
  "A named, reusable solution to a recurring design problem in a particular context. It describes the arrangement of collaborating objects, the forces at play, and the consequences of the arrangement — not a block of code to paste."
)}

<p>A pattern has four parts worth knowing: a <strong>name</strong> (shared vocabulary), an <strong>intent</strong> (the problem and the trade), a <strong>structure</strong> (participants and relationships), and <strong>consequences</strong> (what improves and what gets worse). The consequences matter most. Every pattern buys flexibility with indirection, and a design that uses a pattern without needing the flexibility has simply paid the cost.</p>

${table(
  ["Category", "Question it answers", "Patterns"],
  [
    ["Creational", "How are objects created, and who decides which class?", "Factory Method, Abstract Factory, Builder, Prototype, Singleton"],
    ["Structural", "How are objects composed into larger structures?", "Adapter, Bridge, Composite, Decorator, Facade, Flyweight, Proxy"],
    ["Behavioural", "How do objects communicate and divide responsibility?", "Chain of Responsibility, Command, Interpreter, Iterator, Mediator, Memento, Observer, State, Strategy, Template Method, Visitor"],
  ],
  { caption: "The GoF catalogue at a glance" }
)}

${warn(
  "Patterns are not goals",
  "The most common mistake is to choose a pattern before understanding the problem. The pattern catalogue is a dictionary you consult when a force appears — variation you expect, creation you must centralise, communication that has become tangled — not a menu you order from at the start."
)}

<h3>Why Python changes the calculus</h3>
<p>Several GoF patterns exist to work around language limitations that Python does not have. Functions are first-class, classes are objects, modules are singletons, and duck typing removes the need to declare interfaces. The <em>intent</em> survives; the ceremony often does not.</p>

${py(
  String.raw`
# The intent of Strategy, in Python, without a class hierarchy
def discounted_total(total, discount):
    return total - discount(total)


print(discounted_total(200, lambda total: total * 0.10))
`,
  "first_class_functions.py"
)}

${out(`
180.0
`)}

<p>We will still implement each pattern explicitly. Knowing the canonical structure lets you recognise it in other languages and in older codebases, and it teaches the forces. After that, you can choose the lighter Python form with your eyes open.</p>

${note(
  "How to study this module",
  "For each pattern, read the intent and the trade-off before the code. Then cover the code and sketch the participants yourself. If you can explain when <em>not</em> to use it, you understand it."
)}
`,
    },
    {
      id: "catalog",
      title: "7.2 The twenty-three patterns",
      html: `
<p>This table is your map for Modules 7 to 9. Every entry appears later with intent, participants, code, and trade-offs.</p>

${table(
  ["Pattern", "Category", "Problem it resolves", "Module"],
  [
    ["Factory Method", "Creational", "Subclasses choose the concrete type to create", "7"],
    ["Abstract Factory", "Creational", "Create families of related objects consistently", "7"],
    ["Builder", "Creational", "Construct a complex object step by step", "7"],
    ["Prototype", "Creational", "Clone configured instances instead of rebuilding", "7"],
    ["Singleton", "Creational", "Guarantee one instance of a class", "7"],
    ["Adapter", "Structural", "Make an incompatible interface usable", "8"],
    ["Bridge", "Structural", "Vary abstraction and implementation independently", "8"],
    ["Composite", "Structural", "Treat individual objects and groups uniformly", "8"],
    ["Decorator", "Structural", "Add behaviour dynamically by wrapping", "8"],
    ["Facade", "Structural", "Provide one simple interface to a subsystem", "8"],
    ["Flyweight", "Structural", "Share immutable state across many objects", "8"],
    ["Proxy", "Structural", "Control access to another object", "8"],
    ["Chain of Responsibility", "Behavioural", "Pass a request along until someone handles it", "9"],
    ["Command", "Behavioural", "Encapsulate a request as an object", "9"],
    ["Interpreter", "Behavioural", "Evaluate a small language's sentences", "9"],
    ["Iterator", "Behavioural", "Traverse a collection without exposing its structure", "9"],
    ["Mediator", "Behavioural", "Centralise complex communication between objects", "9"],
    ["Memento", "Behavioural", "Capture and restore an object's state", "9"],
    ["Observer", "Behavioural", "Notify subscribers when state changes", "9"],
    ["State", "Behavioural", "Let an object change behaviour when its state changes", "9"],
    ["Strategy", "Behavioural", "Select an algorithm at runtime", "9"],
    ["Template Method", "Behavioural", "Fix an algorithm's skeleton, vary its steps", "9"],
    ["Visitor", "Behavioural", "Add operations to a type hierarchy without editing it", "9"],
  ],
  { caption: "The complete GoF catalogue" }
)}

${tip(
  "Learn the shapes, not the names",
  "Patterns overlap. A Factory Method with one subclass is a Strategy for creation. A Decorator is a linked list of behaviours. When you can describe the mechanism, the name becomes a shortcut rather than a rule."
)}
`,
    },
    {
      id: "factory-method",
      title: "7.3 Factory Method",
      html: patternCard({
        name: "Factory Method",
        category: "Creational",
        aka: "Virtual Constructor",
        intent:
          "Define an interface for creating an object, but let subclasses or collaborating functions decide which concrete class to instantiate. The creator's other behaviour is written against the product interface, so new products do not change it.",
        when: [
          "A class cannot anticipate the concrete type it must create.",
          "Creation logic is conditional on configuration or environment.",
          "Subclasses should be able to introduce their own product variants.",
        ],
        participants: [
          "<strong>Product</strong>: the interface clients use (<code>Exporter</code>).",
          "<strong>ConcreteProduct</strong>: what actually gets created (<code>CsvExporter</code>).",
          "<strong>Creator</strong>: declares the factory method and uses the product (<code>Report</code>).",
          "<strong>ConcreteCreator</strong>: overrides the factory method to return a specific product.",
        ],
        code: String.raw`
from abc import ABC, abstractmethod


class Exporter(ABC):
    @abstractmethod
    def export(self, rows):
        ...


class CsvExporter(Exporter):
    def export(self, rows):
        header = ",".join(rows[0])
        body = [",".join(str(value) for value in row.values()) for row in rows]
        return "\n".join([header] + body)


class JsonExporter(Exporter):
    def export(self, rows):
        import json
        return json.dumps(rows, indent=2)


class Report(ABC):
    @abstractmethod
    def make_exporter(self):
        ...

    def publish(self, rows):
        return self.make_exporter().export(rows)


class CsvReport(Report):
    def make_exporter(self):
        return CsvExporter()


class JsonReport(Report):
    def make_exporter(self):
        return JsonExporter()


rows = [{"name": "Ada", "score": 91}, {"name": "Grace", "score": 88}]
print(CsvReport().publish(rows))
`,
        codeCaption: "factory_method.py",
        tradeoffs:
          "The creator and product hierarchies grow together. In Python, a single function or a registry (<code>{\"csv\": CsvExporter}</code>) often replaces the subclass hierarchy while keeping the intent. Use the full form when subclasses genuinely add other behaviour, not merely a different constructor.",
        usedIn: "The report walkthrough later in this module, and the capstone's catalogue importer.",
      }),
    },
    {
      id: "abstract-factory",
      title: "7.4 Abstract Factory",
      html: patternCard({
        name: "Abstract Factory",
        category: "Creational",
        aka: "Kit",
        intent:
          "Provide an interface for creating families of related or dependent objects without specifying their concrete classes. Clients receive a factory and use it to create every member of a family, so the family is consistent by construction.",
        when: [
          "A system must work with several families of products (themes, database engines, UI toolkits).",
          "Products in a family must be used together and mixing them would be invalid.",
          "You want to swap an entire family behind one configuration decision.",
        ],
        participants: [
          "<strong>AbstractFactory</strong>: declares creation methods for each product in the family.",
          "<strong>ConcreteFactory</strong>: creates one consistent family.",
          "<strong>AbstractProduct</strong>: the interface for each kind of product.",
          "<strong>Client</strong>: uses only the factory and product interfaces.",
        ],
        code: String.raw`
from typing import Protocol


class Button(Protocol):
    def render(self) -> str:
        ...


class Checkbox(Protocol):
    def render(self) -> str:
        ...


class LightButton:
    def render(self):
        return "[ Continue ]"


class LightCheckbox:
    def render(self):
        return "[ ] Remember me"


class DarkButton:
    def render(self):
        return "( Continue )"


class DarkCheckbox:
    def render(self):
        return "( ) Remember me"


class ThemeFactory(Protocol):
    def button(self) -> Button:
        ...

    def checkbox(self) -> Checkbox:
        ...


class LightTheme:
    def button(self):
        return LightButton()

    def checkbox(self):
        return LightCheckbox()


class DarkTheme:
    def button(self):
        return DarkButton()

    def checkbox(self):
        return DarkCheckbox()


def render_login(factory):
    return f"{factory.button().render()}  {factory.checkbox().render()}"


print(render_login(LightTheme()))
print(render_login(DarkTheme()))
`,
        codeCaption: "abstract_factory.py",
        tradeoffs:
          "Adding a new product to the family means editing every factory, which is the cost of consistency. Do not use it when there is only one family and no credible second one; a simple constructor call is clearer. Python's protocols keep the client side light.",
      }),
    },
    {
      id: "builder",
      title: "7.5 Builder",
      html: patternCard({
        name: "Builder",
        category: "Creational",
        intent:
          "Separate the construction of a complex object from its representation, so the same construction process can produce different representations. The builder accumulates configuration step by step and produces a finished object in a final step.",
        when: [
          "A constructor would need many parameters, especially optional or order-sensitive ones.",
          "Construction involves validation across several fields.",
          "The same steps should produce different representations (SQL, JSON, a document).",
        ],
        participants: [
          "<strong>Builder</strong>: the step-by-step interface.",
          "<strong>ConcreteBuilder</strong>: accumulates state and builds the product.",
          "<strong>Product</strong>: the finished, usually immutable object.",
          "<strong>Director</strong> (optional): knows a reusable construction sequence.",
        ],
        code: String.raw`
class QueryBuilder:
    def __init__(self):
        self._table = None
        self._conditions = []
        self._order = None
        self._limit = None

    def from_table(self, table):
        self._table = table
        return self

    def where(self, condition):
        self._conditions.append(condition)
        return self

    def order_by(self, column):
        self._order = column
        return self

    def limit(self, count):
        if count < 1:
            raise ValueError("limit must be positive")
        self._limit = count
        return self

    def build(self):
        if not self._table:
            raise ValueError("table is required")
        sql = f"SELECT * FROM {self._table}"
        if self._conditions:
            sql += " WHERE " + " AND ".join(self._conditions)
        if self._order:
            sql += f" ORDER BY {self._order}"
        if self._limit:
            sql += f" LIMIT {self._limit}"
        return sql


query = (
    QueryBuilder()
    .from_table("students")
    .where("score >= 80")
    .where("active = 1")
    .order_by("score DESC")
    .limit(10)
    .build()
)
print(query)
`,
        codeCaption: "builder.py",
        tradeoffs:
          "Builders add a mutable intermediate object, and a build step that can fail. That is a fair trade for complex construction and a poor one for a two-field value object, which a dataclass handles better. In Python, keyword-only dataclass fields often beat a builder for simple cases.",
        usedIn: "The exporter walkthrough uses a builder for report options.",
      }),
    },
    {
      id: "prototype",
      title: "7.6 Prototype",
      html: patternCard({
        name: "Prototype",
        category: "Creational",
        intent:
          "Create new objects by cloning a fully configured instance rather than constructing and configuring one from scratch. The prototype hides the cost and complexity of creation, and lets a system add new products by registering instances.",
        when: [
          "Construction is expensive, or requires reading configuration.",
          "You need many variations of a configured object with small differences.",
          "You want to avoid a factory hierarchy parallel to the product hierarchy.",
        ],
        participants: [
          "<strong>Prototype</strong>: declares <code>clone()</code>.",
          "<strong>ConcretePrototype</strong>: returns a copy of itself, usually a deep copy.",
          "<strong>Client</strong>: clones and customises rather than constructing.",
          "<strong>Registry</strong> (optional): maps names to ready-made prototypes.",
        ],
        code: String.raw`
from copy import deepcopy


class Slide:
    def __init__(self, title, bullets, theme):
        self.title = title
        self.bullets = list(bullets)
        self.theme = dict(theme)

    def clone(self):
        return deepcopy(self)

    def __repr__(self):
        return f"Slide({self.title!r}, {len(self.bullets)} bullets, {self.theme['name']})"


template = Slide("Weekly review", ["Wins", "Risks"], {"name": "navy", "font": "serif"})
monday = template.clone()
monday.title = "Monday review"
monday.bullets.append("Blockers")

print(template)
print(monday)
print(template.bullets is monday.bullets)
`,
        codeCaption: "prototype.py",
        tradeoffs:
          "Cloning is subtle: shallow copies share nested objects and produce aliasing bugs. Prefer immutable value objects, where copies are cheap and safe. Deep copy can also be expensive and can duplicate things that should stay shared, such as caches or file handles.",
      }),
    },
    {
      id: "singleton",
      title: "7.7 Singleton",
      html: patternCard({
        name: "Singleton",
        category: "Creational",
        intent:
          "Ensure a class has exactly one instance and provide a global point of access to it. The intent is controlled uniqueness — a shared configuration, registry, or connection pool.",
        when: [
          "There must genuinely be exactly one instance, enforced by construction.",
          "The instance is expensive and must be shared.",
          "You are working in a codebase that cannot use dependency injection.",
        ],
        participants: [
          "<strong>Singleton</strong>: holds the unique instance and exposes access.",
          "<strong>Client</strong>: obtains the instance through the access point.",
        ],
        code: String.raw`
class AppConfig:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance.settings = {}
        return cls._instance

    def set(self, key, value):
        self.settings[key] = value


a = AppConfig()
b = AppConfig()
a.set("theme", "navy")
print(a is b)
print(b.settings)
`,
        codeCaption: "singleton.py",
        tradeoffs:
          "Singletons are global state with a class-shaped disguise: they hide dependencies, make tests order-dependent, and resist substitution. In Python a module is already a singleton, so a module-level instance is the idiomatic version. Better still, create one instance in the composition root and inject it. Use Singleton only when uniqueness itself is a domain requirement.",
      }),
    },
    {
      id: "choosing",
      title: "7.8 Choosing a creational pattern",
      html: `
${table(
  ["Situation", "Reach for", "Why"],
  [
    ["A family of related objects must vary together", "Abstract Factory", "Consistency at the family boundary"],
    ["One product varies, and creation is complex", "Factory Method", "Isolates which class is instantiated"],
    ["Many optional parts and a validation step", "Builder", "Readable construction, one build point"],
    ["Expensive or configured instances differ slightly", "Prototype", "Clone instead of reconstruct"],
    ["Uniqueness is an actual requirement", "Singleton (or one injected instance)", "Controls instantiation, at a cost"],
    ["Only one product and one implementation today", "Direct construction", "Patterns without variation are just indirection"],
  ]
)}

${pitfall(
  "The factory-of-factories trap",
  "If a factory only ever returns one product, delete it. If a factory has a method per product but only one family, use the products directly. Abstract structures should encode variation that exists or is credibly planned."
)}

${tip(
  "Pythonic registries",
  "A dictionary from name to class or callable gives you Factory Method's extensibility with far less machinery. Register at import time with a decorator, then construct with <code>registry[name]()</code>. This is the form used in the capstone."
)}
`,
    },
  ],
  walkthrough: {
    title: "An export system that grows gracefully",
    intro:
      "Create reports in four formats, add a fifth without touching existing classes, then make configuration readable. Each step responds to a change that a real project would face.",
    steps: [
      {
        title: "Start honest: a conditional",
        code: String.raw`
def export(rows, fmt):
    if fmt == "csv":
        header = ",".join(rows[0])
        body = [",".join(str(value) for value in row.values()) for row in rows]
        return "\n".join([header] + body)
    if fmt == "json":
        import json
        return json.dumps(rows, indent=2)
    raise ValueError(f"unknown format: {fmt}")
`,
        note:
          "Two formats, one function. This is fine. Remember it: if the requirement never grows, the right design is this function. The next steps are justified only by the change that follows.",
      },
      {
        title: "The change arrives: four formats",
        code: String.raw`
from abc import ABC, abstractmethod


class Exporter(ABC):
    @abstractmethod
    def export(self, rows):
        ...


class CsvExporter(Exporter):
    def export(self, rows):
        header = ",".join(rows[0])
        body = [",".join(str(value) for value in row.values()) for row in rows]
        return "\n".join([header] + body)


class JsonExporter(Exporter):
    def export(self, rows):
        import json
        return json.dumps(rows, indent=2)


class MarkdownExporter(Exporter):
    def export(self, rows):
        columns = list(rows[0])
        head = "| " + " | ".join(columns) + " |"
        rule = "|" + "|".join("---" for _ in columns) + "|"
        body = ["| " + " | ".join(str(row[column]) for column in columns) + " |" for row in rows]
        return "\n".join([head, rule] + body)
`,
        note:
          "Each format is now a class with one method. The publish code will depend on the Exporter interface, so adding HTML later means adding a class, not editing a chain of conditionals.",
      },
      {
        title: "Choose the exporter without a subclass hierarchy",
        code: String.raw`
EXPORTERS = {}


def register(name):
    def decorate(cls):
        EXPORTERS[name] = cls
        return cls
    return decorate


@register("csv")
class CsvExporter(Exporter):
    # ... export implementation ...
    pass


def make_exporter(fmt):
    try:
        return EXPORTERS[fmt]()
    except KeyError:
        raise ValueError(f"unknown format: {fmt}") from None


print(type(make_exporter("csv")).__name__)
`,
        note:
          "This registry is a Factory Method in Python clothing. Registration is open: a plugin module can import and decorate its own exporter without editing this file. The error translation at the boundary is deliberate.",
      },
      {
        title: "A builder for report options",
        code: String.raw`
class ReportOptions:
    def __init__(self, fmt):
        self.fmt = fmt
        self.title = "Report"
        self.include_totals = False
        self.columns = None

    def with_title(self, title):
        self.title = title
        return self

    def with_totals(self):
        self.include_totals = True
        return self

    def with_columns(self, *columns):
        self.columns = list(columns)
        return self

    def build(self):
        if self.columns is not None and not self.columns:
            raise ValueError("columns cannot be empty")
        return {
            "format": self.fmt,
            "title": self.title,
            "include_totals": self.include_totals,
            "columns": self.columns,
            "row_count": sum(range(1, 4)) if self.include_totals else None,
        }


options = ReportOptions("markdown").with_title("Enrolment").with_columns("name", "score").build()
print(options)
`,
        note:
          "The fluent builder makes the call site read as a sentence and keeps the options object from becoming a ten-parameter constructor. Note the validation is centralised in <code>build</code>, not scattered across setters.",
      },
      {
        title: "Configuration: inject instead of globalise",
        code: String.raw`
class ReportService:
    def __init__(self, exporter, options):
        self.exporter = exporter
        self.options = options

    def run(self, rows):
        if self.options["include_totals"]:
            rows = rows + [{"name": "TOTAL", "score": sum(row["score"] for row in rows)}]
        return self.exporter.export(rows)


service = ReportService(make_exporter("csv"), ReportOptions("csv").with_totals().build())
print(service.run([{"name": "Ada", "score": 91}, {"name": "Grace", "score": 88}]))
`,
        note:
          "The service is handed its collaborators. A singleton configuration would have hidden these dependencies and made the service impossible to test with a fake exporter. The creational patterns created objects; injection decided where they meet.",
      },
    ],
  },
  exercises: [
    {
      title: "A registry-driven parser factory",
      prompt: `<p>Build a parser registry for <code>json</code>, <code>csv</code>, and <code>text</code>. Each parser exposes <code>parse(raw)</code> returning a list of dictionaries. Register with a decorator, resolve by name with a clear error, and prove that adding a fourth parser requires no edits to the resolver. Then explain what happens if two parsers register the same name.</p>`,
      hint: "Use a module-level dict and a decorator returning the class. Raise ValueError for unknown names and for duplicate registration.",
      solution: `${py(
        String.raw`
import csv
import io
import json

PARSERS = {}


def register(name):
    def decorate(cls):
        if name in PARSERS:
            raise ValueError(f"duplicate parser: {name}")
        PARSERS[name] = cls
        return cls
    return decorate


@register("json")
class JsonParser:
    def parse(self, raw):
        return json.loads(raw)


@register("csv")
class CsvParser:
    def parse(self, raw):
        return list(csv.DictReader(io.StringIO(raw.strip())))


@register("text")
class TextParser:
    def parse(self, raw):
        return [{"line": line} for line in raw.splitlines() if line.strip()]


def make_parser(name):
    if name not in PARSERS:
        raise ValueError(f"unknown format: {name}")
    return PARSERS[name]()


print(make_parser("csv").parse("name,score\nAda,91\nGrace,88"))
print(make_parser("text").parse("one\ntwo"))
`,
        "parser_registry.py"
      )}
      <p>Adding a YAML parser means defining and registering a class; the resolver does not change. The duplicate check matters because a silent overwrite would make plugin behaviour depend on import order. This is Factory Method with the variation moved from inheritance to a table, which is the idiomatic Python form.</p>`,
    },
    {
      title: "A fluent query builder",
      prompt: `<p>Extend the <code>QueryBuilder</code> from the module with <code>select(*columns)</code>, <code>join(table, condition)</code>, and <code>offset(n)</code>. Reject invalid state at <code>build()</code>: no table, negative limit, or offset without a limit. Build two different queries from the same builder class and explain which parts are immutable.</p>`,
      hint: "The builder itself is mutable, but build() should return a string. Copy the accumulated lists into the final result or clear them after building.",
      solution: `${py(
        String.raw`
class QueryBuilder:
    def __init__(self):
        self._table = None
        self._columns = ["*"]
        self._joins = []
        self._conditions = []
        self._offset = 0
        self._limit = None

    def select(self, *columns):
        self._columns = list(columns) or ["*"]
        return self

    def from_table(self, table):
        self._table = table
        return self

    def join(self, table, condition):
        self._joins.append((table, condition))
        return self

    def where(self, condition):
        self._conditions.append(condition)
        return self

    def offset(self, count):
        self._offset = count
        return self

    def limit(self, count):
        self._limit = count
        return self

    def build(self):
        if not self._table:
            raise ValueError("table is required")
        if self._offset and self._limit is None:
            raise ValueError("offset requires a limit")
        if self._limit is not None and self._limit < 1:
            raise ValueError("limit must be positive")

        sql = f"SELECT {', '.join(self._columns)} FROM {self._table}"
        for table, condition in self._joins:
            sql += f" JOIN {table} ON {condition}"
        if self._conditions:
            sql += " WHERE " + " AND ".join(self._conditions)
        if self._limit is not None:
            sql += f" LIMIT {self._limit}"
        if self._offset:
            sql += f" OFFSET {self._offset}"
        return sql


query = (
    QueryBuilder()
    .select("s.name", "AVG(g.score)")
    .from_table("students s")
    .join("grades g", "g.student_id = s.id")
    .where("s.active = 1")
    .limit(20)
    .offset(40)
    .build()
)
print(query)
`,
        "query_builder.py"
      )}
      <p>The builder is mutable and not safe to reuse across threads or after <code>build()</code> unless you reset it. The result is an immutable string. If you need reusable recipes, wrap the configuration in a prototype and clone it.</p>`,
    },
    {
      title: "A prototype catalogue",
      prompt: `<p>Create a <code>DocumentTemplate</code> with a title, sections, and metadata. Register three configured templates in a registry, clone one, modify the clone, and prove the original is untouched at every nesting level. Then explain why a shallow copy would fail and when deep copy is the wrong choice.</p>`,
      hint: "Store sections as a list of dicts with a nested list of paragraphs. Clone with copy.deepcopy.",
      solution: `${py(
        String.raw`
from copy import deepcopy


class DocumentTemplate:
    def __init__(self, name, title, sections):
        self.name = name
        self.title = title
        self.sections = sections

    def clone(self):
        return deepcopy(self)


TEMPLATES = {
    "report": DocumentTemplate(
        "report",
        "Quarterly report",
        [{"heading": "Summary", "paragraphs": ["..."]}],
    ),
    "memo": DocumentTemplate(
        "memo",
        "Memorandum",
        [{"heading": "Purpose", "paragraphs": ["..."]}],
    ),
}


draft = TEMPLATES["report"].clone()
draft.title = "Q3 report"
draft.sections[0]["paragraphs"].append("Revenue grew 12%.")

print(TEMPLATES["report"].title)
print(TEMPLATES["report"].sections[0]["paragraphs"])
print(draft.sections[0]["paragraphs"])
`,
        "prototype_registry.py"
      )}
      ${out(`
Quarterly report
['...']
['...', 'Revenue grew 12%.']
`)}
      <p>A shallow copy would share the <code>sections</code> list and the nested paragraphs, so editing the draft would edit the template. Deep copy is wrong when the object holds a shared resource — a database connection, cache, or lock — because duplicating it breaks the shared contract. In that case implement <code>clone</code> by hand and copy only the fields that should be independent.</p>`,
    },
  ],
  quiz: [
    {
      q: "What is the essential difference between Factory Method and Abstract Factory?",
      options: [
        "Factory Method creates one product; Abstract Factory creates families of related products.",
        "Factory Method is for Python; Abstract Factory is for Java.",
        "Abstract Factory always uses inheritance; Factory Method never does.",
        "They are two names for the same pattern.",
      ],
      answer: 0,
      why: "Factory Method defers the choice of one product to a creator. Abstract Factory supplies a coherent family and guarantees products are used together.",
    },
    {
      q: "A constructor with eleven optional parameters, half of which must be set in a particular order, most strongly suggests:",
      options: ["Singleton", "Builder", "Prototype", "Adapter"],
      answer: 1,
      why: "Builder replaces a telescoping constructor with named steps and a single validated build point.",
    },
    {
      q: "Why is Prototype's clone usually a deep copy?",
      options: [
        "Deep copy is faster than shallow copy.",
        "A shallow copy shares nested mutable state, so edits leak between clones and the prototype.",
        "Python cannot shallow-copy custom classes.",
        "Deep copy bypasses constructors automatically.",
      ],
      answer: 1,
      why: "Aliasing is the hazard. Whether deep is right depends on which state should be shared, so some prototypes implement clone explicitly.",
    },
    {
      q: "What is the strongest objection to Singleton?",
      options: [
        "It uses too much memory.",
        "It introduces hidden global state that makes dependencies and tests opaque.",
        "Python cannot enforce a single instance.",
        "It conflicts with inheritance.",
      ],
      answer: 1,
      why: "Uniqueness is easy; controlled dependencies are hard. A single instance created at the edge and injected gives uniqueness without global access.",
    },
    {
      q: "You have one export format and no credible second one. The best design is:",
      options: [
        "An Abstract Factory with one concrete factory.",
        "A Factory Method with one subclass.",
        "A direct function call or constructor, kept simple.",
        "A Singleton registry of exporters.",
      ],
      answer: 2,
      why: "Patterns encode variation. With no variation, a factory is indirection without a benefit. Refactor when the second format actually appears.",
    },
  ],
};
