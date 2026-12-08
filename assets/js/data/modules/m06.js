import { py, out, note, tip, warn, pitfall, definition, table, diagram } from "../../lib/format.js";

export default {
  id: "m06",
  number: 6,
  track: "Design",
  kicker: "Design Principles",
  title: "Coupling, SOLID, and UML",
  summary:
    "Design patterns are solutions to forces, and you cannot see the forces without a vocabulary. This module gives you cohesion, coupling, the five SOLID principles, a way to read class diagrams, and a disciplined approach to refactoring. It is the hinge between Python syntax and the pattern catalogue.",
  minutes: 80,
  outcomes: [
    "Judge a class by cohesion and coupling rather than by line count.",
    "Explain each SOLID principle and recognise its violation in code.",
    "Read and draw a UML class diagram, including relationships and multiplicities.",
    "Name the common code smells and choose a refactoring that removes them.",
    "Decide when a design is abstract enough and when abstraction is premature.",
  ],
  sections: [
    {
      id: "cohesion-coupling",
      title: "6.1 The two forces: cohesion and coupling",
      html: `
<p>Every design decision trades one kind of cost for another. Two measurements explain most of them.</p>

${definition(
  "Cohesion",
  "How strongly the responsibilities inside one module belong together. High cohesion means a class has one reason to exist and one reason to change."
)}

${definition(
  "Coupling",
  "How much one module must know about another. Low coupling means you can change one without editing the other, and test it without constructing the world."
)}

<p>The goal is high cohesion and low coupling. That sounds like a slogan, so here is the same feature written both ways.</p>

${py(
  String.raw`
# Coupled: the report knows how to fetch, format, and deliver
class Report:
    def run(self):
        rows = self.fetch_from_database()
        text = "\n".join(rows)
        self.send_email("boss@example.com", text)
        self.write_file("report.txt", text)
`,
  "coupled.py"
)}

${py(
  String.raw`
# More cohesive: each object does one job, wired at the edge
class ReportBuilder:
    def __init__(self, repository):
        self.repository = repository

    def build(self):
        return "\n".join(self.repository.rows())


class ReportSender:
    def __init__(self, notifier):
        self.notifier = notifier

    def deliver(self, text):
        self.notifier.send("boss@example.com", text)
`,
  "cohesive.py"
)}

<p>The second version has more classes and more wiring. It is also testable without a database, a mail server, or a filesystem, and each piece can change independently. Design is the art of paying that upfront cost only where change is likely.</p>

${tip(
  "The rule of three",
  "Do not abstract on the first duplication. Wait until you have three real cases with the same shape. Two similar-looking pieces of code are often coincidence; three are a pattern."
)}

<h3>Depend on roles, not on concrete classes</h3>
<p>A class should depend on the smallest behaviour it needs, expressed as an interface or a protocol. That is what makes substitution possible, and substitution is what makes both testing and the pattern catalogue work.</p>

${py(
  String.raw`
from typing import Protocol


class Clock(Protocol):
    def now(self) -> str:
        ...


def timestamp(clock: Clock) -> str:
    return f"generated at {clock.now()}"
`,
  "role.py"
)}

<p>The function needs one thing: an object with a <code>now</code> method. Any real clock or test double satisfies it. Module 10 uses exactly this seam to make time-dependent code deterministic.</p>
`,
    },
    {
      id: "solid",
      title: "6.2 SOLID, one principle at a time",
      html: `
<p>SOLID is five principles popularised by Robert C. Martin. They are heuristics, not laws, but each one names a failure mode you will meet repeatedly.</p>

<h3>S — Single Responsibility Principle</h3>
<p>A class should have one reason to change. "Reason to change" means a stakeholder or a kind of decision: pricing policy, presentation, persistence. A class that mixes them must be edited for unrelated reasons.</p>

${py(
  String.raw`
class Invoice:
    def __init__(self, items):
        self.items = items

    @property
    def total(self):
        return sum(item["price"] * item["quantity"] for item in self.items)


class InvoicePrinter:
    def render(self, invoice):
        return f"Invoice total: {invoice.total:.2f}"


class InvoiceRepository:
    def save(self, invoice):
        print("saving", invoice.total)
`,
  "srp.py"
)}

<p>Three reasons to change — business rules, formatting, storage — now live in three places. Note that SRP is about <em>reasons</em>, not about having exactly one method. A cohesive class may have several methods that all serve one responsibility.</p>

<h3>O — Open/Closed Principle</h3>
<p>Software should be open to extension and closed to modification. The practical reading: adding a new variant should not require editing a growing conditional.</p>

${py(
  String.raw`
# Closed for extension: every new discount edits this function
def discount_for(customer_type, subtotal):
    if customer_type == "regular":
        return 0
    if customer_type == "seasonal":
        return subtotal * 0.10
    if customer_type == "loyalty":
        return subtotal * 0.15
    raise ValueError(customer_type)
`,
  "ocp_violation.py"
)}

${py(
  String.raw`
from typing import Protocol


class Discount(Protocol):
    def apply(self, subtotal: float) -> float:
        ...


class SeasonalDiscount:
    def apply(self, subtotal):
        return subtotal * 0.10


class LoyaltyDiscount:
    def apply(self, subtotal):
        return subtotal * 0.15


def final_total(subtotal, discount: Discount):
    return subtotal - discount.apply(subtotal)
`,
  "ocp.py"
)}

<p>Adding a student discount means adding a class, not editing a dispatch chain. The cost is indirection; the benefit is that existing, tested code does not change. Apply OCP at the points where variation is actually expected, not everywhere.</p>

<h3>L — Liskov Substitution Principle</h3>
<p>Subtypes must be usable wherever the supertype is expected, without breaking assumptions. Module 4 demonstrated this with the mutable Square/Rectangle problem. The test is behavioural: preconditions may not be strengthened, postconditions may not be weakened, and invariants must hold.</p>

${pitfall(
  "The refused bequest",
  "A subclass that overrides a method to raise NotImplementedError, or to do nothing, is telling you the inheritance is wrong. Refused behaviour is a design smell, not a missing implementation."
)}

<h3>I — Interface Segregation Principle</h3>
<p>Clients should not be forced to depend on methods they do not use. Fat interfaces create false coupling: a scanner should not need a print method just to exist.</p>

${py(
  String.raw`
from typing import Protocol


class Printer(Protocol):
    def print_document(self, name: str) -> None:
        ...


class Scanner(Protocol):
    def scan(self) -> bytes:
        ...


class SimplePrinter:
    def print_document(self, name):
        print("printing", name)


def scan_to_file(scanner: Scanner):
    return len(scanner.scan())


scan_to_file(SimplePrinter())     # a runtime mismatch
`,
  "isp.py"
)}

<p>The type checker catches the mismatch before runtime. Splitting the interfaces means <code>scan_to_file</code> depends only on scanning, and a printer is not obliged to implement it. Small protocols also make test doubles trivial.</p>

<h3>D — Dependency Inversion Principle</h3>
<p>High-level policy should not depend on low-level detail. Both should depend on abstractions. In practice: the service receives its collaborators instead of constructing them.</p>

${py(
  String.raw`
class EmailNotifier:
    def send(self, message):
        print("email:", message)


class AlertService:
    def __init__(self, notifier):
        self.notifier = notifier       # injected, not created here

    def alert(self, message):
        if not message.strip():
            raise ValueError("empty alert")
        self.notifier.send(message)


AlertService(EmailNotifier()).alert("Disk almost full")
`,
  "dip.py"
)}

<p>The dependency points inward: <code>AlertService</code> knows only that it has a notifier with a <code>send</code> method. A test passes a fake that records calls; production passes email, SMS, or a message queue. The wiring happens in one place — the composition root, usually <code>main()</code>.</p>

${table(
  ["Principle", "Smell it prevents", "Python tool"],
  [
    ["SRP", "god classes; unrelated edits in one file", "small classes, extracted collaborators"],
    ["OCP", "growing if/elif chains for variants", "polymorphism, protocols, registries"],
    ["LSP", "subclasses that refuse or break behaviour", "honest hierarchies, composition"],
    ["ISP", "objects forced to implement unused methods", "small protocols, role interfaces"],
    ["DIP", "hard-coded construction and untestable edges", "constructor injection, composition root"],
  ]
)}

${warn(
  "SOLID is not a checklist",
  "You can follow every principle and produce an unreadable maze of interfaces. The point is changeability and clarity. If a simple function is clearer than five classes, keep the function."
)}
`,
    },
    {
      id: "other-principles",
      title: "6.3 The rest of the designer's toolkit",
      html: `
<p>SOLID gets the attention, but several older principles are just as useful day to day.</p>

${table(
  ["Principle", "Meaning", "Failure if ignored"],
  [
    ["DRY", "Every piece of knowledge has one authoritative representation.", "Changing a rule requires edits in five places."],
    ["KISS", "Choose the simplest design that meets the requirement.", "Accidental complexity nobody can maintain."],
    ["YAGNI", "Do not build for imagined future needs.", "Unused abstraction and dead code."],
    ["Law of Demeter", "Talk to immediate collaborators, not their internals.", "<code>order.customer.address.city</code> couples you to three objects."],
    ["Composition over inheritance", "Prefer has-a delegation to is-a taxonomy.", "Fragile hierarchies and refused bequests."],
    ["Fail fast", "Detect invalid state at the boundary.", "Errors surface far from their cause."],
  ]
)}

${py(
  String.raw`
# Law of Demeter violation: knows the shape of three objects
city = order.customer.address.city

# Better: ask the collaborator for what you need
city = order.shipping_city()
`,
  "demeter.py"
)}

<p>Wrapping a chain in a method is not mere politeness. It gives the order a chance to change how it stores addresses without touching every caller, and it makes the query testable with a simple fake.</p>

<h3>DRY is about knowledge, not text</h3>
<p>Two pieces of code can look identical and represent different rules. A tax rate duplicated in an invoice and a report is a DRY violation because the knowledge is one thing. Two loops that happen to have the same shape but will evolve separately are not. Premature deduplication couples things that should stay apart.</p>

${note(
  "The wrong abstraction",
  "A shared helper with six boolean flags is worse than the duplication it replaced. When a shared function needs a parameter for every caller, the abstraction has failed. Inline it and let the cases diverge."
)}

<h3>Complexity has two kinds</h3>
<p><strong>Essential complexity</strong> is inherent in the problem: tax rules are complicated because tax rules are complicated. <strong>Accidental complexity</strong> is what we add: unnecessary layers, unclear names, hidden dependencies. Design work is mostly the removal of accidental complexity, not the addition of patterns.</p>
`,
    },
    {
      id: "uml",
      title: "6.4 Reading and drawing UML class diagrams",
      html: `
<p>UML is a communication tool, not a deliverable. You need enough of it to sketch a design on a whiteboard and to read the diagrams in the pattern catalogue.</p>

${diagram(
  `+---------------------+          +----------------------+
|      Invoice        |          |      Discount        |
+---------------------+          +----------------------+
| - items: LineItem[] |          | <<interface>>        |
+---------------------+          | + apply(total): float|
| + total(): float    |          +----------------------+
| + add(item): void   |                    ^
+---------------------+                    |
          |                    +-----------+-----------+
          | uses 1..*          |                       |
          v            +----------------+     +-----------------+
+---------------------+ | SeasonalDisc.  |     | LoyaltyDiscount |
|      LineItem       | +----------------+     +-----------------+
+---------------------+ | + apply(...)   |     | + apply(...)    |
| - price: float      | +----------------+     +-----------------+
| - quantity: int     |
+---------------------+
| + subtotal(): float |
+---------------------+`,
  "A class diagram: Invoice has many LineItems; discounts implement an interface"
)}

${table(
  ["Notation", "Meaning"],
  [
    ["<code>+</code> / <code>-</code> / <code>#</code>", "public / private / protected member"],
    ["<code>&lt;&lt;interface&gt;&gt;</code>", "a contract with no implementation"],
    ["plain line", "association: objects know each other"],
    ["line with open arrow", "directed association or dependency"],
    ["hollow triangle", "inheritance / realisation of an interface"],
    ["hollow diamond", "aggregation: a weak has-a, parts can outlive the whole"],
    ["filled diamond", "composition: a strong has-a, parts die with the whole"],
    ["<code>1</code>, <code>0..1</code>, <code>1..*</code>, <code>*</code>", "multiplicity at each end"],
  ],
  { caption: "The notation you actually need" }
)}

<h3>Relationships carry design meaning</h3>
<p>The difference between aggregation and composition is a lifecycle decision: does the invoice own its line items, or merely refer to catalogue products? Drawing the arrow forces the question, which is the reason to draw it at all.</p>

${py(
  String.raw`
class LineItem:
    def __init__(self, price, quantity):
        self.price = price
        self.quantity = quantity

    @property
    def subtotal(self):
        return self.price * self.quantity


class Invoice:
    def __init__(self, items):
        self.items = list(items)       # composition: owns its own list

    @property
    def total(self):
        return sum(item.subtotal for item in self.items)
`,
  "diagram_in_code.py"
)}

<p>In code, composition usually looks like a constructor that builds or copies its parts; aggregation looks like a reference passed in and shared. The diagram is a prompt to make that distinction explicit.</p>

<h3>Sequence diagrams, in one paragraph</h3>
<p>When behaviour matters more than structure, sketch the message order: objects across the top, time downward, arrows for calls, dashed arrows for returns. Five boxes and six arrows will expose a missing collaborator faster than a page of prose.</p>
`,
    },
    {
      id: "refactoring",
      title: "6.5 Code smells and safe refactoring",
      html: `
<p>A code smell is a surface symptom of a design problem. It is not a bug, and it does not always require action. The discipline is to name the smell, identify the force behind it, and make the smallest change that removes it while keeping tests green.</p>

${table(
  ["Smell", "What it looks like", "First move"],
  [
    ["Long method", "a function you must scroll to read", "extract named steps"],
    ["Large class", "many fields, many reasons to change", "split by responsibility"],
    ["Feature envy", "a method uses another object's data more than its own", "move the method"],
    ["Data clumps", "the same three parameters travel together", "introduce a value object"],
    ["Primitive obsession", "strings and ints standing in for concepts", "EmailAddress, Money, Sku"],
    ["Switch statements", "type checks repeated in several places", "polymorphism"],
    ["Shotgun surgery", "one change requires edits in many files", "consolidate the knowledge"],
    ["Divergent change", "one class changes for unrelated reasons", "separate the axes"],
    ["Refused bequest", "a subclass ignores inherited behaviour", "replace inheritance with composition"],
  ],
  { caption: "A working set of smells" }
)}

${definition(
  "Refactoring",
  "A change to the structure of code that does not change its observable behaviour. It is safe only when you can verify behaviour, which is why tests and refactoring belong together."
)}

<h3>A refactoring loop</h3>
<p>1. Name the smell and the smallest piece of behaviour to preserve. 2. Make a tiny structural change. 3. Run the tests. 4. Commit. 5. Repeat. Large refactors without tests are rewrites with extra risk.</p>

${py(
  String.raw`
# Before: a long method doing three jobs
def process_order(order):
    total = 0
    for item in order["items"]:
        total += item["price"] * item["quantity"]
    if order["customer"] == "loyalty":
        total *= 0.85
    tax = total * 0.08
    print(f"Order for {order['customer']}: {total + tax:.2f}")
    with open("orders.log", "a") as log:
        log.write(f"{order['customer']},{total + tax}\n")


# After: named steps, each independently testable
def order_total(items):
    return sum(item["price"] * item["quantity"] for item in items)


def apply_loyalty(total, customer):
    return total * 0.85 if customer == "loyalty" else total


def order_with_tax(order):
    total = apply_loyalty(order_total(order["items"]), order["customer"])
    return round(total * 1.08, 2)


def print_order(order):
    print(f"Order for {order['customer']}: {order_with_tax(order):.2f}")
`,
  "refactor_steps.py"
)}

<p>The refactor did not add a framework. It named three calculations that were buried in one method, which is the most common and most valuable refactor there is.</p>

${tip(
  "When not to abstract",
  "If the code is small, stable, and clear, leave it alone. Abstraction is a bet on future change; do not place that bet without evidence. A pattern applied to a problem that does not exist is just extra indirection."
)}

${pitfall(
  "Pattern fever",
  "The pattern catalogue in the next three modules is a vocabulary, not a shopping list. Most well-designed systems use a handful of patterns repeatedly, not all twenty-three. Recognise the pattern after the design works; do not start by choosing one."
)}
`,
    },
  ],
  walkthrough: {
    title: "Refactor a god-class invoice into a designed system",
    intro:
      "The single most realistic exercise in this course: a class that works but knows too much. We apply SOLID in order, keeping behaviour identical and making each step small enough to verify.",
    steps: [
      {
        title: "The starting point",
        code: String.raw`
class Invoice:
    def __init__(self, customer_email, items):
        self.customer_email = customer_email
        self.items = items          # (description, price, quantity)

    def total(self):
        subtotal = sum(price * quantity for _, price, quantity in self.items)
        if subtotal > 1000:
            subtotal *= 0.9
        return round(subtotal * 1.08, 2)

    def email(self):
        print(f"sending {self.total():.2f} to {self.customer_email}")

    def save(self):
        print("writing invoice to the database")
`,
        note:
          "Four reasons to change: pricing, tax, delivery, and persistence. The discount rule is a hidden conditional, and nothing can be tested without capturing stdout.",
      },
      {
        title: "Name the value object",
        code: String.raw`
class LineItem:
    def __init__(self, description, price, quantity):
        if price < 0 or quantity < 1:
            raise ValueError("invalid line item")
        self.description = description
        self.price = price
        self.quantity = quantity

    @property
    def subtotal(self):
        return self.price * self.quantity


class Invoice:
    def __init__(self, customer_email, items):
        self.customer_email = customer_email
        self.items = [LineItem(*item) for item in items]

    @property
    def subtotal(self):
        return sum(item.subtotal for item in self.items)
`,
        note:
          "Tuples become a type with an invariant. The invoice now owns validated line items, and <code>subtotal</code> is a property rather than a local in a long method.",
      },
      {
        title: "Extract the pricing policy (OCP + DIP)",
        code: String.raw`
class DiscountPolicy:
    def discount(self, subtotal):
        return 0.0


class BulkDiscount:
    def discount(self, subtotal):
        return subtotal * 0.10 if subtotal > 1000 else 0.0


class Invoice:
    def __init__(self, customer_email, items, discount=None):
        self.customer_email = customer_email
        self.items = [LineItem(*item) for item in items]
        self.discount = discount or DiscountPolicy()

    @property
    def total(self):
        discounted = self.subtotal - self.discount.discount(self.subtotal)
        return round(discounted * 1.08, 2)
`,
        note:
          "Pricing now varies by injecting a policy object. The invoice is closed for modification when a new discount appears, and the policy can be tested in isolation. This is the Strategy pattern, which Module 9 names formally.",
      },
      {
        title: "Separate delivery from representation",
        code: String.raw`
class InvoicePrinter:
    def render(self, invoice):
        return f"Invoice for {invoice.customer_email}: {invoice.total:.2f}"


class EmailSender:
    def send(self, address, body):
        print(f"email to {address}: {body}")


class InvoiceService:
    def __init__(self, printer, sender):
        self.printer = printer
        self.sender = sender

    def deliver(self, invoice):
        self.sender.send(invoice.customer_email, self.printer.render(invoice))
`,
        note:
          "<code>InvoiceService</code> orchestrates. It does not know how the text is produced or how email works. Each collaborator is replaceable, and the service test needs only two fakes.",
      },
      {
        title: "Sketch the result",
        diagram: true,
        code: String.raw`
InvoiceService
  +-- InvoicePrinter          (renders text)
  +-- EmailSender             (delivers text)
  +-- Invoice
        +-- LineItem 1..*     (composition)
        +-- DiscountPolicy    (strategy, injected)

Pricing rule changes  -> new DiscountPolicy, no edits to Invoice
Delivery changes      -> new sender, no edits to pricing
Presentation changes  -> new printer, no edits to either
`,
        note:
          "The diagram shows three independent axes of change. That is the test of the refactor: each likely change touches one class. The design is not more abstract for its own sake; every interface corresponds to a real variation.",
      },
    ],
  },
  exercises: [
    {
      title: "A code review: find the violations",
      prompt: `<p>Read the class below and list every SOLID violation you can justify, with the concrete change that would trigger a problem. Then propose a minimal redesign — not a rewrite.</p>
      <pre><code>class Order:
    def __init__(self, items, customer):
        self.items = items
        self.customer = customer

    def total(self):
        subtotal = 0
        for item in self.items:
            subtotal += item["price"] * item["quantity"]
        if self.customer["type"] == "loyalty":
            subtotal *= 0.85
        return subtotal

    def save(self):
        with open("orders.txt", "a") as handle:
            handle.write(str(self.total()))

    def notify(self):
        print("emailing", self.customer["email"], self.total())

    def report(self):
        return f"{self.customer['name']} owes {self.total():.2f}"</code></pre>`,
      hint: "Count the reasons to change: pricing, discount policy, persistence format, delivery channel, report format. Also consider what happens when a second customer type or a second output format arrives.",
      solution: `<p><strong>SRP:</strong> pricing, persistence, notification, and reporting are four reasons to change. <strong>OCP:</strong> the loyalty conditional must be edited for every new customer type. <strong>DIP:</strong> the file path and print channel are hard-coded, so the class cannot be tested or deployed without them. <strong>Primitive obsession:</strong> the customer dictionary is an unnamed record with no validation; a missing key fails deep inside <code>total</code>.</p>
      <p>A minimal redesign extracts <code>LineItem</code>, a <code>DiscountPolicy</code> with a loyalty implementation, an <code>OrderRepository</code> with a <code>save(order)</code> method, and a <code>Notifier</code> with <code>send(message)</code>. <code>Order</code> keeps the items and computes its own subtotal. That is four small classes rather than one large one, and every one of them can be tested alone.</p>
      <p>What not to do: introduce an abstract factory, an event bus, and a plugin registry for a program that writes one line to a text file. The violations are real; the scale of the fix should match the scale of the program.</p>`,
    },
    {
      title: "Design a parking lot in UML",
      prompt: `<p>Sketch a class diagram for a parking lot: a lot has levels, each level has spots, vehicles occupy spots, and tickets record entry and exit. Include multiplicities, at least one interface, and one composition relationship. Then answer: where does the fee calculation belong, and why?</p>`,
      hint: "Model Vehicle as an abstract role or interface; Car, Motorcycle, and Truck implement it. Ticket should not compute fees itself if pricing varies; give it a FeePolicy collaborator.",
      solution: `${diagram(
        `        +----------------+          +------------------+
        |   ParkingLot   |          |     FeePolicy    |
        +----------------+          +------------------+
        | - levels       |          | <<interface>>    |
        +----------------+          | + fee(ticket)    |
        | + park(vehicle)|          +------------------+
        | + exit(ticket) |                   ^
        +----------------+                   |
                | 1                    +------+------+
                v                      |             |
        +----------------+      HourlyPolicy   FlatRatePolicy
        |     Level      |
        +----------------+
        | - spots        |
        +----------------+
                | 1..*
                v
        +----------------+  1    0..1  +----------------+
        |     Spot       |<------------>|    Vehicle     |
        +----------------+               +----------------+
        | - size         |               | <<interface>>  |
        +----------------+               +----------------+
        | + fits(vehicle)|                       ^
        +----------------+              +--------+--------+
                                        |        |        |
                                       Car   Motorcycle  Truck

        +----------------+   1    1   +----------------+
        |     Ticket     |----------->|    Vehicle     |
        +----------------+             +----------------+
        | - entry, exit  |
        | - spot         |
        +----------------+
                |
                | uses
                v
          FeePolicy (injected)`,
        "Parking lot — a defensible sketch"
      )}
      <p><strong>Composition:</strong> a ParkingLot owns its Levels, and a Level owns its Spots (filled diamonds). <strong>Aggregation:</strong> a Ticket refers to a Vehicle, which outlives the ticket. <strong>Interface:</strong> Vehicle, so Spot can ask <code>vehicle.size</code> without switching on type.</p>
      <p>Fee calculation belongs to a <code>FeePolicy</code> collaborator, not to Ticket. Fees vary by duration, vehicle type, day of week, and promotions; putting that in Ticket makes every new rule a change to the core entity. The Ticket holds the facts (entry, exit, spot, vehicle); the policy holds the pricing decision. This is Strategy, and it also keeps the domain entity stable.</p>`,
    },
    {
      title: "Invert a dependency",
      prompt: `<p>Refactor this class so its policy can be tested without a network, and so the delivery mechanism can change without editing the class. Show the production wiring and a fake used in a test.</p>
      <pre><code>import smtplib

class PasswordReset:
    def send(self, address, token):
        server = smtplib.SMTP("smtp.example.com", 587)
        server.starttls()
        server.login("noreply@example.com", "secret")
        server.sendmail("noreply@example.com", address, f"Reset token: {token}")</code></pre>`,
      hint: "Depend on a Notifier protocol with send(address, message). Move SMTP construction to an adapter created at the edge.",
      solution: `${py(
        String.raw`
from typing import Protocol


class Notifier(Protocol):
    def send(self, address: str, message: str) -> None:
        ...


class PasswordReset:
    def __init__(self, notifier: Notifier):
        self.notifier = notifier

    def request(self, address, token):
        if not token:
            raise ValueError("token is required")
        self.notifier.send(address, f"Reset token: {token}")


class RecordingNotifier:
    def __init__(self):
        self.sent = []

    def send(self, address, message):
        self.sent.append((address, message))


fake = RecordingNotifier()
PasswordReset(fake).request("ada@example.edu", "abc123")
assert fake.sent == [("ada@example.edu", "Reset token: abc123")]
print("policy tested without a network")
`,
        "inverted.py"
      )}
      <p>Production wiring constructs an <code>SmtpNotifier</code> (the adapter) once, in <code>main()</code>, and passes it in. The policy now depends on a role rather than on <code>smtplib</code>. This is Dependency Inversion and the Adapter pattern working together, which is exactly how Module 8 begins.</p>`,
    },
  ],
  quiz: [
    {
      q: "A class that reads a CSV, computes tax, prints a report, and writes to a database most clearly violates:",
      options: ["Liskov Substitution", "Single Responsibility", "Interface Segregation", "The Law of Demeter"],
      answer: 1,
      why: "Four independent reasons to change live in one class. SRP asks for one reason to change per class, which usually means separating policy, presentation, and persistence.",
    },
    {
      q: "Adding a new customer type requires editing a five-branch if/elif chain. Which principle is most directly violated?",
      options: ["Open/Closed", "Liskov Substitution", "Dependency Inversion", "KISS"],
      answer: 0,
      why: "The code is not closed to modification for a new variant. Polymorphism or a registry lets new types be added without editing existing dispatch logic.",
    },
    {
      q: "What does the Dependency Inversion Principle primarily change?",
      options: [
        "It removes all dependencies between classes.",
        "High-level policy depends on abstractions rather than concrete low-level details.",
        "It requires every class to have an interface with one method.",
        "It replaces inheritance with composition everywhere.",
      ],
      answer: 1,
      why: "Both policy and detail depend on an abstraction, usually injected at the edge. Dependencies still exist; their direction is inverted.",
    },
    {
      q: "In UML, what does a filled diamond at the end of an association indicate?",
      options: ["Inheritance", "Aggregation", "Composition — the part's lifecycle is owned by the whole", "A dependency"],
      answer: 2,
      why: "A filled diamond marks composition (strong ownership). A hollow diamond marks aggregation, where parts can exist independently.",
    },
    {
      q: "When is duplication preferable to a shared abstraction?",
      options: [
        "Never; DRY is absolute.",
        "When the duplicated code represents different knowledge that will evolve separately.",
        "When the code is longer than ten lines.",
        "Only in tests.",
      ],
      answer: 1,
      why: "DRY is about one authoritative representation of a rule, not textual similarity. Sharing unrelated code couples things that should change independently.",
    },
  ],
};
