import { py, out, note, tip, warn, pitfall, definition, table, patternCard } from "../../lib/format.js";

export default {
  id: "m08",
  number: 8,
  track: "Patterns",
  kicker: "Gang of Four · Structural",
  title: "Structural Patterns: Adapter to Proxy",
  summary:
    "Structural patterns decide how objects are put together. They turn incompatible interfaces into usable ones, build trees that behave uniformly, and wrap objects to add behaviour, simplify subsystems, share state, or control access. This module covers all seven, with a walkthrough that combines three of them around one file-system model.",
  minutes: 90,
  outcomes: [
    "Explain how structural patterns use composition and delegation instead of inheritance.",
    "Distinguish the four wrapper patterns — Adapter, Decorator, Proxy, and Facade — by intent and interface.",
    "Build a Composite tree whose leaves and containers share one interface.",
    "Separate abstraction from implementation with Bridge when two dimensions vary.",
    "Share immutable intrinsic state with Flyweight and justify when the optimisation is worth it.",
  ],
  sections: [
    {
      id: "structural-intro",
      title: "8.1 Composition is the structural idea",
      html: `
<p>Creational patterns answer <em>how objects arrive</em>. Structural patterns answer <em>how objects are arranged</em>. Almost all of them work by composition and delegation: an object holds another object and forwards work to it, possibly before or after doing something of its own.</p>

${definition(
  "Delegation",
  "Forwarding a request to another object instead of implementing it yourself. The delegating object decides when, how, and whether to call the collaborator; the collaborator does the work."
)}

<p>Delegation is the alternative to inheritance for reuse. It keeps coupling to a small interface and lets behaviour change at runtime, which is why every pattern in this module can be described as "an object that holds another object". The differences lie in <em>why</em> the wrapper exists and whether the client can tell that wrapping happened.</p>

${table(
  ["Pattern", "What it wraps", "Client sees", "Purpose"],
  [
    ["Adapter", "one object with an incompatible interface", "the interface the client expects", "convert"],
    ["Bridge", "an implementation hierarchy", "the abstraction's interface", "vary two dimensions independently"],
    ["Composite", "a tree of objects", "one component interface", "treat leaves and groups uniformly"],
    ["Decorator", "one object with the same interface", "the same interface", "add responsibilities"],
    ["Facade", "a subsystem of several objects", "a new, simpler interface", "simplify and decouple"],
    ["Flyweight", "shared immutable state", "a flyweight interface", "conserve memory"],
    ["Proxy", "one real subject", "the same interface", "control access"],
  ],
  { caption: "The seven structural patterns compared" }
)}

${warn(
  "Every wrapper has a cost",
  "Wrapping adds a stack frame, an object, and often a layer of indirection in the debugger. Identity checks (<code>is</code>), type checks, and serialisation can behave differently through a wrapper. Wrap where the flexibility pays for that, not by default."
)}

<h3>Why Python makes them natural</h3>
<p>Python's protocols, first-class functions, and special methods already rely on structure rather than declared types. The language ships with structural ideas: iteration is an Iterator, <code>with</code> is a context-manager protocol, and <code>@decorator</code> wraps functions. The GoF vocabulary remains useful because it describes <em>object</em> composition and the trade-offs of each arrangement.</p>

${note(
  "Read the intent first",
  "For each pattern below, read the intent and the trade-off before the code. Then ask which of the four wrapper patterns you would have reached for without knowing the names. Naming the force is the skill; the class diagram is a consequence."
)}
`,
    },
    {
      id: "adapter",
      title: "8.2 Adapter",
      html: patternCard({
        name: "Adapter",
        category: "Structural",
        aka: "Wrapper",
        intent:
          "Convert the interface of a class into another interface that clients expect. Adapter lets classes work together that could not otherwise because of incompatible interfaces, without editing either side.",
        when: [
          "Integrating a third-party library or a legacy component whose method names and shapes you cannot change.",
          "Normalising several providers (payments, storage, email) behind one internal port.",
          "Replacing an implementation while keeping the rest of the code untouched.",
        ],
        participants: [
          "<strong>Target</strong>: the interface the client uses (<code>PaymentPort</code>).",
          "<strong>Adaptee</strong>: the existing incompatible object (<code>StripeGateway</code>).",
          "<strong>Adapter</strong>: implements Target by translating calls to Adaptee.",
          "<strong>Client</strong>: depends only on Target.",
        ],
        code: String.raw`
class StripeGateway:
    def charge(self, amount_cents, token):
        return {"id": "ch_123", "amount": amount_cents, "token": token}


class LegacyBank:
    def make_payment(self, cents, account):
        return f"paid {cents} from {account}"


class PaymentPort:
    def pay(self, amount_cents, reference):
        raise NotImplementedError


class StripeAdapter(PaymentPort):
    def __init__(self, gateway):
        self.gateway = gateway

    def pay(self, amount_cents, reference):
        result = self.gateway.charge(amount_cents, reference)
        return f"stripe:{result['id']}"


class BankAdapter(PaymentPort):
    def __init__(self, bank, account):
        self.bank = bank
        self.account = account

    def pay(self, amount_cents, reference):
        return self.bank.make_payment(amount_cents, self.account)


def checkout(processor, amount):
    return processor.pay(amount, "order-42")


print(checkout(StripeAdapter(StripeGateway()), 1999))
print(checkout(BankAdapter(LegacyBank(), "acct-7"), 1999))
`,
        codeCaption: "adapter.py",
        tradeoffs:
          "An object adapter holds the adaptee and delegates; a class adapter inherits from it. Python supports both, but holding is usually clearer and works when the adaptee is final or constructed elsewhere. Adapters multiply quickly: one per provider is normal, but adapters around your own stable classes are usually just indirection. Adapter converts one interface; Facade simplifies a whole subsystem. Neither should contain business rules — translation only.",
        usedIn: "The capstone's catalogue importer adapts a third-party export format to the domain's <code>BookRecord</code>.",
      }),
    },
    {
      id: "bridge",
      title: "8.3 Bridge",
      html: patternCard({
        name: "Bridge",
        category: "Structural",
        aka: "Handle/Body",
        intent:
          "Decouple an abstraction from its implementation so the two can vary independently. Instead of a subclass for every combination, the abstraction holds an implementor and delegates the platform-specific part to it.",
        when: [
          "Two dimensions vary independently: shape and renderer, document and export format, UI control and platform.",
          "A subclass explosion is forming (2 shapes × 3 renderers = 6 classes).",
          "The implementation must be selected or replaced at runtime.",
        ],
        participants: [
          "<strong>Abstraction</strong>: the high-level interface and policy (<code>Shape</code>).",
          "<strong>RefinedAbstraction</strong>: a variant that adds meaning (<code>Circle</code>).",
          "<strong>Implementor</strong>: the low-level interface (<code>Renderer</code>).",
          "<strong>ConcreteImplementor</strong>: a platform-specific implementation.",
        ],
        code: String.raw`
from abc import ABC, abstractmethod


class Renderer(ABC):
    @abstractmethod
    def render_circle(self, radius):
        ...


class VectorRenderer(Renderer):
    def render_circle(self, radius):
        return f"vector circle r={radius}"


class RasterRenderer(Renderer):
    def render_circle(self, radius):
        return f"raster circle r={radius} pixels"


class Shape(ABC):
    def __init__(self, renderer):
        self.renderer = renderer

    @abstractmethod
    def draw(self):
        ...


class Circle(Shape):
    def __init__(self, renderer, radius):
        super().__init__(renderer)
        self.radius = radius

    def draw(self):
        return self.renderer.render_circle(self.radius)


print(Circle(VectorRenderer(), 4).draw())
print(Circle(RasterRenderer(), 4).draw())
`,
        codeCaption: "bridge.py",
        tradeoffs:
          "Bridge looks like Strategy because both delegate to an object, but the axes differ: Bridge separates a stable abstraction hierarchy from an implementation hierarchy, while Strategy swaps one algorithm inside a context. Bridge costs an extra interface and a constructor parameter. With only one implementation and no second dimension, composition inside a single class is enough. The two-dimension test is the honest one.",
        usedIn: "The report design in Module 4 — shapes that vary independently of exporters — is a Bridge in all but name.",
      }),
    },
    {
      id: "composite",
      title: "8.4 Composite",
      html: patternCard({
        name: "Composite",
        category: "Structural",
        intent:
          "Compose objects into tree structures to represent part-whole hierarchies. Clients treat individual leaves and whole compositions through the same interface, so recursive operations need no special case for groups.",
        when: [
          "The domain is a tree: files and folders, menu sections and items, organisational units, UI containers.",
          "Clients should not care whether they hold one object or a group.",
          "Operations recurse naturally: size, cost, render, validate, count.",
        ],
        participants: [
          "<strong>Component</strong>: the common interface (<code>Node</code>).",
          "<strong>Leaf</strong>: an object with no children (<code>File</code>).",
          "<strong>Composite</strong>: a component that holds children and forwards operations (<code>Folder</code>).",
          "<strong>Client</strong>: works against Component only.",
        ],
        code: String.raw`
from abc import ABC, abstractmethod


class Node(ABC):
    def __init__(self, name):
        self.name = name

    @abstractmethod
    def size(self):
        ...

    @abstractmethod
    def show(self, depth=0):
        ...


class File(Node):
    def __init__(self, name, size):
        super().__init__(name)
        self._size = size

    def size(self):
        return self._size

    def show(self, depth=0):
        return ["  " * depth + self.name]


class Folder(Node):
    def __init__(self, name):
        super().__init__(name)
        self.children = []

    def add(self, node):
        self.children.append(node)
        return self

    def size(self):
        return sum(child.size() for child in self.children)

    def show(self, depth=0):
        lines = ["  " * depth + self.name + "/"]
        for child in self.children:
            lines.extend(child.show(depth + 1))
        return lines


root = Folder("project").add(File("README.md", 1200)).add(
    Folder("src").add(File("app.py", 3400))
)
print(root.size())
print("\n".join(root.show()))
`,
        codeCaption: "composite.py",
        tradeoffs:
          "The uniform interface is the benefit and the hazard: should <code>File.add()</code> exist? Declaring it on the component gives transparency but lets clients call a meaningless operation; declaring it only on Composite gives safety but requires type checks. A common compromise is <code>add</code> on the composite and a clear error elsewhere. Recursive operations can be expensive, so cache aggregate results only when measurement shows a need — and invalidate the cache when the tree changes.",
        usedIn: "The walkthrough builds the file system as a Composite, then wraps it with a Decorator and a Proxy.",
      }),
    },
    {
      id: "decorator",
      title: "8.5 Decorator",
      html: patternCard({
        name: "Decorator",
        category: "Structural",
        aka: "Wrapper",
        intent:
          "Attach additional responsibilities to an object dynamically. Decorators provide a flexible alternative to subclassing for extending behaviour, by wrapping the component in another object with the same interface.",
        when: [
          "Responsibilities should be added or removed at runtime, independently.",
          "Several optional behaviours can combine in any order (compression, encryption, logging).",
          "Subclassing would produce a class per combination, or the class cannot be subclassed.",
        ],
        participants: [
          "<strong>Component</strong>: the common interface (<code>DataSource</code>).",
          "<strong>ConcreteComponent</strong>: the base object being wrapped (<code>FileSource</code>).",
          "<strong>Decorator</strong>: holds a Component and implements the same interface (<code>SourceDecorator</code>).",
          "<strong>ConcreteDecorator</strong>: adds one responsibility before or after delegating.",
        ],
        code: String.raw`
from abc import ABC, abstractmethod


class DataSource(ABC):
    @abstractmethod
    def read(self):
        ...


class FileSource(DataSource):
    def __init__(self, name, content):
        self.name = name
        self.content = content

    def read(self):
        return self.content


class SourceDecorator(DataSource):
    def __init__(self, source):
        self.source = source


class ReversedDecorator(SourceDecorator):
    def read(self):
        return self.source.read()[::-1]


class UpperDecorator(SourceDecorator):
    def read(self):
        return self.source.read().upper()


source = UpperDecorator(ReversedDecorator(FileSource("notes.txt", "hello world")))
print(source.read())
`,
        codeCaption: "decorator.py",
        tradeoffs:
          "Stacking is powerful but order-sensitive: reversed then upper is not the same as upper then reversed. Deep stacks are hard to debug, and identity is no longer the wrapped object's identity. Do not confuse the GoF Decorator with Python's <code>@decorator</code> syntax: the syntax transforms a function or class at definition time, while this pattern composes objects at runtime. Both exist to add behaviour, but only one is a structural arrangement. Use <code>functools.wraps</code> when writing function decorators so metadata survives.",
        usedIn: "The walkthrough wraps a folder in a <code>LoggingNode</code> to record reads without changing the tree classes.",
      }),
    },
    {
      id: "facade",
      title: "8.6 Facade",
      html: patternCard({
        name: "Facade",
        category: "Structural",
        intent:
          "Provide a unified, higher-level interface to a set of interfaces in a subsystem, making the subsystem easier to use. Facade does not add functionality; it reduces the knowledge a client needs.",
        when: [
          "A common task requires coordinating several subsystem objects in a fixed order.",
          "Clients should be decoupled from internal classes and their wiring.",
          "You are layering a system and need a clean boundary for a use case.",
        ],
        participants: [
          "<strong>Facade</strong>: exposes one operation for a common use case and knows the subsystem.",
          "<strong>Subsystem classes</strong>: do the work and know nothing about the facade.",
          "<strong>Client</strong>: calls the facade, not the subsystem.",
        ],
        code: String.raw`
class Inventory:
    def reserve(self, sku, quantity):
        print(f"reserved {quantity} x {sku}")
        return True


class Payments:
    def charge(self, amount):
        print(f"charged {amount:.2f}")
        return "receipt-1"


class Shipping:
    def schedule(self, sku):
        print(f"scheduled {sku}")
        return "tracking-9"


class CheckoutFacade:
    def __init__(self):
        self.inventory = Inventory()
        self.payments = Payments()
        self.shipping = Shipping()

    def buy(self, sku, quantity, amount):
        if not self.inventory.reserve(sku, quantity):
            raise RuntimeError("out of stock")
        receipt = self.payments.charge(amount)
        tracking = self.shipping.schedule(sku)
        return {"receipt": receipt, "tracking": tracking}


print(CheckoutFacade().buy("PEN-01", 2, 7.98))
`,
        codeCaption: "facade.py",
        tradeoffs:
          "A facade can become a god object if every use case is added to it. Keep facades use-case shaped and let clients bypass them when they genuinely need fine-grained access. Adapter converts an interface; Facade invents a simpler one over several objects; Mediator centralises communication between colleagues. All three can reduce coupling, but for different reasons. In layered systems, the facade is often the application service that the UI calls.",
        usedIn: "The capstone's service layer exposes <code>checkout_book</code> and <code>return_loan</code> as facades over the domain and repositories.",
      }),
    },
    {
      id: "flyweight",
      title: "8.7 Flyweight",
      html: patternCard({
        name: "Flyweight",
        category: "Structural",
        intent:
          "Use sharing to support large numbers of fine-grained objects efficiently. Intrinsic, immutable state is stored once in shared flyweights; extrinsic state is supplied by the client at use time and never stored in the flyweight.",
        when: [
          "There are many objects, and measurement shows memory or allocation is a bottleneck.",
          "Most object state is identical across instances and can be shared.",
          "The shared state can be made immutable; the varying state can be passed in.",
        ],
        participants: [
          "<strong>Flyweight</strong>: the shared immutable state (<code>TextStyle</code>).",
          "<strong>FlyweightFactory</strong>: returns existing instances and creates new ones on demand (<code>TextStyleFactory</code>).",
          "<strong>Client</strong>: holds or supplies extrinsic state (<code>Glyph</code>).",
        ],
        code: String.raw`
class TextStyle:
    def __init__(self, font, size, color):
        self.font = font
        self.size = size
        self.color = color

    def __repr__(self):
        return f"TextStyle({self.font}, {self.size}, {self.color})"


class TextStyleFactory:
    def __init__(self):
        self._cache = {}

    def get(self, font, size, color):
        key = (font, size, color)
        if key not in self._cache:
            self._cache[key] = TextStyle(font, size, color)
            print("creating", key)
        return self._cache[key]

    @property
    def cache_size(self):
        return len(self._cache)


class Glyph:
    def __init__(self, char, style):
        self.char = char
        self.style = style


factory = TextStyleFactory()
paragraph = [Glyph(char, factory.get("serif", 12, "black")) for char in "abc"]
heading = [Glyph(char, factory.get("sans", 24, "navy")) for char in "Hi"]
print(paragraph[0].style is paragraph[1].style)
print(factory.cache_size)
print(paragraph[0].style)
`,
        codeCaption: "flyweight.py",
        tradeoffs:
          "Flyweight trades memory for complexity and a lifetime question: cached flyweights live as long as the factory, which can become a leak. It requires immutability; a mutable shared style would change every glyph at once. Do not apply it without a measurement, and remember that Python already interns small integers and many strings. <code>functools.lru_cache</code> caches function results, which is conceptually adjacent but not the same pattern. A frozen dataclass is an excellent flyweight in modern Python.",
        usedIn: "The capstone shares immutable <code>BookMetadata</code> objects across many catalogue views.",
      }),
    },
    {
      id: "proxy",
      title: "8.8 Proxy",
      html: patternCard({
        name: "Proxy",
        category: "Structural",
        aka: "Surrogate",
        intent:
          "Provide a surrogate or placeholder for another object to control access to it. The proxy implements the same interface as the real subject, so the client cannot tell the difference — except in the behaviour the proxy adds at the boundary.",
        when: [
          "Lazy creation of an expensive object (virtual proxy).",
          "Access control or auditing (protection proxy).",
          "Caching results, or copy-on-write semantics (cache/smart proxy).",
          "Representing a remote object locally (remote proxy).",
        ],
        participants: [
          "<strong>Subject</strong>: the common interface.",
          "<strong>RealSubject</strong>: the object that does the work.",
          "<strong>Proxy</strong>: holds or creates the real subject and controls access.",
          "<strong>Client</strong>: depends on Subject.",
        ],
        code: String.raw`
class Image:
    def __init__(self, name):
        self.name = name

    def render(self):
        return f"rendering {self.name}"


class CachedImageProxy:
    def __init__(self, name, loader):
        self.name = name
        self.loader = loader
        self._image = None
        self._renders = 0

    def render(self):
        if self._image is None:
            self._image = self.loader(self.name)
            print("loaded from disk")
        self._renders += 1
        return self._image.render()


proxy = CachedImageProxy("cover.png", Image)
print(proxy.render())
print(proxy.render())
print(proxy._renders)
`,
        codeCaption: "proxy.py",
        tradeoffs:
          "Proxy and Decorator share a shape and differ by intent: a decorator adds responsibilities, a proxy controls access. Proxy and Adapter differ by interface: an adapter changes it, a proxy preserves it. Proxies add latency and a cache-invalidation obligation. <code>__getattr__</code> makes a forwarding proxy easy to write in Python, but explicit delegation is clearer, and special methods are looked up on the type, so forwarding them needs explicit definitions. Never let a proxy hide errors the client needs to see.",
        usedIn: "The walkthrough's <code>CachedNode</code> is a cache proxy around an expensive size calculation.",
      }),
    },
    {
      id: "choosing-structural",
      title: "8.9 Choosing a structural pattern",
      html: `
${table(
  ["Situation", "Reach for", "Why"],
  [
    ["An external API does not match your interface", "Adapter", "Translate at the boundary; isolate the vendor"],
    ["Two dimensions vary independently", "Bridge", "Avoid the subclass matrix; vary each axis"],
    ["A recursive part-whole structure needs uniform operations", "Composite", "One interface for leaves and groups"],
    ["Optional behaviours should stack at runtime", "Decorator", "Same interface, composed responsibilities"],
    ["A common task needs five subsystem calls in order", "Facade", "One use-case-shaped entry point"],
    ["Millions of objects share most of their state", "Flyweight", "Share immutable intrinsic state"],
    ["Access, caching, or lazy creation must be controlled", "Proxy", "Same interface, controlled access"],
  ]
)}

<h3>Python caveats worth remembering</h3>
${table(
  ["Python feature", "Relationship to structural patterns"],
  [
    ["<code>@decorator</code> syntax", "A definition-time function/class transform, not the GoF object Decorator. Same intent, different mechanism."],
    ["<code>__getattr__</code>", "Makes forwarding proxies short, but only for missing attributes. Dunder methods bypass it."],
    ["<code>functools.wraps</code>", "Preserves name and docstring when writing function decorators."],
    ["<code>functools.lru_cache</code>", "Memoises a function; adjacent to Proxy caching and Flyweight sharing, not a replacement for either."],
    ["<code>frozen=True</code> dataclasses", "An idiomatic Flyweight: immutable, hashable, cheap to share."],
    ["Modules", "Already facades and singletons: a module's public names are a boundary over its internals."],
  ]
)}

${tip(
  "Prefer explicit wrapping",
  "A short class with a clear name and three delegating methods is easier to debug than a dynamic forwarding object. Reach for <code>__getattr__</code> only when the interface is wide and stable."
)}

${pitfall(
  "Wrapping the same object twice",
  "Stacking a logging proxy, a caching proxy, and a decorator around one object changes performance and can hide which layer returned a value. Name wrappers by their job and keep the stack shallow enough to trace in a debugger."
)}
`,
    },
  ],
  walkthrough: {
    title: "A file system: Composite, Decorator, Proxy",
    intro:
      "Three structural patterns around one small model. First build a tree that treats files and folders uniformly, then add logging without editing the tree classes, then add caching without editing either. The final call site shows how the layers compose — and why order matters.",
    steps: [
      {
        title: "Define the component and the leaf",
        code: String.raw`
from abc import ABC, abstractmethod


class Node(ABC):
    def __init__(self, name):
        self.name = name

    @abstractmethod
    def size(self):
        ...

    @abstractmethod
    def show(self, depth=0):
        ...


class File(Node):
    def __init__(self, name, size):
        super().__init__(name)
        self._size = size

    def size(self):
        return self._size

    def show(self, depth=0):
        return ["  " * depth + self.name]
`,
        note:
          "The component declares the operations clients need: <code>size</code> and <code>show</code>. The leaf implements them directly. There is no hint yet that a folder exists.",
      },
      {
        title: "Add the composite",
        code: String.raw`
class Folder(Node):
    def __init__(self, name):
        super().__init__(name)
        self.children = []

    def add(self, node):
        self.children.append(node)
        return self

    def size(self):
        return sum(child.size() for child in self.children)

    def show(self, depth=0):
        lines = ["  " * depth + self.name + "/"]
        for child in self.children:
            lines.extend(child.show(depth + 1))
        return lines


root = Folder("project").add(File("README.md", 1200)).add(
    Folder("src").add(File("app.py", 3400))
)
print(root.size())
print("\n".join(root.show()))
`,
        note:
          "The composite implements exactly the same interface, then recurses over children. <code>size()</code> sums, <code>show()</code> indents. The client never asks whether it has a file or a folder. This is the whole Composite pattern.",
      },
      {
        title: "Wrap it with a logging Decorator",
        code: String.raw`
class LoggingNode:
    def __init__(self, node, log):
        self.node = node
        self.log = log

    def size(self):
        self.log.append(f"read {self.node.name}")
        return self.node.size()

    def __getattr__(self, item):
        return getattr(self.node, item)
`,
        note:
          "<code>LoggingNode</code> has the component's interface and holds a component. It records the read, then delegates. The tree classes are untouched. <code>__getattr__</code> forwards everything else, such as <code>show</code> and <code>name</code>, which keeps the wrapper short; explicit delegation is clearer when the interface is small.",
      },
      {
        title: "Wrap it again with a caching Proxy",
        code: String.raw`
class CachedNode:
    def __init__(self, node):
        self.node = node
        self._size = None

    def size(self):
        if self._size is None:
            self._size = self.node.size()
        return self._size

    def __getattr__(self, item):
        return getattr(self.node, item)
`,
        note:
          "The proxy preserves the interface and controls when the expensive operation runs. This is a cache proxy. It assumes nothing changes after the first read; in a mutable tree, the proxy would need invalidation, which is the real cost of caching.",
      },
      {
        title: "Compose the layers at the call site",
        code: String.raw`
root = Folder("project").add(File("README.md", 1200)).add(
    Folder("src").add(File("app.py", 3400))
)

log = []
cached = CachedNode(LoggingNode(root, log))
print(cached.size())
print(cached.size())
print(log)
print("\n".join(root.show()))
`,
        note:
          "The first <code>size()</code> goes through the cache, misses, logs, and computes. The second is served by the proxy, so the log has one entry. Reverse the wrappers and logging would happen on every access. That ordering is a design decision, not an implementation detail.",
      },
    ],
  },
  exercises: [
    {
      title: "Adapter two payment providers",
      prompt: `<p>Define a <code>PaymentPort</code> with <code>pay(amount_cents) -> str</code>. Wrap a <code>Stripe</code> gateway whose method is <code>charge(amount, currency, token)</code> and a <code>Bank</code> whose method is <code>transfer(cents, account)</code>. A checkout function must accept only the port. Add a third provider without touching the checkout function, and state exactly what the adapters are allowed to contain.</p>`,
      hint: "The adapter owns the translation and nothing else. Configuration belongs in the constructor or the composition root.",
      solution: `${py(
        String.raw`
from typing import Protocol


class PaymentPort(Protocol):
    def pay(self, amount_cents: int) -> str:
        ...


class Stripe:
    def charge(self, amount, currency, token):
        return f"stripe-{amount}-{currency}-{token}"


class Bank:
    def transfer(self, cents, account):
        return f"bank-{cents}-{account}"


class StripeAdapter:
    def __init__(self, gateway, token):
        self.gateway = gateway
        self.token = token

    def pay(self, amount_cents):
        return self.gateway.charge(amount_cents, "usd", self.token)


class BankAdapter:
    def __init__(self, bank, account):
        self.bank = bank
        self.account = account

    def pay(self, amount_cents):
        return self.bank.transfer(amount_cents, self.account)


def checkout(port, amount):
    return port.pay(amount)


print(checkout(StripeAdapter(Stripe(), "tok_1"), 2500))
print(checkout(BankAdapter(Bank(), "acct-9"), 2500))
`,
        "payment_adapters.py"
      )}
      ${out(`
stripe-2500-usd-tok_1
bank-2500-acct-9
`)}
      <p>A third provider is another adapter and a composition-root decision; <code>checkout</code> stays closed. Adapters may translate names, units, errors, and return shapes. They must not decide refund policy, apply discounts, or log business events — those rules belong in the domain, or every new provider will reimplement them differently.</p>`,
    },
    {
      title: "A retrying Decorator",
      prompt: `<p>Build a <code>RetryingNotifier</code> that wraps any notifier with a <code>send(message)</code> method and retries on <code>ConnectionError</code> up to a configurable number of attempts. Wrap it in a <code>CountingNotifier</code> that counts calls. Prove with a deliberately flaky inner object that the outer count records one logical send while the retry layer makes three attempts.</p>`,
      hint: "Catch only the transient exception. After exhausting attempts, raise a domain error chained from the last failure.",
      solution: `${py(
        String.raw`
class FlakyNotifier:
    def __init__(self):
        self.calls = 0

    def send(self, message):
        self.calls += 1
        if self.calls < 3:
            raise ConnectionError("temporary failure")
        return f"sent: {message}"


class RetryingNotifier:
    def __init__(self, inner, attempts=3):
        self.inner = inner
        self.attempts = attempts

    def send(self, message):
        last_error = None
        for attempt in range(1, self.attempts + 1):
            try:
                return self.inner.send(message)
            except ConnectionError as error:
                last_error = error
                print(f"attempt {attempt} failed")
        raise RuntimeError("all attempts failed") from last_error


class CountingNotifier:
    def __init__(self, inner):
        self.inner = inner
        self.count = 0

    def send(self, message):
        self.count += 1
        return self.inner.send(message)


notifier = CountingNotifier(RetryingNotifier(FlakyNotifier()))
print(notifier.send("hello"))
print(notifier.count)
`,
        "retrying_notifier.py"
      )}
      ${out(`
attempt 1 failed
attempt 2 failed
sent: hello
1
`)}
      <p>Both wrappers share the notifier interface, so they compose in either order. The retry layer owns transient-failure policy; the counter owns telemetry. Keep those concerns separate, and never catch broad exceptions in a retry decorator — retrying a programming error three times only delays the traceback.</p>`,
    },
    {
      title: "Composite plus a Visitor preview",
      prompt: `<p>Model an organisation chart with <code>Person</code> leaves and <code>Team</code> composites. Give every unit an <code>accept(visitor)</code> method, and implement a <code>CostReport</code> visitor that totals salaries and prints an indented structure. Explain why adding a second report (headcount, say) should not require editing Person or Team.</p>`,
      hint: "The composite's accept should call the visitor for itself and then forward accept to its children. The visitor accumulates state.",
      solution: `${py(
        String.raw`
from abc import ABC, abstractmethod


class Unit(ABC):
    def __init__(self, name):
        self.name = name

    @abstractmethod
    def accept(self, visitor):
        ...


class Person(Unit):
    def __init__(self, name, salary):
        super().__init__(name)
        self.salary = salary

    def accept(self, visitor):
        return visitor.person(self)


class Team(Unit):
    def __init__(self, name):
        super().__init__(name)
        self.members = []

    def add(self, unit):
        self.members.append(unit)
        return self

    def accept(self, visitor):
        visitor.team(self)
        for member in self.members:
            member.accept(visitor)


class CostReport:
    def __init__(self):
        self.total = 0
        self.lines = []

    def team(self, team):
        self.lines.append(f"team: {team.name}")

    def person(self, person):
        self.total += person.salary
        self.lines.append(f"  {person.name} {person.salary}")
        return person.salary


org = (
    Team("Engineering")
    .add(Team("Platform").add(Person("Ada", 120)))
    .add(Person("Grace", 110))
)
report = CostReport()
org.accept(report)
print(report.total)
print("\n".join(report.lines))
`,
        "org_report.py"
      )}
      ${out(`
230
team: Engineering
team: Platform
  Ada 120
  Grace 110
`)}
      <p>The visitor adds an operation without changing the node types; a <code>HeadcountReport</code> with a <code>team</code> and <code>person</code> method is enough. That is the trade Visitor makes: new operations are easy, new node types require editing every visitor. Module 9 examines that trade in detail.</p>`,
    },
  ],
  quiz: [
    {
      q: "A class needs to call a third-party library whose method names and argument order do not match your internal interface. Which pattern fits?",
      options: ["Facade", "Adapter", "Bridge", "Composite"],
      answer: 1,
      why: "Adapter converts one object's interface to the interface your client expects. Facade would invent a new simplified interface over a whole subsystem, which is a different intent.",
    },
    {
      q: "Decorator and Proxy both implement the wrapped object's interface. What distinguishes them?",
      options: [
        "Decorator changes the interface; Proxy preserves it.",
        "Decorator adds responsibilities; Proxy controls access to the subject.",
        "Proxy can only wrap one object; Decorator wraps many.",
        "There is no meaningful difference.",
      ],
      answer: 1,
      why: "The structural shape is the same; intent differs. Decorators stack optional behaviour, proxies add lazy loading, access checks, caching, or remote indirection.",
    },
    {
      q: "When is Bridge a better choice than a subclass for every combination?",
      options: [
        "When only one implementation exists.",
        "When an abstraction and its implementation vary independently, producing a class matrix.",
        "When the object tree is recursive.",
        "When you need to convert an incompatible interface.",
      ],
      answer: 1,
      why: "Bridge puts the implementation behind a collaborator, so adding a shape or a renderer adds one class instead of multiplying the combinations.",
    },
    {
      q: "What is the main design risk of Composite's uniform interface?",
      options: [
        "Recursion cannot be implemented in Python.",
        "Operations like add may be declared on leaves where they make no sense.",
        "Composites cannot hold more than one child type.",
        "It prevents caching aggregate values.",
      ],
      answer: 1,
      why: "Transparency versus safety: putting child management on the component simplifies clients but gives leaves meaningless operations. The alternative is type checks in clients.",
    },
    {
      q: "Which condition is essential for Flyweight to work?",
      options: [
        "The shared state must be mutable so it can adapt.",
        "The intrinsic state must be immutable and extrinsic state must be supplied by the client.",
        "Every object must have a unique identity.",
        "Objects must be created lazily by a proxy.",
      ],
      answer: 1,
      why: "Sharing only works when the shared part cannot change underneath its users. Varying state is passed in from outside rather than stored in the flyweight.",
    },
  ],
};
