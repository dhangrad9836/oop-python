import { py, out, note, tip, warn, pitfall, definition, table, patternCard } from "../../lib/format.js";

export default {
  id: "m09",
  number: 9,
  track: "Patterns",
  kicker: "Gang of Four · Behavioural",
  title: "Behavioural Patterns: Responsibility to Visitor",
  summary:
    "The eleven behavioural patterns are about algorithms, control flow, and who is responsible for what. Some encapsulate a request or an algorithm as an object; others redistribute communication so that objects stop knowing too much about each other. This is the largest and most useful group in the catalogue.",
  minutes: 110,
  outcomes: [
    "Explain the difference between encapsulating a request and distributing communication among objects.",
    "Implement Chain of Responsibility, Command, Interpreter, Iterator, Mediator, Memento, Observer, State, Strategy, Template Method, and Visitor in Python.",
    "Distinguish State from Strategy by asking who controls the transition between behaviours.",
    "Recognise where a first-class function, a generator, or a closure expresses a behavioural pattern more simply than a class hierarchy.",
    "Justify a behavioural pattern by naming the responsibility it isolates and the coupling it removes.",
  ],
  sections: [
    {
      id: "behavioural-intro",
      title: "9.1 Algorithms and the assignment of responsibility",
      html: `
<p>Creational patterns decide how objects arrive; structural patterns decide how they are composed. Behavioural patterns decide what happens when they collaborate. The Gang of Four describe this group as being concerned with <em>algorithms and the assignment of responsibilities between objects</em>.</p>

<p>That description hides two rather different concerns, and keeping them apart is the key to reading this module.</p>

${definition(
  "Encapsulating behaviour",
  "Turning a request, an algorithm, or a state transition into an object that can be stored, passed, queued, undone, or replaced. Command, Strategy, State, Visitor, and Interpreter all do this in different ways."
)}

${definition(
  "Distributing communication",
  "Changing the shape of the connections between objects so that no participant needs to know the whole network. Chain of Responsibility, Mediator, and Observer all remove direct links between collaborators."
)}

<p>A third group is about traversal and reuse of an algorithm's skeleton: Iterator and Template Method. Together the eleven patterns cover most of the ways objects can share work without turning into a ball of mutual references.</p>

${table(
  ["Pattern", "What it encapsulates or changes", "Typical trigger"],
  [
    ["Chain of Responsibility", "Who handles a request, and in what order", "Several possible handlers; the sender should not choose"],
    ["Command", "A request as an object", "Undo, queues, macros, audit logs"],
    ["Interpreter", "The grammar of a small language", "Rules or expressions that users configure"],
    ["Iterator", "Traversal of a collection", "Expose elements without exposing structure"],
    ["Mediator", "The communication between colleagues", "Many-to-many chatter becomes unmaintainable"],
    ["Memento", "A snapshot of state", "Undo, checkpoints, transactional rollback"],
    ["Observer", "A one-to-many dependency", "Many parties react to one event"],
    ["State", "Behaviour that changes with internal state", "Explicit lifecycle with legal transitions"],
    ["Strategy", "One interchangeable algorithm", "Pricing, formatting, routing, compression"],
    ["Template Method", "The fixed skeleton of an algorithm", "Steps vary, order does not"],
    ["Visitor", "An operation over a type hierarchy", "Many operations, stable element types"],
  ],
  { caption: "The behavioural catalogue at a glance" }
)}

${note(
  "Patterns overlap on purpose",
  "Command with one receiver is Strategy applied to requests. State is Strategy where the object switches strategies itself. Template Method is inheritance-based Strategy. The differences are in intent and in who controls the variation, not in the class diagrams."
)}

<p>Read each pattern below with two questions in mind: what varies, and who decides? The answers separate the patterns that otherwise look identical.</p>
`,
    },
    {
      id: "chain",
      title: "9.2 Chain of Responsibility",
      html: patternCard({
        name: "Chain of Responsibility",
        category: "Behavioural",
        aka: "Chain of Command",
        intent:
          "Avoid coupling the sender of a request to its receiver by giving more than one object a chance to handle it. Handlers are linked in a chain; the request travels along the chain until someone handles it or the chain ends.",
        when: [
          "Several objects may handle a request, and the right one is not known in advance.",
          "The set of handlers should be configurable at runtime.",
          "You want to avoid a large conditional that dispatches on request type or amount.",
        ],
        participants: [
          "<strong>Handler</strong>: declares <code>handle</code> and holds a reference to the next handler.",
          "<strong>ConcreteHandler</strong>: handles what it can, otherwise delegates.",
          "<strong>Client</strong>: sends the request to the first handler only.",
        ],
        code: String.raw`
from abc import ABC, abstractmethod
from dataclasses import dataclass


@dataclass
class Expense:
    description: str
    amount: float


class Approver(ABC):
    def __init__(self, limit):
        self.limit = limit
        self.next_approver = None

    def set_next(self, approver):
        self.next_approver = approver
        return approver

    def handle(self, request):
        if request.amount <= self.limit:
            return f"{type(self).__name__} approved {request.description}"
        if self.next_approver is None:
            return f"no approver available for {request.description}"
        return self.next_approver.handle(request)


class TeamLead(Approver):
    pass


class Manager(Approver):
    pass


class Director(Approver):
    pass


team = TeamLead(1000)
manager = Manager(5000)
director = Director(20000)
team.set_next(manager).set_next(director)

print(team.handle(Expense("keyboard", 120)))
print(team.handle(Expense("laptop", 4200)))
print(team.handle(Expense("conference", 15000)))
print(team.handle(Expense("office refit", 40000)))
`,
        codeCaption: "approval_chain.py",
        tradeoffs:
          "The sender loses certainty: a request may be handled by anyone, or by no one. Make the end of the chain explicit — either a catch-all handler or a documented failure return. In Python, a list of callables checked in order often expresses the same policy without the linked-list plumbing.",
        usedIn: "The validation sequence in the capstone's import pipeline is a chain of small validators.",
      }),
    },
    {
      id: "command",
      title: "9.3 Command",
      html: patternCard({
        name: "Command",
        category: "Behavioural",
        aka: "Action, Transaction",
        intent:
          "Encapsulate a request as an object, thereby letting you parameterise clients with different requests, queue or log requests, and support undoable operations. The invoker knows only the command interface, not the receiver or the work.",
        when: [
          "Operations need undo, redo, macros, or an audit trail.",
          "Requests must be queued, scheduled, or executed later.",
          "The object that triggers an operation should not know how it is performed.",
        ],
        participants: [
          "<strong>Command</strong>: declares <code>execute</code> and often <code>undo</code>.",
          "<strong>ConcreteCommand</strong>: binds a receiver and an action.",
          "<strong>Receiver</strong>: the object that performs the actual work (the document).",
          "<strong>Invoker</strong>: stores and triggers commands (a history or a button).",
        ],
        code: String.raw`
from abc import ABC, abstractmethod


class Document:
    def __init__(self):
        self.text = ""

    def insert(self, text):
        self.text += text

    def remove_last(self, count):
        self.text = self.text[:-count]


class Command(ABC):
    @abstractmethod
    def execute(self):
        ...

    @abstractmethod
    def undo(self):
        ...


class InsertText(Command):
    def __init__(self, document, text):
        if not text:
            raise ValueError("text is required")
        self.document = document
        self.text = text

    def execute(self):
        self.document.insert(self.text)

    def undo(self):
        self.document.remove_last(len(self.text))


class History:
    def __init__(self):
        self._done = []

    def run(self, command):
        command.execute()
        self._done.append(command)

    def undo(self):
        if self._done:
            self._done.pop().undo()


document = Document()
history = History()
history.run(InsertText(document, "hello"))
history.run(InsertText(document, " world"))
print(document.text)
history.undo()
print(document.text)
`,
        codeCaption: "command.py",
        tradeoffs:
          "Every command is a class, so a system with dozens of tiny operations gains dozens of files unless they share a base. Undo is only as correct as the reverse operation; complex edits are better undone by restoring a snapshot. In Python, an object with <code>__call__</code>, or a small closure plus an undo closure, is often enough.",
        usedIn: "The editor walkthrough stores edit commands on a history stack and undoes them in order.",
      }),
    },
    {
      id: "interpreter",
      title: "9.4 Interpreter",
      html: patternCard({
        name: "Interpreter",
        category: "Behavioural",
        aka: "Little Language",
        intent:
          "Given a language, define a representation for its grammar along with an interpreter that uses the representation to evaluate sentences in the language. Each grammar rule becomes a class, and a composite expression tree evaluates itself against a context.",
        when: [
          "The domain has a small, stable grammar — rules, filters, arithmetic, query expressions.",
          "You want expressions to be composed and evaluated without a full parser generator.",
          "The grammar is simple enough that a class per rule stays readable.",
        ],
        participants: [
          "<strong>AbstractExpression</strong>: declares <code>evaluate(context)</code>.",
          "<strong>TerminalExpression</strong>: literals and variables.",
          "<strong>NonterminalExpression</strong>: composition of subexpressions (Add, Multiply).",
          "<strong>Context</strong>: the variable bindings or state used during evaluation.",
        ],
        code: String.raw`
from abc import ABC, abstractmethod


class Expression(ABC):
    @abstractmethod
    def evaluate(self, context):
        ...


class Number(Expression):
    def __init__(self, value):
        self.value = value

    def evaluate(self, context):
        return self.value


class Variable(Expression):
    def __init__(self, name):
        self.name = name

    def evaluate(self, context):
        if self.name not in context:
            raise KeyError(f"unbound variable: {self.name}")
        return context[self.name]


class Add(Expression):
    def __init__(self, left, right):
        self.left = left
        self.right = right

    def evaluate(self, context):
        return self.left.evaluate(context) + self.right.evaluate(context)


class Multiply(Expression):
    def __init__(self, left, right):
        self.left = left
        self.right = right

    def evaluate(self, context):
        return self.left.evaluate(context) * self.right.evaluate(context)


expression = Add(Number(3), Multiply(Variable("x"), Number(4)))
print(expression.evaluate({"x": 5}))
print(Add(Number(1), Number(2)).evaluate({}))
`,
        codeCaption: "interpreter.py",
        tradeoffs:
          "A class per grammar rule is easy to extend but slow for large inputs and cumbersome for a rich grammar. Parsing is a separate problem: this pattern starts after the expression tree exists. For anything beyond a small rule language, a parser library or Python's own <code>ast</code> module is a better foundation.",
        usedIn: "The capstone's loan-eligibility rules are expressions evaluated against a member record.",
      }),
    },
    {
      id: "iterator",
      title: "9.5 Iterator",
      html: patternCard({
        name: "Iterator",
        category: "Behavioural",
        aka: "Cursor",
        intent:
          "Provide a way to access the elements of an aggregate object sequentially without exposing its underlying representation. Traversal becomes an object or generator with its own state, independent of the collection.",
        when: [
          "A collection has a complex internal structure but callers need its elements.",
          "Several traversals must be active at once, each with its own position.",
          "You want one traversal algorithm to work across different collections.",
        ],
        participants: [
          "<strong>Iterable</strong>: returns a fresh iterator (<code>__iter__</code>).",
          "<strong>Iterator</strong>: tracks position and produces values (<code>__next__</code>).",
          "<strong>Client</strong>: consumes values with <code>for</code>, <code>next</code>, or a comprehension.",
        ],
        code: String.raw`
class Shelf:
    def __init__(self, books):
        self._books = list(books)

    def __iter__(self):
        for book in self._books:
            yield book


class Library:
    def __init__(self, shelves):
        self._shelves = list(shelves)

    def __iter__(self):
        for shelf in self._shelves:
            yield from shelf


library = Library([Shelf(["OOP", "Algorithms"]), Shelf(["Databases"])])
print(list(library))
print([title for title in library if title.startswith("O")])
`,
        codeCaption: "iterator.py",
        tradeoffs:
          "Generators implement this pattern with almost no ceremony; a hand-written iterator class is rarely needed. The trap is assuming an iterator is reusable: once exhausted it stays exhausted, so return a fresh one from <code>__iter__</code>. Never mutate the underlying collection during traversal unless the iterator explicitly supports it.",
        usedIn: "The catalogue and the capstone's repository return generators so large result sets stream.",
      }),
    },
    {
      id: "mediator",
      title: "9.6 Mediator",
      html: patternCard({
        name: "Mediator",
        category: "Behavioural",
        aka: "Hub",
        intent:
          "Define an object that encapsulates how a set of objects interact. Colleagues communicate through the mediator instead of referring to each other, which turns a many-to-many web of references into a one-to-many relationship with a central hub.",
        when: [
          "Many objects communicate in complex but well-defined ways.",
          "Reusing an object is hard because it refers to and is referred to by many others.",
          "You want communication policy in one place rather than distributed across colleagues.",
        ],
        participants: [
          "<strong>Mediator</strong>: defines the communication interface (<code>ChatRoom</code>).",
          "<strong>ConcreteMediator</strong>: coordinates colleagues and routing rules.",
          "<strong>Colleague</strong>: knows its mediator and communicates through it, not directly.",
        ],
        code: String.raw`
class ChatRoom:
    def __init__(self):
        self._members = []

    def join(self, member):
        self._members.append(member)
        member.room = self

    def broadcast(self, sender, message):
        recipients = [member for member in self._members if member is not sender]
        for member in recipients:
            member.receive(sender.name, message)


class Member:
    def __init__(self, name):
        self.name = name
        self.room = None

    def say(self, message):
        if self.room is None:
            raise ValueError("not in a room")
        self.room.broadcast(self, message)

    def receive(self, sender, message):
        print(f"{self.name} received from {sender}: {message}")


room = ChatRoom()
ada = Member("Ada")
grace = Member("Grace")
room.join(ada)
room.join(grace)
ada.say("the build is green")
`,
        codeCaption: "chat_room.py",
        tradeoffs:
          "The mediator can become a god object that knows every interaction rule. Keep it a router or a policy object, not a place for all business logic. In Python, an event bus or pub/sub hub is the usual lightweight version; the observer pattern is the special case where the mediator only broadcasts.",
        usedIn: "The user interface in the capstone routes all panel-to-panel updates through one controller.",
      }),
    },
    {
      id: "memento",
      title: "9.7 Memento",
      html: patternCard({
        name: "Memento",
        category: "Behavioural",
        aka: "Snapshot, Token",
        intent:
          "Without violating encapsulation, capture and externalise an object's internal state so that it can be restored later. The originator creates and consumes the snapshot; the caretaker only stores it and never inspects it.",
        when: [
          "Undo, rollback, or checkpoints are required.",
          "The state to save is private and should not be exposed through getters.",
          "A transaction must be able to restore the previous consistent state.",
        ],
        participants: [
          "<strong>Originator</strong>: creates and restores snapshots (<code>Editor</code>).",
          "<strong>Memento</strong>: an opaque record of state (<code>Snapshot</code>).",
          "<strong>Caretaker</strong>: keeps snapshots without reading them (the history list).",
        ],
        code: String.raw`
from dataclasses import dataclass


@dataclass(frozen=True)
class Snapshot:
    text: str
    cursor: int


class Editor:
    def __init__(self):
        self.text = ""
        self.cursor = 0

    def write(self, text):
        self.text = self.text[: self.cursor] + text + self.text[self.cursor :]
        self.cursor += len(text)

    def save(self):
        return Snapshot(self.text, self.cursor)

    def restore(self, snapshot):
        self.text = snapshot.text
        self.cursor = snapshot.cursor


editor = Editor()
history = []
editor.write("hello")
history.append(editor.save())
editor.write(" world")

print(editor.text)
editor.restore(history.pop())
print(editor.text)
`,
        codeCaption: "memento.py",
        tradeoffs:
          "Snapshots cost memory; a full copy per keystroke is wasteful. Use commands with inverse operations for small edits and snapshots at meaningful checkpoints. Keeping the memento opaque matters: if the caretaker starts reading fields, encapsulation has already leaked. <code>frozen=True</code> dataclasses make good mementos because they cannot be edited after capture.",
        usedIn: "The editor walkthrough captures a snapshot before every command so undo restores both text and cursor.",
      }),
    },
    {
      id: "observer",
      title: "9.8 Observer",
      html: patternCard({
        name: "Observer",
        category: "Behavioural",
        aka: "Publish-Subscribe, Listener",
        intent:
          "Define a one-to-many dependency between objects so that when one object changes state, all its dependents are notified and updated automatically. The subject knows only that observers have an update method; observers can be added and removed at runtime.",
        when: [
          "One change must trigger reactions in an unknown number of objects.",
          "The subject should not be coupled to the concrete classes that react.",
          "The set of listeners changes at runtime — plugins, views, audit hooks.",
        ],
        participants: [
          "<strong>Subject</strong>: keeps subscribers and notifies them.",
          "<strong>Observer</strong>: the callback or interface invoked on change.",
          "<strong>ConcreteObserver</strong>: reacts to the event (email, audit, UI refresh).",
        ],
        code: String.raw`
class EventBus:
    def __init__(self):
        self._subscribers = {}

    def subscribe(self, event, handler):
        self._subscribers.setdefault(event, []).append(handler)

    def publish(self, event, payload):
        for handler in list(self._subscribers.get(event, [])):
            handler(payload)


bus = EventBus()
bus.subscribe("order_placed", lambda order: print("email:", order))
bus.subscribe("order_placed", lambda order: print("audit:", order))
bus.publish("order_placed", "ORD-14")
`,
        codeCaption: "observer.py",
        tradeoffs:
          "Notification order is unspecified, one failing observer can break the rest unless errors are isolated, and long-lived subjects can retain dead observers. On the other side, the subject stays independent of every reaction. In Python, callbacks are the norm; weak references or explicit unsubscribe methods prevent leaks in long-running programs.",
        usedIn: "The editor walkthrough notifies an autosave observer after every edit; the capstone uses an event bus for loan notifications.",
      }),
    },
    {
      id: "state",
      title: "9.9 State",
      html: patternCard({
        name: "State",
        category: "Behavioural",
        aka: "Objects for States",
        intent:
          "Allow an object to alter its behaviour when its internal state changes. The object appears to change class: each state is a separate object implementing the same interface, and the context delegates requests to its current state.",
        when: [
          "An object's behaviour depends on a finite state and changes at runtime.",
          "Transitions are explicit and must be validated.",
          "Conditionals on a status field appear throughout the class.",
        ],
        participants: [
          "<strong>Context</strong>: holds the current state and delegates to it (<code>Order</code>).",
          "<strong>State</strong>: declares the state-dependent operations.",
          "<strong>ConcreteState</strong>: implements behaviour and decides the next state.",
        ],
        code: String.raw`
from abc import ABC, abstractmethod


class OrderState(ABC):
    @abstractmethod
    def pay(self, order):
        ...

    @abstractmethod
    def ship(self, order):
        ...


class Pending(OrderState):
    def pay(self, order):
        print("payment accepted")
        order.state = Paid()

    def ship(self, order):
        raise ValueError("cannot ship before payment")


class Paid(OrderState):
    def pay(self, order):
        raise ValueError("already paid")

    def ship(self, order):
        print("shipped")
        order.state = Shipped()


class Shipped(OrderState):
    def pay(self, order):
        raise ValueError("already paid")

    def ship(self, order):
        raise ValueError("already shipped")


class Order:
    def __init__(self):
        self.state = Pending()

    def pay(self):
        self.state.pay(self)

    def ship(self):
        self.state.ship(self)


order = Order()
order.pay()
order.ship()
try:
    order.ship()
except ValueError as error:
    print("error:", error)
`,
        codeCaption: "order_state.py",
        tradeoffs:
          "One class per state is a lot of classes for a small machine, but it makes illegal transitions explicit and local. For two states and one rule, a boolean is clearer. The context must expose a safe way to transition; otherwise states can be bypassed. Transitions belong in the states or in a dedicated transition table, not scattered across callers.",
        usedIn: "The capstone's Loan moves through Requested, Approved, Active, Returned, and Overdue, with each state refusing illegal operations.",
      }),
    },
    {
      id: "strategy",
      title: "9.10 Strategy",
      html: patternCard({
        name: "Strategy",
        category: "Behavioural",
        aka: "Policy",
        intent:
          "Define a family of algorithms, encapsulate each one, and make them interchangeable. The context delegates to a strategy object, so the algorithm can vary independently of the clients that use it.",
        when: [
          "Several algorithms solve the same problem and the choice is made at runtime.",
          "A class contains a conditional that selects among variants of one behaviour.",
          "Variants must be testable and replaceable without touching the context.",
        ],
        participants: [
          "<strong>Strategy</strong>: the common operation (<code>cost</code>).",
          "<strong>ConcreteStrategy</strong>: one algorithm (<code>FlatRate</code>, <code>ByWeight</code>).",
          "<strong>Context</strong>: holds a strategy and delegates to it.",
        ],
        code: String.raw`
from typing import Protocol


class ShippingStrategy(Protocol):
    def cost(self, weight_kg: float) -> float:
        ...


class FlatRate:
    def cost(self, weight_kg):
        return 5.0


class ByWeight:
    def cost(self, weight_kg):
        return round(2.0 + weight_kg * 1.5, 2)


class Express:
    def cost(self, weight_kg):
        return round(12.0 + weight_kg * 2.5, 2)


def quote(weight_kg, strategy):
    return strategy.cost(weight_kg)


print(quote(4, FlatRate()))
print(quote(4, ByWeight()))
print(quote(4, Express()))
`,
        codeCaption: "shipping_strategy.py",
        tradeoffs:
          "A strategy adds an object and a lookup indirection, and the caller must know which one to pass. In Python a function is a perfectly good strategy, which removes most of the ceremony. Do not use it for one algorithm that never varies; a conditional is then the honest design. Strategy does not decide its own successor, which is exactly what separates it from State.",
        usedIn: "The capstone selects a fine policy and a loan policy at checkout and keeps them swappable.",
      }),
    },
    {
      id: "template-method",
      title: "9.11 Template Method",
      html: patternCard({
        name: "Template Method",
        category: "Behavioural",
        aka: "Hook Method",
        intent:
          "Define the skeleton of an algorithm in an operation, deferring some steps to subclasses. The template method fixes the order of execution, while abstract or hook methods let subclasses supply the varying parts.",
        when: [
          "Several algorithms share the same sequence of steps but differ in details.",
          "The order of steps is an invariant that subclasses must not change.",
          "You want to provide sensible default hooks without forcing overrides.",
        ],
        participants: [
          "<strong>AbstractClass</strong>: defines the template method and abstract steps.",
          "<strong>ConcreteClass</strong>: implements the steps, not the sequence.",
        ],
        code: String.raw`
from abc import ABC, abstractmethod


class DataImporter(ABC):
    def run(self, raw):
        rows = self.parse(raw)
        cleaned = [self.normalise(row) for row in rows]
        return self.load(cleaned)

    @abstractmethod
    def parse(self, raw):
        ...

    @abstractmethod
    def normalise(self, row):
        ...

    def load(self, rows):
        print(f"loading {len(rows)} rows")
        return rows


class CsvImporter(DataImporter):
    def parse(self, raw):
        lines = [line.split(",") for line in raw.strip().splitlines()]
        return [dict(zip(lines[0], values)) for values in lines[1:]]

    def normalise(self, row):
        return {"name": row["name"].strip().title(), "score": int(row["score"])}


raw = "name,score\n ada ,91\n grace ,88"
print(CsvImporter().run(raw))
`,
        codeCaption: "template_method.py",
        tradeoffs:
          "Template Method uses inheritance, so subclasses are coupled to the base class and cannot compose several templates. Prefer composition when the steps vary independently or must be tested in isolation. Keep the base class small and make hooks explicit; a template with ten abstract methods is not an algorithm skeleton, it is an unfinished class.",
        usedIn: "The capstone's import pipeline uses a template with parse, validate, and persist steps.",
      }),
    },
    {
      id: "visitor",
      title: "9.12 Visitor",
      html: patternCard({
        name: "Visitor",
        category: "Behavioural",
        aka: "Double Dispatch",
        intent:
          "Represent an operation to be performed on the elements of an object structure. Visitor lets you define a new operation without changing the classes of the elements on which it operates, at the cost of making it harder to add new element types.",
        when: [
          "Many unrelated operations must be applied to a stable set of element types.",
          "The element hierarchy changes rarely, but new operations appear often.",
          "You want to keep algorithms out of data classes that should stay simple.",
        ],
        participants: [
          "<strong>Element</strong>: declares <code>accept(visitor)</code>.",
          "<strong>ConcreteElement</strong>: calls the matching visitor method (<code>visit_heading</code>).",
          "<strong>Visitor</strong>: declares one visit method per element type.",
          "<strong>ConcreteVisitor</strong>: implements one operation across the hierarchy.",
        ],
        code: String.raw`
from abc import ABC, abstractmethod


class Node(ABC):
    @abstractmethod
    def accept(self, visitor):
        ...


class Heading(Node):
    def __init__(self, text):
        self.text = text

    def accept(self, visitor):
        return visitor.visit_heading(self)


class Paragraph(Node):
    def __init__(self, text):
        self.text = text

    def accept(self, visitor):
        return visitor.visit_paragraph(self)


class Document:
    def __init__(self, nodes):
        self.nodes = nodes

    def accept(self, visitor):
        return "\n".join(node.accept(visitor) for node in self.nodes)


class HtmlVisitor:
    def visit_heading(self, node):
        return f"<h2>{node.text}</h2>"

    def visit_paragraph(self, node):
        return f"<p>{node.text}</p>"


class MarkdownVisitor:
    def visit_heading(self, node):
        return f"## {node.text}"

    def visit_paragraph(self, node):
        return node.text


document = Document([Heading("Intro"), Paragraph("Hello")])
print(document.accept(HtmlVisitor()))
print(document.accept(MarkdownVisitor()))
`,
        codeCaption: "visitor.py",
        tradeoffs:
          "Visitor inverts the usual extension axis: adding an operation is easy, adding an element type requires editing every visitor. That is the trade to state explicitly. Python's <code>functools.singledispatch</code> and pattern matching can provide visitor-like dispatch with less ceremony, but the double-dispatch structure is still the clearest when the set of element types is genuinely stable.",
        usedIn: "The capstone exports loans as HTML, CSV, and a plain-text summary using separate visitors.",
      }),
    },
    {
      id: "choosing-behavioural",
      title: "9.13 Choosing a behavioural pattern",
      html: `
${table(
  ["Situation", "Reach for", "Why"],
  [
    ["A request has several possible handlers", "Chain of Responsibility", "The sender stays ignorant of the handler"],
    ["Operations need undo, queueing, or logging", "Command", "The request becomes a first-class object"],
    ["A small configurable rule language", "Interpreter", "The grammar is the code"],
    ["Complex internals, simple traversal", "Iterator", "Position lives outside the collection"],
    ["Many objects talk to many others", "Mediator", "Communication policy in one hub"],
    ["Undo or rollback of private state", "Memento", "Snapshot without breaking encapsulation"],
    ["One event, many reactions", "Observer", "One-to-many notification, no concrete coupling"],
    ["Lifecycle with legal transitions", "State", "Illegal operations refused locally"],
    ["Interchangeable algorithms", "Strategy", "The caller chooses the policy"],
    ["Fixed steps, varying details", "Template Method", "Order is invariant, steps are hooks"],
    ["Many operations over stable types", "Visitor", "Operations live outside the elements"],
  ]
)}

<h3>State versus Strategy</h3>
<p>The two are structurally almost identical: a context holds a behaviour object and delegates to it. The difference is <em>who chooses</em> the behaviour and <em>whether it changes itself</em>.</p>

${table(
  ["Question", "State", "Strategy"],
  [
    ["Who selects the behaviour?", "The current state, on transition", "The client or composition root"],
    ["Does the behaviour change at runtime?", "Yes, as a consequence of operations", "Only when the client replaces it"],
    ["Do the variants know each other?", "Often: a state names its successor", "No: strategies are independent"],
    ["Is the set finite and lifecycle-bound?", "Typically yes", "Open-ended"],
    ["Typical example", "Order or loan lifecycle", "Shipping cost, tax, compression"],
  ]
)}

${tip(
  "If the object changes its own behaviour, it is State",
  "Strategy is chosen from outside and stays put. State is chosen from inside and moves the object through a lifecycle. This one question resolves most of the confusion between them."
)}

<h3>Python-specific notes</h3>
<p><strong>Strategy without classes.</strong> A function is an object with one method. If a strategy needs no state, pass a function. If it needs configuration, a small callable object or <code>functools.partial</code> is enough.</p>

${py(
  String.raw`
def quote(weight_kg, pricing):
    return pricing(weight_kg)


def express(weight_kg):
    return round(12.0 + weight_kg * 2.5, 2)


print(quote(4, express))
`,
  "strategy_as_function.py"
)}

${out(`
22.0
`)}

<p><strong>Iterator without classes.</strong> A generator function implements the protocol; <code>yield from</code> delegates to nested iterables. This is the pattern's intent with almost no code.</p>

<p><strong>Command without classes.</strong> An object with <code>__call__</code> can hold state and be invoked like a function. A pair of closures — do and undo — is the lightest possible command, though a class is clearer once commands need names, serialisation, or logging.</p>

${py(
  String.raw`
class Multiplier:
    def __init__(self, factor):
        self.factor = factor

    def __call__(self, value):
        return value * self.factor


apply_double = Multiplier(2)
print(apply_double(21))
print(callable(apply_double))
`,
  "callable_command.py"
)}

${out(`
42
True
`)}

${warn(
  "Do not replace every pattern with a function",
  "The lighter form is better only when it preserves the property you need. If the requirement is undo, serialisation, or dynamic registration, keep the object. If it is one interchangeable calculation, the function wins."
)}
`,
    },
  ],
  walkthrough: {
    title: "A text editor, built in five steps",
    intro:
      "Four behavioural patterns meet in one small program: Command for edits, Memento for undo, State for editing modes, and Observer for autosave. Build it in order and watch each pattern remove a specific weakness.",
    steps: [
      {
        title: "The naive editor: undo the whole text",
        code: String.raw`
class Editor:
    def __init__(self):
        self.text = ""
        self.history = []

    def write(self, text):
        self.history.append(self.text)
        self.text += text

    def undo(self):
        if self.history:
            self.text = self.history.pop()


editor = Editor()
editor.write("hello")
editor.write(" world")
print(editor.text)
editor.undo()
print(editor.text)
`,
        note:
          "This works for appending and nothing else. It cannot restore the cursor, it stores the entire document per keystroke, and every operation must be undone by replaying text. The history is also entangled with the editor.",
      },
      {
        title: "Command: make the edit an object",
        code: String.raw`
class InsertCommand:
    def __init__(self, editor, text):
        if not text:
            raise ValueError("text is required")
        self.editor = editor
        self.text = text

    def execute(self):
        self.editor.text += self.text

    def undo(self):
        self.editor.text = self.editor.text[:-len(self.text)]


class History:
    def __init__(self):
        self._done = []

    def run(self, command):
        command.execute()
        self._done.append(command)

    def undo(self):
        if self._done:
            self._done.pop().undo()
`,
        note:
          "The invoker no longer knows what an edit is. Commands can be queued, logged, or grouped into a macro. The undo lives with the operation, which is where the knowledge of how to reverse it belongs.",
      },
      {
        title: "Memento: restore text and cursor together",
        code: String.raw`
from dataclasses import dataclass


@dataclass(frozen=True)
class Snapshot:
    text: str
    cursor: int


class Editor:
    def __init__(self):
        self.text = ""
        self.cursor = 0

    def save(self):
        return Snapshot(self.text, self.cursor)

    def restore(self, snapshot):
        self.text = snapshot.text
        self.cursor = snapshot.cursor
`,
        note:
          "Inserting in the middle cannot be undone by trimming the tail; the cursor and the surrounding text matter. A snapshot restores both without exposing the editor's fields to the history list, which remains a dumb caretaker.",
      },
      {
        title: "State: editing modes change the behaviour",
        code: String.raw`
class InsertMode:
    name = "insert"

    def apply(self, editor, text):
        editor.text = editor.text[: editor.cursor] + text + editor.text[editor.cursor :]
        editor.cursor += len(text)


class AppendMode:
    name = "append"

    def apply(self, editor, text):
        editor.text += text
        editor.cursor = len(editor.text)


class Editor:
    def __init__(self):
        self.text = ""
        self.cursor = 0
        self.mode = InsertMode()

    def type(self, text):
        self.mode.apply(self, text)


editor = Editor()
editor.type("hello")
editor.mode = AppendMode()
editor.cursor = 0
editor.type(" world")
print(editor.text)
`,
        note:
          "The editor delegates how text is applied to a mode object. Insert writes at the cursor; Append always writes at the end. Adding an overwrite mode or a read-only mode means adding a class, not editing a conditional inside the editor.",
      },
      {
        title: "Assemble: commands, snapshots, states, observers",
        code: String.raw`
from dataclasses import dataclass


@dataclass(frozen=True)
class Snapshot:
    text: str
    cursor: int


class InsertMode:
    def apply(self, editor, text):
        editor.text = editor.text[: editor.cursor] + text + editor.text[editor.cursor :]
        editor.cursor += len(text)


class AppendMode:
    def apply(self, editor, text):
        editor.text += text
        editor.cursor = len(editor.text)


class Editor:
    def __init__(self):
        self.text = ""
        self.cursor = 0
        self.mode = InsertMode()
        self._listeners = []

    def save(self):
        return Snapshot(self.text, self.cursor)

    def restore(self, snapshot):
        self.text = snapshot.text
        self.cursor = snapshot.cursor

    def subscribe(self, listener):
        self._listeners.append(listener)

    def notify(self):
        for listener in self._listeners:
            listener(self)


class EditCommand:
    def __init__(self, editor, text):
        self.editor = editor
        self.text = text
        self.before = None

    def execute(self):
        self.before = self.editor.save()
        self.editor.mode.apply(self.editor, self.text)
        self.editor.notify()

    def undo(self):
        if self.before is not None:
            self.editor.restore(self.before)
            self.editor.notify()


class History:
    def __init__(self, editor):
        self.editor = editor
        self._commands = []

    def insert(self, text):
        command = EditCommand(self.editor, text)
        command.execute()
        self._commands.append(command)

    def undo(self):
        if self._commands:
            self._commands.pop().undo()


def autosave(editor):
    print(f"autosave: {len(editor.text)} chars, cursor {editor.cursor}")


editor = Editor()
editor.subscribe(autosave)
history = History(editor)

history.insert("hello")
history.insert(" world")
print(editor.text)

editor.cursor = 5
editor.mode = AppendMode()
history.insert("!")
print(editor.text)

history.undo()
print(editor.text)
`,
        note:
          "Four responsibilities are now separate: the editor holds state, commands know how to apply and reverse an edit, modes decide where text goes, and observers react without being asked. A new observer or mode does not touch the history. This is what behavioural patterns buy: each variation has one home.",
      },
    ],
  },
  exercises: [
    {
      title: "Shipping strategies with a runtime selector",
      prompt: `<p>Implement three shipping strategies: flat rate, weight-based, and express. Each exposes <code>cost(weight_kg, distance_km)</code>. Add a <code>select(name)</code> function that returns a strategy or raises a clear error, and a <code>quote</code> function that delegates. Then add a "free shipping over 100" wrapper that decorates any strategy. Which pattern is the wrapper, and why is it not a Strategy?</p>`,
      hint: "Use a Protocol and a dictionary of strategies. The wrapper holds another strategy and adds a condition based on the order value, which means passing the order value into cost or a separate method.",
      solution: `${py(
        String.raw`
from typing import Protocol


class ShippingStrategy(Protocol):
    def cost(self, weight_kg: float, distance_km: float) -> float:
        ...


class FlatRate:
    def cost(self, weight_kg, distance_km):
        return 5.0


class ByWeight:
    def cost(self, weight_kg, distance_km):
        return round(2.0 + weight_kg * 1.5 + distance_km * 0.02, 2)


class Express:
    def cost(self, weight_kg, distance_km):
        return round(12.0 + weight_kg * 2.5 + distance_km * 0.05, 2)


class FreeOver:
    """Decorator: free when the order value exceeds a threshold."""

    def __init__(self, strategy, threshold, order_value):
        self.strategy = strategy
        self.threshold = threshold
        self.order_value = order_value

    def cost(self, weight_kg, distance_km):
        if self.order_value >= self.threshold:
            return 0.0
        return self.strategy.cost(weight_kg, distance_km)


STRATEGIES = {"flat": FlatRate, "weight": ByWeight, "express": Express}


def select(name):
    try:
        return STRATEGIES[name]()
    except KeyError:
        raise ValueError(f"unknown shipping method: {name}") from None


def quote(weight_kg, distance_km, method, order_value=0):
    strategy = select(method)
    if order_value:
        strategy = FreeOver(strategy, threshold=100, order_value=order_value)
    return strategy.cost(weight_kg, distance_km)


print(quote(4, 200, "weight"))
print(quote(4, 200, "express", order_value=120))
try:
    quote(4, 200, "drone")
except ValueError as error:
    print("error:", error)
`,
        "shipping.py"
      )}
      ${out(`
12.0
0.0
error: unknown shipping method: drone
`)}
      <p>The wrapper is the Decorator pattern: it has the same interface as the object it wraps and adds behaviour without changing it. It is not a Strategy because it does not replace the algorithm; it delegates to one and adds a rule. Composition makes the two patterns work together without either knowing about the other.</p>`,
    },
    {
      title: "An event bus with unsubscribe and error isolation",
      prompt: `<p>Extend the Observer example into an <code>EventBus</code> that supports <code>subscribe</code>, <code>unsubscribe</code>, and <code>publish</code>. A failing handler must not prevent the others from running, and publishing must iterate over a stable copy so that subscribing during a notification does not change the current round. Test all three properties.</p>`,
      hint: "Store handlers in lists per event. Publish over list(handlers). Wrap each handler in try/except and report the failure.",
      solution: `${py(
        String.raw`
class EventBus:
    def __init__(self):
        self._handlers = {}

    def subscribe(self, event, handler):
        self._handlers.setdefault(event, []).append(handler)

    def unsubscribe(self, event, handler):
        handlers = self._handlers.get(event, [])
        if handler in handlers:
            handlers.remove(handler)

    def publish(self, event, payload):
        for handler in list(self._handlers.get(event, [])):
            try:
                handler(payload)
            except Exception as error:
                print(f"handler failed: {type(error).__name__}: {error}")


bus = EventBus()
seen = []


def audit(order):
    seen.append(order)


def explode(order):
    raise RuntimeError("downstream unavailable")


bus.subscribe("order", audit)
bus.subscribe("order", explode)
bus.publish("order", "ORD-1")
print(seen)

bus.unsubscribe("order", explode)
bus.publish("order", "ORD-2")
print(seen)
`,
        "event_bus.py"
      )}
      ${out(`
handler failed: RuntimeError: downstream unavailable
['ORD-1']
['ORD-1', 'ORD-2']
`)}
      <p>The snapshot is what makes publishing safe: a handler that subscribes another handler during dispatch will not change the list currently being iterated. Error isolation is a policy decision — here a failed handler is reported and the rest continue. In a transaction, you might instead collect failures and abort; the pattern does not decide that for you.</p>`,
    },
    {
      title: "A Visitor over a document",
      prompt: `<p>Build a small document hierarchy with <code>Heading</code>, <code>Paragraph</code>, and <code>CodeBlock</code>. Implement two visitors: one that renders HTML and one that counts words. Then add a Markdown visitor without editing any element class. Finally, explain what would be required to add a <code>Table</code> element.</p>`,
      hint: "Each element calls a visit method named for its type. The document delegates accept to each node and joins the results for rendering, or sums them for counting.",
      solution: `${py(
        String.raw`
from abc import ABC, abstractmethod


class Node(ABC):
    @abstractmethod
    def accept(self, visitor):
        ...


class Heading(Node):
    def __init__(self, text):
        self.text = text

    def accept(self, visitor):
        return visitor.visit_heading(self)


class Paragraph(Node):
    def __init__(self, text):
        self.text = text

    def accept(self, visitor):
        return visitor.visit_paragraph(self)


class CodeBlock(Node):
    def __init__(self, code):
        self.code = code

    def accept(self, visitor):
        return visitor.visit_code(self)


class Document:
    def __init__(self, nodes):
        self.nodes = nodes

    def accept(self, visitor):
        return [node.accept(visitor) for node in self.nodes]


class HtmlVisitor:
    def visit_heading(self, node):
        return f"<h2>{node.text}</h2>"

    def visit_paragraph(self, node):
        return f"<p>{node.text}</p>"

    def visit_code(self, node):
        return f"<pre>{node.code}</pre>"


class WordCountVisitor:
    def visit_heading(self, node):
        return len(node.text.split())

    def visit_paragraph(self, node):
        return len(node.text.split())

    def visit_code(self, node):
        return 0


class MarkdownVisitor:
    def visit_heading(self, node):
        return f"## {node.text}"

    def visit_paragraph(self, node):
        return node.text

    def visit_code(self, node):
        return f"    {node.code}"


document = Document([Heading("Intro"), Paragraph("A short note."), CodeBlock("x = 1")])
print(document.accept(HtmlVisitor()))
print(sum(document.accept(WordCountVisitor())))
print(document.accept(MarkdownVisitor()))
`,
        "document_visitor.py"
      )}
      ${out(`
['<h2>Intro</h2>', '<p>A short note.</p>', '<pre>x = 1</pre>']
4
['## Intro', 'A short note.', '    x = 1']
`)}
      <p>Adding Markdown required only a new visitor. Adding <code>Table</code> requires the opposite: a new element class and a new visit method in every existing visitor. That asymmetry is the core trade of the pattern, and the reason it is chosen only when the element hierarchy is stable and operations multiply.</p>`,
    },
  ],
  quiz: [
    {
      q: "What distinguishes Command from Strategy?",
      options: [
        "Command selects an algorithm; Strategy encapsulates a request.",
        "Command encapsulates a request as an object, often with undo or queueing; Strategy encapsulates an interchangeable algorithm.",
        "Command requires inheritance; Strategy cannot use inheritance.",
        "They are identical; the names come from different books.",
      ],
      answer: 1,
      why: "Both turn behaviour into objects, but Command is about decoupling the invoker from a request and its receiver (with undo, logging, or deferral), while Strategy is about choosing among algorithms for the same operation.",
    },
    {
      q: "In a Chain of Responsibility, what should happen when no handler can process the request?",
      options: [
        "The first handler must process it anyway.",
        "The request silently disappears.",
        "The chain should make failure explicit — a catch-all handler or a documented result or error.",
        "The client must loop through handlers manually.",
      ],
      answer: 2,
      why: "A chain that fails silently produces missing behaviour that is hard to trace. Explicit end-of-chain handling, whether a default handler or a raised error, keeps the design honest.",
    },
    {
      q: "An object changes its own behaviour when a payment succeeds, moving from Pending to Paid. Which pattern is this?",
      options: ["Strategy, because algorithms vary", "State, because the object transitions itself", "Observer, because something is notified", "Command, because payment is an operation"],
      answer: 1,
      why: "The defining feature of State is that the behaviour object controls the transition. A Strategy is selected from outside and does not change the context's state by itself.",
    },
    {
      q: "Why must an Observer subject publish over a copy of its subscriber list?",
      options: [
        "To make notification faster.",
        "So handlers that subscribe or unsubscribe during dispatch do not corrupt the current iteration.",
        "Because Python lists cannot be iterated and modified at all.",
        "To guarantee a deterministic order of notification.",
      ],
      answer: 1,
      why: "Mutating the list being iterated can skip or repeat handlers. Iterating a snapshot isolates the current notification round from subscription changes. It does not promise any particular order.",
    },
    {
      q: "What is the main cost of Visitor?",
      options: [
        "Visitors cannot return values.",
        "Adding a new element type requires updating every visitor.",
        "Visitors force the element classes to be mutable.",
        "It prevents operations from being tested independently.",
      ],
      answer: 1,
      why: "Visitor makes operations easy to add and element types hard to add, because every visitor needs a method for each element type. That is the inverse of ordinary polymorphism, and the reason to use it only for stable hierarchies.",
    },
  ],
};
