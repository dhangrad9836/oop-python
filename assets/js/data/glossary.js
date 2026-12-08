/** Glossary of course terms, grouped alphabetically by the page. */

export const glossary = [
  {
    term: "Abstract base class (ABC)",
    definition:
      "A class that declares methods subclasses must implement, and refuses instantiation while any remain abstract. Python provides it through the abc module and @abstractmethod.",
  },
  {
    term: "Abstraction",
    definition:
      "A simplified model that exposes what matters for a purpose and hides the rest. In code, an abstraction is usually an interface or base class that clients depend on.",
  },
  {
    term: "Aggregation",
    definition:
      "A has-a relationship where the part can exist independently of the whole, such as a playlist referencing songs owned by a library. In UML, a hollow diamond.",
  },
  {
    term: "Aliasing",
    definition:
      "Two names bound to the same object. Mutation through either name is visible through both. Aggregation and mutable defaults are common sources of accidental aliasing.",
  },
  {
    term: "Association",
    definition: "A relationship in which objects know about each other and may send messages. Drawn as a plain line in UML.",
  },
  {
    term: "Attribute",
    definition:
      "A name bound to a value on an object or class. Instance attributes live in __dict__ (or slots); class attributes are shared by all instances unless shadowed.",
  },
  {
    term: "Bridge",
    definition:
      "A structural pattern that separates an abstraction from its implementation so both hierarchies can vary independently.",
  },
  {
    term: "Builder",
    definition:
      "A creational pattern that constructs a complex object step by step and produces the finished object in a final build step.",
  },
  {
    term: "Chain of Responsibility",
    definition:
      "A behavioural pattern that passes a request along a sequence of handlers until one handles it, decoupling sender from receiver.",
  },
  {
    term: "Class",
    definition:
      "A blueprint that defines attributes and behaviour for instances. In Python a class is itself an object, created by a metaclass.",
  },
  {
    term: "Class method",
    definition:
      "A method decorated with @classmethod that receives the class (cls) rather than an instance. Commonly used for alternative constructors.",
  },
  {
    term: "Cohesion",
    definition:
      "How strongly the responsibilities inside a module belong together. High cohesion means one reason to change.",
  },
  {
    term: "Command",
    definition:
      "A behavioural pattern that encapsulates a request as an object, enabling queuing, logging, and undo.",
  },
  {
    term: "Composite",
    definition:
      "A structural pattern that lets clients treat individual objects and compositions of objects uniformly through a shared component interface.",
  },
  {
    term: "Composition",
    definition:
      "A has-a relationship in which the whole owns its parts and controls their lifecycle. In UML, a filled diamond. Also the general design preference over inheritance.",
  },
  {
    term: "Coupling",
    definition:
      "The degree to which one module depends on the details of another. Low coupling makes change and testing cheaper.",
  },
  {
    term: "Dataclass",
    definition:
      "A class declared with @dataclass that generates __init__, __repr__, and __eq__ from annotated fields, optionally frozen, ordered, or slotted.",
  },
  {
    term: "Decorator (function)",
    definition:
      "A callable that takes a function or class and returns a replacement, using @decorator syntax. Not the same as the Decorator pattern, though the idea of wrapping is shared.",
  },
  {
    term: "Decorator (pattern)",
    definition:
      "A structural pattern that wraps an object in another with the same interface to add behaviour dynamically.",
  },
  {
    term: "Delegation",
    definition:
      "Forwarding a request to a collaborator instead of implementing it yourself. The mechanism behind composition, Adapter, Proxy, and Facade.",
  },
  {
    term: "Dependency injection",
    definition:
      "Supplying an object's collaborators from outside rather than letting it construct them. Enables substitution, testing, and clearer dependencies.",
  },
  {
    term: "Design pattern",
    definition:
      "A named, reusable arrangement of collaborating objects that resolves a recurring design problem, together with its trade-offs.",
  },
  {
    term: "Duck typing",
    definition:
      "Using an object based on the methods it supports rather than its declared type. Python's runtime has no interface declarations, so behaviour is the contract.",
  },
  {
    term: "Dunder method",
    definition:
      "A special method with double leading and trailing underscores, invoked by the interpreter for syntax and built-ins, such as __eq__, __iter__, and __enter__.",
  },
  {
    term: "Encapsulation",
    definition:
      "Keeping an object's representation private and exposing behaviour that preserves its invariants. In Python this is a convention (underscore) plus properties, not enforced privacy.",
  },
  {
    term: "Facade",
    definition:
      "A structural pattern that provides one simplified interface over a complex subsystem, defining a boundary.",
  },
  {
    term: "Factory Method",
    definition:
      "A creational pattern that defers the choice of concrete product to subclasses or a registry while clients use a product interface.",
  },
  {
    term: "Flyweight",
    definition:
      "A structural pattern that shares immutable intrinsic state among many objects to reduce memory use.",
  },
  {
    term: "Hashable",
    definition:
      "An object with a stable hash and consistent equality, usable as a set member or dictionary key. Equal objects must have equal hashes.",
  },
  {
    term: "Immutable",
    definition:
      "An object whose value cannot change after construction. Immutable values are safe to share, hash, and use as dictionary keys.",
  },
  {
    term: "Inheritance",
    definition:
      "A mechanism where a subclass derives attributes and behaviour from a base class, expressing an is-a relationship and a substitutability contract.",
  },
  {
    term: "Instance",
    definition: "A concrete object created from a class, with its own instance attributes and access to class behaviour.",
  },
  {
    term: "Interface",
    definition:
      "The set of operations a client can rely on. Python expresses interfaces through protocols, abstract base classes, or simply documented method sets.",
  },
  {
    term: "Interpreter",
    definition:
      "A behavioural pattern that represents a small language's grammar as classes and evaluates sentences composed from them.",
  },
  {
    term: "Invariant",
    definition:
      "A property that must remain true of every valid instance. Constructors establish invariants and mutators preserve them.",
  },
  {
    term: "Iterator",
    definition:
      "An object implementing __iter__ and __next__, or a generator, that produces values one at a time and raises StopIteration when exhausted.",
  },
  {
    term: "Law of Demeter",
    definition:
      "A guideline to talk only to immediate collaborators, not to their collaborators. It reduces knowledge of object graphs and the coupling that follows.",
  },
  {
    term: "Liskov Substitution Principle",
    definition:
      "Subtypes must be usable wherever their supertype is expected without breaking the caller's assumptions about behaviour, invariants, and errors.",
  },
  {
    term: "Mediator",
    definition:
      "A behavioural pattern that centralises communication between objects so they need not refer to each other directly.",
  },
  {
    term: "Memento",
    definition:
      "A behavioural pattern that captures an object's state for later restoration without exposing its internals.",
  },
  {
    term: "Method resolution order (MRO)",
    definition:
      "The deterministic order Python searches base classes for attributes, computed by C3 linearisation and visible as Class.__mro__.",
  },
  {
    term: "Mixin",
    definition:
      "A class that contributes a small orthogonal behaviour and is not meant to be instantiated alone, commonly placed to the left in a base list.",
  },
  {
    term: "Mock",
    definition:
      "A test double that records interactions and can assert how it was called. Use sparingly; fakes that implement real behaviour are usually more robust.",
  },
  {
    term: "Mutable",
    definition:
      "Able to change in place after creation. Mutable objects are unsafe as shared defaults, dictionary keys, and implicit cache keys.",
  },
  {
    term: "Object",
    definition:
      "A value with identity, type, and state. Everything in Python is an object, including classes, functions, and modules.",
  },
  {
    term: "Observer",
    definition:
      "A behavioural pattern in which subjects notify registered observers when state changes, decoupling the source of an event from its reactions.",
  },
  {
    term: "Polymorphism",
    definition:
      "The ability to use different types through one interface, dispatching to the appropriate implementation at runtime.",
  },
  {
    term: "Prototype",
    definition:
      "A creational pattern that creates new objects by cloning a configured instance, often through a registry of templates.",
  },
  {
    term: "Protocol",
    definition:
      "A typing construct describing the methods an object must support, enabling structural typing. Also used loosely for Python's dunder-based interfaces.",
  },
  {
    term: "Proxy",
    definition:
      "A structural pattern that stands in for another object to control access, add laziness, cache, or enforce permissions.",
  },
  {
    term: "Pure function",
    definition:
      "A function whose result depends only on its arguments and which has no observable side effects. Pure functions are easy to test and cache.",
  },
  {
    term: "Refactoring",
    definition:
      "A behaviour-preserving change to the structure of code. Safe refactoring depends on tests or other verification of behaviour.",
  },
  {
    term: "Repository",
    definition:
      "An object that mediates between the domain and data storage, exposing collection-like access and hiding persistence details.",
  },
  {
    term: "Singleton",
    definition:
      "A creational pattern that enforces a single instance. Often better replaced by a module-level instance or one injected dependency.",
  },
  {
    term: "SOLID",
    definition:
      "Five design principles: single responsibility, open/closed, Liskov substitution, interface segregation, and dependency inversion.",
  },
  {
    term: "State",
    definition:
      "A behavioural pattern in which an object delegates behaviour to a state object and changes state objects at runtime, replacing conditional transitions.",
  },
  {
    term: "Strategy",
    definition:
      "A behavioural pattern that encapsulates interchangeable algorithms behind a common interface and selects one at runtime.",
  },
  {
    term: "Test double",
    definition:
      "Any object standing in for a real collaborator in a test: a stub, fake, spy, or mock. Prefer the simplest double that verifies the behaviour you care about.",
  },
  {
    term: "Template Method",
    definition:
      "A behavioural pattern that fixes an algorithm's skeleton in a base class and lets subclasses override individual steps.",
  },
  {
    term: "Type hint",
    definition:
      "An annotation describing an expected type, checked by tools such as mypy rather than enforced at runtime by Python.",
  },
  {
    term: "Unit of work",
    definition:
      "A pattern that tracks changes during a business transaction and commits them together, preserving consistency across repositories.",
  },
  {
    term: "Value object",
    definition:
      "An immutable object defined by its attributes rather than identity. Two equal amounts of money are interchangeable values.",
  },
  {
    term: "Visitor",
    definition:
      "A behavioural pattern that adds operations to a stable object structure by dispatching to a visitor, without editing element classes.",
  },
];
