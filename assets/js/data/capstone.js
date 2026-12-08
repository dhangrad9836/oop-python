/**
 * Capstone brief: Athenaeum, a library lending system.
 */

export const capstone = {
  code: "CS 250 · Capstone",
  title: "Athenaeum: a library lending system",
  weight: "40% of the final mark",
  pitch:
    "Design and build a command-line library system that lends copies, manages holds, calculates fees, notifies members, and survives a restart. The point is not the feature list: it is the design defence. Every pattern you use must earn its place.",
  scenario: [
    "A small university library runs its lending desk on a shared spreadsheet. Staff can see how many copies exist, but not which copy is on loan, who is next in the hold queue, or which loans are overdue. Fees are calculated by hand, and members are notified by email only when someone remembers.",
    "You have been asked to replace the spreadsheet with a program. The library has three kinds of members (students, standard borrowers, and faculty), a catalogue of books with multiple physical copies, and a strict rule: a member may never borrow more than their tier allows, and a suspended member may borrow nothing at all.",
    "The system must be usable from a terminal, must persist its data between runs, and must be testable without touching a real database or sending a real email. It is a teaching system, so clarity and justified design matter more than scale.",
  ],
  goals: [
    "Model a domain with entities, value objects, and invariants that cannot be bypassed.",
    "Use at least three design patterns where they genuinely reduce coupling, and be able to explain the alternative you rejected.",
    "Separate domain rules from persistence, presentation, and delivery so each can change independently.",
    "Test the rules, including boundary cases, with a suite that runs without external services.",
    "Document the design so another developer can extend it without reading every line.",
  ],
  requirements: [
    { id: "R1", text: "Catalogue books by ISBN, title, and author, with one or more physical copies per title. Search by title, author, or ISBN." },
    { id: "R2", text: "Register members with a tier (student, standard, faculty) and a suspended flag. Enforce borrowing limits by tier." },
    { id: "R3", text: "Lend a specific available copy to an eligible member, with a due date. Return a copy and make it available again." },
    { id: "R4", text: "Renew a loan at most twice, and never when another member is waiting for that title." },
    { id: "R5", text: "Place a hold when no copy is available. When a copy is returned, allocate it to the next hold in order." },
    { id: "R6", text: "Calculate overdue fees from a policy that varies by member tier. Fees are derived, not stored as a mutable balance." },
    { id: "R7", text: "Notify members when a hold becomes available and when a loan is overdue. The notification channel must be replaceable." },
    { id: "R8", text: "Persist the catalogue, members, loans, and holds between runs. The domain layer must not know the storage format." },
    { id: "R9", text: "Provide a command-line interface with commands for search, borrow, return, renew, hold, and report." },
    { id: "R10", text: "Ship a test suite, a README, and a design document. The suite must run with pytest and no network access." },
  ],
  constraints: [
    "Python 3.11 or newer. Standard library only, plus pytest for tests.",
    "The domain package must not import the CLI, the storage adapters, or any I/O library.",
    "No mutable global state. Configuration and collaborators are injected at the composition root.",
    "Fees, limits, and due-date rules live in domain objects or policies, never in the CLI.",
    "Every public class and non-obvious method has a docstring that states its contract.",
    "The repository must include a .gitignore that excludes virtual environments, caches, and local data files.",
  ],
  milestones: [
    {
      when: "Milestone 1",
      title: "Domain model and invariants",
      detail:
        "Book, Copy, Member, Loan, and Hold as value-shaped objects. Borrowing limits and suspension enforced in the domain. Unit tests for every rule, including the boundary (a member at exactly their limit). A short note on the entities you rejected.",
    },
    {
      when: "Milestone 2",
      title: "Behaviour and patterns",
      detail:
        "Renewals, holds, allocation on return, fee policy, and notifications. Introduce Strategy for fees, Observer for notifications, State for loan lifecycle, or whichever set you can justify. Write the pattern journal entries now, while the trade-offs are fresh.",
    },
    {
      when: "Milestone 3",
      title: "Persistence and CLI",
      detail:
        "Repository protocols and a JSON or SQLite adapter. A CLI built with argparse, with domain errors translated into friendly messages. The application layer orchestrates use cases; it does not contain business rules.",
    },
    {
      when: "Milestone 4",
      title: "Tests, documentation, and defence",
      detail:
        "A test suite covering rules, edge cases, and one end-to-end scenario. README with setup and commands. A design document with a class diagram, pattern rationale, and the known limitations. A five-minute recorded or written defence of two design decisions.",
    },
  ],
  rubric: [
    { criterion: "Functional requirements (R1–R10)", weight: "35", detail: "All requirements work, including boundary cases. A missing requirement caps this at 25." },
    { criterion: "Design and justified patterns", weight: "25", detail: "Patterns are used where they reduce coupling, and alternatives are acknowledged. Pattern names without justification earn nothing." },
    { criterion: "Tests and testability", weight: "20", detail: "Domain rules are tested, doubles isolate the edges, and the suite runs offline. Tests that only exercise the CLI do not count for this criterion." },
    { criterion: "Code quality", weight: "10", detail: "Names, cohesion, small functions, type hints where helpful, no dead code, no swallowed exceptions." },
    { criterion: "Documentation and defence", weight: "10", detail: "README and design document are accurate; the defence explains trade-offs rather than reciting definitions." },
  ],
  architecture: `cli/                  argparse commands, input parsing, error translation
  |
application/          use cases: borrow_copy, return_copy, place_hold, ...
  |                   orchestrates domain + repositories + notifier
domain/               Book, Copy, Member, Loan, Hold, FeePolicy
  |                   no imports from cli, storage, or frameworks
ports/                Repository and Notifier protocols
  |
adapters/             JsonCatalogRepository, JsonLoanRepository,
                      ConsoleNotifier, EmailNotifier
  |
main.py               composition root: build adapters, inject, run CLI`,
  starterCode: String.raw`
"""Athenaeum domain skeleton.

Extend these types. Keep the invariants in the domain: the CLI and the
storage adapters must be able to assume that every object they receive
is already valid.
"""

from dataclasses import dataclass
from datetime import date, timedelta


@dataclass(frozen=True)
class Book:
    isbn: str
    title: str
    author: str

    def __post_init__(self):
        digits = self.isbn.replace("-", "")
        if len(digits) not in (10, 13) or not digits.isdigit():
            raise ValueError(f"invalid ISBN: {self.isbn}")


@dataclass(frozen=True)
class Copy:
    copy_id: str
    book: Book


@dataclass
class Member:
    member_id: str
    name: str
    tier: str = "student"
    suspended: bool = False

    LIMITS = {"student": 5, "standard": 3, "faculty": 10}

    def borrowing_limit(self):
        if self.tier not in self.LIMITS:
            raise ValueError(f"unknown tier: {self.tier}")
        return self.LIMITS[self.tier]


@dataclass
class Loan:
    copy: Copy
    member: Member
    borrowed_on: date
    due_on: date
    renewals: int = 0

    @classmethod
    def open(cls, copy, member, today, days=14):
        return cls(copy, member, today, today + timedelta(days=days))

    def is_overdue(self, today):
        return today > self.due_on

    def days_overdue(self, today):
        return max((today - self.due_on).days, 0)
`,
  walkthrough: {
    title: "A worked slice: the loan lifecycle",
    intro:
      "You do not need to design the whole system before writing code. Start with one rule that changes over time — a loan's lifecycle — and let the design grow from the transitions you discover.",
    steps: [
      {
        title: "Start with booleans",
        code: String.raw`
class Loan:
    def __init__(self, copy, member, due_on):
        self.copy = copy
        self.member = member
        self.due_on = due_on
        self.returned = False
        self.renewals = 0

    def renew(self):
        if self.returned:
            raise ValueError("loan already returned")
        if self.renewals >= 2:
            raise ValueError("renewal limit reached")
        self.renewals += 1
        self.due_on += timedelta(days=14)
`,
        note:
          "This works while there are two states and two rules. Add lost copies, recalled loans, and a hold queue, and every method begins with a different combination of flags. The conditional logic is the smell, not the booleans themselves.",
      },
      {
        title: "Make the states explicit",
        code: String.raw`
from abc import ABC, abstractmethod


class LoanState(ABC):
    @abstractmethod
    def renew(self, loan):
        ...

    @abstractmethod
    def return_copy(self, loan):
        ...

    @abstractmethod
    def is_overdue(self, loan, today):
        ...


class Active(LoanState):
    def renew(self, loan):
        if loan.renewals >= 2:
            raise ValueError("renewal limit reached")
        loan.renewals += 1
        loan.due_on += timedelta(days=14)

    def return_copy(self, loan):
        loan.state = Returned()

    def is_overdue(self, loan, today):
        return today > loan.due_on


class Returned(LoanState):
    def renew(self, loan):
        raise ValueError("loan already returned")

    def return_copy(self, loan):
        raise ValueError("loan already returned")

    def is_overdue(self, loan, today):
        return False
`,
        note:
          "Each state now answers the same questions. The Loan delegates instead of branching. Adding Lost is a new class, not another flag checked in five methods. This is the State pattern, and it fits whenever a lifecycle has legal transitions.",
      },
      {
        title: "Keep policy out of the state",
        code: String.raw`
class FeePolicy:
    def fee(self, loan, today):
        return 0.0


class TieredFeePolicy:
    RATES = {"student": 0.15, "standard": 0.25, "faculty": 0.10}

    def fee(self, loan, today):
        if not loan.state.is_overdue(loan, today):
            return 0.0
        return round(loan.days_overdue(today) * self.RATES[loan.member.tier], 2)
`,
        note:
          "Fees depend on member tier and on time, not on the loan's state machine. Injecting the policy keeps the State classes about transitions and the fee rule about money. This is Strategy, and it lets a test use a fixed policy and a fixed date.",
      },
      {
        title: "Test the rule before the UI",
        code: String.raw`
from datetime import date, timedelta


def test_overdue_student_is_charged_per_day():
    book = Book("9780262033848", "Introduction to Algorithms", "Cormen")
    copy = Copy("C-001", book)
    member = Member("M-7", "Ada", tier="student")
    loan = Loan.open(copy, member, date(2026, 1, 5))
    policy = TieredFeePolicy()

    assert policy.fee(loan, loan.due_on) == 0.0
    late = loan.due_on + timedelta(days=4)
    assert policy.fee(loan, late) == 0.60
`,
        note:
          "The test names the rule, uses a real date rather than the wall clock, and asserts both sides of the boundary. When the library changes the student rate, this is the test that should change — and only this one. Module 10 covers pytest fixtures and parametrisation for a suite of these.",
      },
    ],
  },
  checklist: [
    "A member at exactly their borrowing limit is refused; one below is allowed.",
    "A suspended member cannot borrow, even with zero loans.",
    "Renewal is refused when a hold exists for the title, and the error explains why.",
    "Returning a copy allocates it to the next hold, or marks it available if there is none.",
    "Overdue fees are correct at one day late, exactly on the due date, and for each tier.",
    "Persistence round-trips every entity, including holds and renewal counts.",
    "The domain imports nothing from the CLI, storage, or notification adapters.",
    "The test suite runs offline in a fresh virtual environment.",
    "The design document names three patterns and one rejected alternative.",
    "README commands work from a clean clone.",
  ],
  stretch: [
    "Add a lost-copy state with a replacement fee, and prove the transition graph is still closed.",
    "Support reservations with an expiry window for the notified member.",
    "Add a reporting use case: most borrowed titles, average loan duration, overdue rate.",
    "Replace the JSON adapter with SQLite without editing the domain or the tests.",
    "Add a caching proxy around the catalogue repository and measure the difference.",
  ],
  submission: [
    "A GitHub repository with a README, design document, source, and tests.",
    "A tag or commit hash for the submitted version.",
    "Instructions to run the CLI and the tests from a fresh clone.",
    "The pattern journal entries relevant to the capstone.",
    "A short design defence: two decisions, the alternatives, and what you would change with more time.",
  ],
};
