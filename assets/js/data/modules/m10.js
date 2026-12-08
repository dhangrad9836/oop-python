import { py, out, note, tip, warn, pitfall, definition, table, shell } from "../../lib/format.js";

export default {
  id: "m10",
  number: 10,
  track: "Delivery",
  kicker: "Testing & Delivery",
  title: "Testing, Architecture, and Delivery",
  summary:
    "A design is only as good as the confidence you have in changing it. This module turns the object model and the pattern catalogue into a working practice: pytest suites, seams and test doubles, layered architecture, safe refactoring of legacy code, and a packaged command-line program you can hand to someone else.",
  minutes: 90,
  outcomes: [
    "Write and organise pytest tests using assertions, parametrisation, fixtures, and temporary directories.",
    "Choose between fakes, stubs, and mocks, and test observable behaviour rather than private state.",
    "Structure a program into domain, application, and infrastructure layers with dependencies pointing inward.",
    "Use characterisation tests and seams to refactor legacy code without changing its behaviour.",
    "Package an object-oriented CLI with pyproject.toml, type hints, and a clean repository.",
  ],
  sections: [
    {
      id: "pytest",
      title: "10.1 pytest: the feedback loop",
      html: `
<p>A test is an executable claim about behaviour. It is not a proof of correctness, and it is not documentation of implementation. It is the thing that tells you, in under a second, whether the change you just made broke something that used to work.</p>

<p>pytest is the standard choice in Python because a test is usually just a function with an assertion. There is no base class to inherit and no special method name beyond the prefix.</p>

${shell(
  String.raw`
# install once, inside the project virtual environment
python -m pip install pytest

# discover and run every test under the current directory
python -m pytest -q

# run one file, or tests whose names match an expression
python -m pytest tests/test_pricing.py -q
python -m pytest -q -k "weekend or express"
`,
  "terminal"
)}

${definition(
  "Test discovery",
  "pytest collects functions named <code>test_*</code> (and methods with that prefix inside <code>Test*</code> classes) from files named <code>test_*.py</code> or <code>*_test.py</code>. A test passes when it returns without raising an assertion error."
)}

<h3>Boundary values earn their keep</h3>
<p>The most valuable tests sit at the edges of a rule: the exact threshold, one unit below, one unit above. A parametrised test states those cases as data, so adding a case is one line rather than one function.</p>

${py(
  String.raw`
import pytest


def tier(weight_kg):
    if weight_kg <= 1:
        return "light"
    if weight_kg <= 5:
        return "standard"
    return "heavy"


@pytest.mark.parametrize(
    "weight, expected",
    [
        (0.5, "light"),
        (1.0, "light"),
        (1.01, "standard"),
        (5.0, "standard"),
        (5.1, "heavy"),
    ],
)
def test_weight_tiers(weight, expected):
    assert tier(weight) == expected
`,
  "test_tiers.py"
)}

<p>pytest rewrites assertions before running them, so a failure shows the actual values rather than just <code>AssertionError</code>. That is why the plain <code>assert</code> is preferred over a library of custom assertion methods.</p>

<h3>Fixtures arrange, and clean up</h3>
<p>A fixture is a function that prepares something a test needs. Tests request it by name. Fixtures are function-scoped by default, so each test gets a fresh arrangement.</p>

${py(
  String.raw`
import json

import pytest


@pytest.fixture
def catalog(tmp_path):
    path = tmp_path / "catalog.json"
    path.write_text(json.dumps([{"sku": "PEN-01", "price": 2.5}]))
    rows = json.loads(path.read_text())
    return {row["sku"]: row for row in rows}


def test_catalog_is_loaded_from_disk(catalog):
    assert catalog["PEN-01"]["price"] == 2.5
`,
  "tests/test_catalog.py"
)}

<p><code>tmp_path</code> is a built-in fixture: a unique temporary directory per test, deleted by pytest afterwards. It replaces ad-hoc files in the repository and makes tests independent of each other. <code>monkeypatch</code> is another built-in: it replaces attributes or environment variables and restores them automatically, even when the test fails.</p>

${py(
  String.raw`
import pytest


class RateCard:
    def rate(self):
        return 4.99


def fee(weight, card):
    return round(weight * card.rate(), 2)


def test_fee_with_stubbed_rate(monkeypatch):
    card = RateCard()
    monkeypatch.setattr(card, "rate", lambda: 2.0)
    assert fee(3, card) == 6.0


def total_with_tax(amount):
    return round(amount * 1.0825, 2)


def test_tax_is_approximately_expected():
    assert total_with_tax(19.99) == pytest.approx(21.64, abs=0.01)
`,
  "tests/test_rates.py"
)}

<p>Floating-point equality is a trap. <code>pytest.approx</code> compares within a tolerance, either relative or absolute. Choose the tolerance from the domain, not from the size of the failure.</p>

<h3>Expect the failure</h3>
${py(
  String.raw`
import pytest


def parse_quantity(raw):
    value = int(raw)
    if value < 1:
        raise ValueError("quantity must be positive")
    return value


def test_rejects_negative_quantity():
    with pytest.raises(ValueError, match="positive"):
        parse_quantity("-1")
`,
  "test_errors.py"
)}

<p><code>match</code> is a regular expression search on the exception message. Use it to assert that the right failure occurred, not merely that something failed. A test that accepts any exception will pass when the code is broken in a completely different way.</p>

${table(
  ["Tool", "Use it for", "Watch out for"],
  [
    ["<code>assert</code>", "the expected outcome", "one logical claim per test reads best"],
    ["<code>@pytest.mark.parametrize</code>", "the same rule across many inputs", "names in the argument string must match the tuple order"],
    ["<code>fixture</code>", "shared arrangement and cleanup", "too much shared setup hides which test needs what"],
    ["<code>tmp_path</code>", "file-system behaviour", "do not leave files in the repository"],
    ["<code>monkeypatch</code>", "environment and collaborators", "prefer injecting a fake over patching internal methods"],
    ["<code>pytest.approx</code>", "floats and calculated values", "a loose tolerance can hide real errors"],
    ["<code>pytest.raises</code>", "expected failures", "assert the type and message, not just 'an error'"],
  ],
  { caption: "The pytest features that cover most needs" }
)}

<h3>Coverage is a diagnostic, not a target</h3>
<p>Line coverage tells you which code never ran. That is useful: an untested branch is a branch you have not exercised. But a test suite can execute every line and assert nothing, reaching one hundred percent coverage with zero confidence. Use coverage to find gaps, then write tests that state meaningful expectations.</p>

${shell(
  String.raw`
python -m pip install pytest-cov
python -m pytest --cov=shipping --cov-report=term-missing
`,
  "terminal"
)}

${warn(
  "Do not chase a number",
  "A team that must hit a coverage threshold will write assertion-free tests to reach it. Review the assertions, not the percentage. The useful question is not 'how much ran?' but 'what behaviour would break without a test?'"
)}
`,
    },
    {
      id: "testing-objects",
      title: "10.2 Testing object-oriented code",
      html: `
<p>Object-oriented code is a network of collaborators. Testing it well depends on one structural property: you must be able to replace a collaborator without editing the class under test. That property has a name.</p>

${definition(
  "Seam",
  "A place where you can substitute behaviour without modifying the code around it. Constructor parameters, method parameters, and overridable methods are the common seams. Dependency injection is the deliberate creation of seams."
)}

<p>Consider a loan service that checks a limit, computes a due date, and writes the loan to a repository. The repository and the clock are the interesting collaborators, so both are injected.</p>

${py(
  String.raw`
from datetime import date, timedelta

import pytest


class LoanService:
    def __init__(self, repository, clock):
        self.repository = repository
        self.clock = clock

    def checkout(self, member_id, sku, days=14):
        if self.repository.active_loans(member_id) >= 3:
            raise ValueError("loan limit reached")
        due = self.clock.now() + timedelta(days=days)
        self.repository.save(member_id, sku, due)
        return due


class FakeLoanRepository:
    def __init__(self):
        self.loans = []

    def active_loans(self, member_id):
        return sum(1 for loan in self.loans if loan["member"] == member_id)

    def save(self, member_id, sku, due):
        self.loans.append({"member": member_id, "sku": sku, "due": due})


class FixedClock:
    def __init__(self, today):
        self._today = today

    def now(self):
        return self._today


def test_checkout_sets_due_date():
    repository = FakeLoanRepository()
    service = LoanService(repository, FixedClock(date(2026, 1, 5)))
    due = service.checkout("m1", "PEN-01")
    assert due == date(2026, 1, 19)
    assert repository.loans[0]["sku"] == "PEN-01"


def test_fourth_loan_is_refused():
    repository = FakeLoanRepository()
    service = LoanService(repository, FixedClock(date(2026, 1, 5)))
    for index in range(3):
        service.checkout("m1", f"SKU-{index}")
    with pytest.raises(ValueError, match="limit"):
        service.checkout("m1", "SKU-3")
    assert repository.active_loans("m1") == 3
`,
  "tests/test_loan_service.py"
)}

${note(
  "One file for readability",
  "The service and the fakes are shown together so the example runs as written. In a real project the service lives in the application layer and the fakes live beside the tests."
)}

<p>No database, no network, no sleeping, no clock manipulation. The fake repository is a small working implementation with real behaviour, and the fixed clock removes time from the equation. The tests run in microseconds and fail for design reasons, not environmental ones.</p>

${table(
  ["Double", "What it is", "Best used for"],
  [
    ["Dummy", "a value passed only to satisfy a signature", "filling an unused parameter"],
    ["Stub", "returns canned answers, no logic", "forcing a branch or a returned value"],
    ["Spy", "records calls for later inspection", "verifying that a side effect happened"],
    ["Mock", "a configurable object with call expectations", "boundaries you do not own, such as a payment API"],
    ["Fake", "a working but simplified implementation", "repositories, clocks, message buses, in-memory stores"],
  ],
  { caption: "The test-double vocabulary" }
)}

<h3>Fakes first, mocks at the boundary</h3>
<p>A fake preserves the collaborator's contract and can be read as code. A mock asserts interactions, which couples the test to the implementation's call pattern. That coupling is occasionally what you want — sending exactly one email, charging exactly once — but it is a poor default for internal collaborators.</p>

${py(
  String.raw`
from unittest.mock import Mock


class Checkout:
    def __init__(self, gateway, total):
        self.gateway = gateway
        self.total = total

    def pay(self):
        return self.gateway.charge(self.total)


def test_payment_gateway_is_charged_once():
    gateway = Mock()
    gateway.charge.return_value = {"status": "ok"}

    checkout = Checkout(gateway, total=59.90)
    checkout.pay()

    gateway.charge.assert_called_once_with(59.90)
`,
  "tests/test_boundary_mock.py"
)}

<p>The gateway is external, expensive, and not ours to implement, so a mock is appropriate. If this test also mocked the order, the pricing policy, and the receipt formatter, a refactor would break the test without changing any behaviour. That is the signal that the design has too many hidden collaborators, or the test is asserting structure instead of outcomes.</p>

${pitfall(
  "Testing private state",
  "A test that asserts <code>account._balance == 100</code> is coupled to the representation. Assert <code>account.balance == 100</code> if the property is public, or better, assert the observable outcome: a withdrawal succeeds, a statement shows the amount. Private state is free to change."
)}

${tip(
  "One behaviour per test",
  "Name the test after the behaviour, not the method: <code>test_fourth_loan_is_refused</code> says what must be true. A test named <code>test_checkout</code> tends to accumulate three unrelated assertions and tells you nothing when it fails."
)}

${note(
  "Mocking what you do not own",
  "Wrap third-party clients in a small adapter with your own interface, then fake or mock the adapter. This keeps the vendor's API out of your tests and gives you one place to change when the vendor changes."
)}
`,
    },
    {
      id: "layers",
      title: "10.3 Layered architecture and the composition root",
      html: `
<p>A program with objects still needs a shape. Layers are the simplest useful shape: each layer has a job, and dependencies point in one direction. The goal is that business rules can be understood and tested without a database, a web framework, or a terminal.</p>

${table(
  ["Layer", "Responsibility", "May depend on", "Examples"],
  [
    ["Domain", "Entities, value objects, rules, invariants", "nothing outward", "<code>Loan</code>, <code>Money</code>, <code>LoanPolicy</code>"],
    ["Application", "Use cases that orchestrate the domain", "domain, ports", "<code>CheckoutService</code>, <code>ReturnService</code>"],
    ["Infrastructure", "Adapters for storage, email, clocks, APIs", "domain and application interfaces", "<code>SqliteLoanRepository</code>, <code>SmtpNotifier</code>"],
    ["Interface", "CLI, HTTP, UI: translate input and output", "application", "<code>cli.py</code>, HTTP handlers"],
  ],
  { caption: "A four-layer shape that fits most small systems" }
)}

<p>The dependency rule is the whole architecture: source-code dependencies point inward. The domain imports nothing from the application or infrastructure. The application defines the interfaces it needs; infrastructure implements them. That inversion is what lets you run the use case with an in-memory adapter in a test.</p>

${shell(
  String.raw`
src/shipping/
  domain/loan.py
  application/checkout.py
  application/ports.py
  infrastructure/memory_loans.py
  infrastructure/sqlite_loans.py
  interface/cli.py
`,
  "project layout"
)}

${py(
  String.raw`
from dataclasses import dataclass
from datetime import date, timedelta
from typing import Protocol


@dataclass(frozen=True)
class Loan:
    member_id: str
    sku: str
    due: date


class LoanRepository(Protocol):
    def active_for(self, member_id: str) -> int:
        ...

    def add(self, loan: Loan) -> None:
        ...


class CheckoutService:
    def __init__(self, repository: LoanRepository, clock):
        self.repository = repository
        self.clock = clock

    def checkout(self, member_id, sku, days=14):
        if self.repository.active_for(member_id) >= 3:
            raise ValueError("loan limit reached")
        loan = Loan(member_id, sku, self.clock.now() + timedelta(days=days))
        self.repository.add(loan)
        return loan


class InMemoryLoans:
    def __init__(self):
        self._loans = []

    def active_for(self, member_id):
        return sum(1 for loan in self._loans if loan.member_id == member_id)

    def add(self, loan):
        self._loans.append(loan)


class FixedClock:
    def now(self):
        return date(2026, 1, 5)


service = CheckoutService(InMemoryLoans(), FixedClock())
print(service.checkout("m1", "PEN-01"))
`,
  "application_and_domain.py"
)}

${out(`
Loan(member_id='m1', sku='PEN-01', due=datetime.date(2026, 1, 19))
`)}

${definition(
  "Repository",
  "An object that presents collection-like access to aggregates — <code>add</code>, <code>get</code>, <code>active_for</code> — and hides whether they live in SQLite, a file, or memory. The domain speaks in terms of loans, not rows."
)}

<p>The repository is a <em>port</em>: an interface owned by the application because the application needs it. The SQLite class is an <em>adapter</em> that implements the port. This is the Dependency Inversion Principle from Module 6 and the Adapter pattern from Module 8, applied at architectural scale.</p>

<h3>The composition root</h3>
<p>Someone must construct the concrete objects. Do it once, at the edge, in a function that reads configuration and wires the graph. Nothing below that function constructs its own collaborators.</p>

${py(
  String.raw`
def build_service(path="library.db"):
    repository = SqliteLoanRepository(path)
    clock = SystemClock()
    return CheckoutService(repository, clock)


def main():
    service = build_service()
    loan = service.checkout("m1", "PEN-01")
    print(f"Due back: {loan.due:%Y-%m-%d}")


if __name__ == "__main__":
    main()
`,
  "composition_root.py"
)}

<p>The adapter and clock implementations live in the infrastructure layer; the snippet shows only their construction. This function is the only place that knows about SQLite and the system clock. Production uses it; tests skip it and construct the service directly with fakes. A composition root that grows branches for environments is still better than scattering construction decisions across the codebase; keep the branches at the edge.</p>

${table(
  ["Question", "Correct direction", "Why"],
  [
    ["May the domain import <code>sqlite3</code>?", "No", "Storage is an implementation detail; importing it makes the rules untestable without a database."],
    ["May the application import a framework?", "No", "Frameworks belong at the interface edge; otherwise the use case cannot run in a test or a script."],
    ["May infrastructure import the domain?", "Yes", "Adapters translate between external formats and domain objects."],
    ["May the interface import the application?", "Yes", "The CLI calls use cases and formats their results."],
  ]
)}

<h3>Unit of Work, briefly</h3>
<p>A unit of work groups several repository changes into one transaction and commits them together. It matters when a use case changes more than one aggregate: a transfer must debit and credit atomically. In small systems, a context manager around a database transaction is usually enough; the pattern becomes valuable when the application must not know which repository opened the transaction.</p>

${warn(
  "Layers are not a quota",
  "A three-class script does not need four packages and a dependency injection container. Introduce a layer when it protects a real boundary: a test that should not need a database, a rule that must survive a framework upgrade, or a second adapter. Otherwise the directories are ceremony."
)}
`,
    },
    {
      id: "legacy",
      title: "10.4 Refactoring legacy code safely",
      html: `
<p>Legacy code is code that works and that nobody wants to change. The instinct is to rewrite it; the professional move is to make it safe to change first. Tests are the safety net, and characterisation tests are how you get one when no tests exist.</p>

<p>Legacy code has a recognisable smell set: long methods that mix calculation with input and output, global configuration read from anywhere, duplicated conditionals that disagree at the edges, and primitive values standing in for domain concepts. None of those is fixed by a rewrite. Each is fixed at a seam, behind a test.</p>

${definition(
  "Characterisation test",
  "A test that documents what the code currently does — including behaviour that looks wrong — so that a refactor can be proven not to change it. It describes the system as found, not as it should be."
)}

${py(
  String.raw`
class LegacyPricing:
    def total(self, rows):
        subtotal = 0
        for row in rows:
            subtotal += row["price"] * row["qty"]
        if subtotal > 100:
            subtotal = subtotal * 0.95
        return round(subtotal * 1.05, 2)


def test_small_order_total():
    pricing = LegacyPricing()
    assert pricing.total([{"price": 10, "qty": 2}, {"price": 5, "qty": 1}]) == 26.25


def test_bulk_order_keeps_five_percent_discount():
    pricing = LegacyPricing()
    assert pricing.total([{"price": 60, "qty": 2}]) == 119.70
`,
  "tests/test_legacy_pricing.py"
)}

<p>Neither test claims the discount or tax rules are sensible. They pin them. If the 5% discount was a mistake from 2014, it is now a documented mistake, and changing it becomes a deliberate product decision rather than an accident of a cleanup.</p>

<h3>Find a seam, then extract</h3>
<p>Legacy code is hard to test because decisions are entangled with effects. A seam lets you pin one decision at a time. Here, the subtotal and discount calculations are extracted without changing the arithmetic; the characterisation tests must stay green through every step.</p>

${py(
  String.raw`
def subtotal(rows):
    return sum(row["price"] * row["qty"] for row in rows)


def bulk_discount(value):
    return value * 0.95 if value > 100 else value


class LegacyPricing:
    def total(self, rows):
        return round(bulk_discount(subtotal(rows)) * 1.05, 2)
`,
  "legacy_seam.py"
)}

<p>Now <code>bulk_discount</code> can be replaced by a policy object, tested at its boundaries, and changed without touching the total calculation. This is the same sequence as the Module 6 walkthrough, applied under the constraint that an existing caller must not notice.</p>

${table(
  ["Technique", "What it gives you", "Risk"],
  [
    ["Characterisation tests", "a behaviour baseline before touching code", "they freeze bugs as well as features"],
    ["Extract function", "a named seam for one decision", "mechanical, low risk if tests cover it"],
    ["Branch by abstraction", "new implementation beside the old one, selected at the edge", "two paths to maintain temporarily"],
    ["Strangler fig", "replace the system incrementally behind a facade", "requires routing and clear cutover criteria"],
    ["Golden master", "compare complete outputs over many inputs", "large, brittle fixtures if overused"],
  ]
)}

<h3>The strangler fig sequence</h3>
<p>Put a facade in front of the legacy component. Route one use case through a new implementation. Compare outputs and run both in parallel where possible. Move callers over one at a time. Delete the old path only when nothing calls it. The system is never offline and each step is reversible.</p>

${note(
  "Stop when change is safe, not when the code is beautiful",
  "A legacy module that is stable, isolated, and understood does not need rewriting. Refactoring is justified by the cost of the next change. If no change is coming, leave it and spend the effort where it buys something."
)}

${pitfall(
  "Rewriting under deadline",
  "A rewrite discards the accumulated knowledge encoded in the old system, including the edge cases nobody documented. If a rewrite is genuinely necessary, use the old system as an oracle: characterisation tests and parallel runs, not a big-bang cutover."
)}
`,
    },
    {
      id: "packaging",
      title: "10.5 Packaging, types, and shipping",
      html: `
<p>Delivery is part of design. A program that runs only on its author's machine, with unstated dependencies and no entry point, is not finished. The good news is that a small Python project needs very little packaging.</p>

${shell(
  String.raw`
shipping/
  pyproject.toml
  README.md
  .gitignore
  src/shipping/
    __init__.py
    domain/loan.py
    application/checkout.py
    infrastructure/memory_loans.py
    interface/cli.py
  tests/
    test_checkout.py
`,
  "src layout"
)}

<p>The <code>src</code> layout forces you to install the package before importing it, which catches accidental reliance on the working directory. One <code>pyproject.toml</code> declares metadata, dependencies, the test configuration, and the command-line entry point.</p>

${shell(
  String.raw`
[build-system]
requires = ["setuptools>=68"]
build-backend = "setuptools.build_meta"

[project]
name = "shipping"
version = "0.1.0"
description = "A small shipping calculator"
requires-python = ">=3.11"
dependencies = []

[project.optional-dependencies]
dev = ["pytest>=8", "mypy>=1.8"]

[project.scripts]
shipping = "shipping.interface.cli:main"

[tool.pytest.ini_options]
testpaths = ["tests"]
addopts = "-q"

[tool.mypy]
strict = true
`,
  "pyproject.toml"
)}

<p>The <code>[project.scripts]</code> table turns a function into an installed command. The function must accept no required arguments and return nothing; <code>argparse</code> handles the rest.</p>

${py(
  String.raw`
import argparse

from shipping.domain.pricing import ExpressPricing, shipping_fee


def main(argv=None):
    parser = argparse.ArgumentParser(prog="shipping")
    parser.add_argument("weight", type=float)
    parser.add_argument("--express", action="store_true")
    args = parser.parse_args(argv)

    pricing = ExpressPricing() if args.express else None
    print(f"{shipping_fee(args.weight, pricing=pricing):.2f}")


if __name__ == "__main__":
    main()
`,
  "src/shipping/interface/cli.py"
)}

<p>Passing <code>argv</code> in makes the entry point testable: <code>main(["2.0", "--express"])</code> runs the same code path as the installed command without spawning a process. Keep the CLI thin: parse, call a use case, format the result. Notice that the interface layer imports the domain; the domain knows nothing about the command.</p>

${shell(
  String.raw`
python -m venv .venv
source .venv/bin/activate

# on Windows PowerShell: .venv\Scripts\Activate.ps1

python -m pip install -e ".[dev]"
python -m pytest
python -m mypy src
shipping 2.0 --express
`,
  "terminal"
)}

${tip(
  "Type hints at the boundaries",
  "Annotate public functions, protocols, and dataclasses. Let inference handle locals. On legacy code, enable strict checking one module at a time rather than demanding a clean run on day one; a type checker that nobody can satisfy is ignored."
)}

<h3>What the README must answer</h3>
<ul>
  <li>What the program does, in two sentences.</li>
  <li>How to install and run it, with exact commands.</li>
  <li>How to run the tests.</li>
  <li>What the architecture is, and where the entry point lives.</li>
  <li>Which patterns were chosen and why, if the design uses them.</li>
  <li>Any known limitations, including the ones you did not have time to fix.</li>
</ul>

<p>The last item is not an admission of failure. It prevents the next person from assuming a known gap is a bug they introduced.</p>

<h3>Repository hygiene</h3>
${shell(
  String.raw`
.venv/
__pycache__/
.pytest_cache/
.mypy_cache/
.coverage
htmlcov/
dist/
build/
*.egg-info/
`,
  ".gitignore"
)}

${shell(
  String.raw`
git init
git add src tests pyproject.toml README.md .gitignore
git commit -m "Add tested shipping calculator with CLI entry point"
`,
  "terminal"
)}

<p>Commit in small, coherent steps: one behaviour or refactor per commit, with a message that says why. Tags and semantic versions (<code>0.1.0</code>, <code>0.2.0</code>, <code>1.0.0</code>) are optional for a course project, but the habit of a reproducible, clean repository is not.</p>

${warn(
  "Never commit secrets",
  "No tokens, passwords, or local database files in Git. Keep configuration in environment variables, document the names in the README, and provide a <code>.env.example</code> with fake values. A secret in history remains there after deletion."
)}
`,
    },
    {
      id: "checklist",
      title: "10.6 The delivery checklist",
      html: `
<p>Use this list before you call a project finished — including the capstone. Each item is evidence, not a feeling.</p>

${table(
  ["Area", "Check", "Evidence"],
  [
    ["Behaviour", "The program does what the brief asks, including edge cases.", "A manual run of the happy path and the reject paths."],
    ["Tests", "Core rules have tests at boundaries and failure cases.", "<code>python -m pytest</code> passes from a clean checkout."],
    ["Isolation", "Tests need no network, database, or real clock.", "The suite passes with networking disabled."],
    ["Design", "Each pattern in the code names a variation it isolates.", "A short design note, or comments at the seam."],
    ["Dependencies", "Every dependency is declared and installable.", "<code>pip install -e .[dev]</code> in a fresh virtual environment."],
    ["Entry point", "One documented command runs the program.", "The README command, copied verbatim, works."],
    ["Errors", "Invalid input fails with a specific, actionable message.", "Try empty input, wrong types, and missing values."],
    ["Repository", "No secrets, caches, virtual environments, or database files committed.", "<code>git status</code> is clean after a test run."],
    ["Documentation", "README states purpose, setup, architecture, and limitations.", "A reader who has never seen the project can run it."],
    ["Review", "You can explain every non-obvious design decision out loud.", "The capstone design defence."],
  ],
  { caption: "Definition of done" }
)}

${tip(
  "Run the clean-checkout test",
  "Clone the repository into a new directory, create a fresh virtual environment, install from the README, and run the tests. Every undocumented step and undeclared dependency appears immediately. This single rehearsal catches more delivery defects than any other."
)}

${note(
  "What comes next",
  "The capstone brief asks you to apply this module directly: a designed domain, injected collaborators, a pytest suite, and a README that defends the architecture. Read the brief, then start with tests for the rules you are most afraid of getting wrong."
)}
`,
    },
  ],
  walkthrough: {
    title: "TDD a shipping calculator",
    intro:
      "Five red-green-refactor cycles. The first test fails for the right reason, the simplest implementation passes it, and each new requirement arrives as a test before it arrives as code. Commands are shown as you would run them.",
    steps: [
      {
        title: "Red: state the first behaviour",
        code: String.raw`
# shipping/pricing.py
def shipping_fee(weight_kg):
    return 0.0


# tests/test_pricing.py
from shipping.pricing import shipping_fee


def test_two_kilograms_costs_eight():
    assert shipping_fee(2.0) == 8.00
`,
        note: `<p>The stub returns a deliberately wrong value so the test fails on the assertion, not on an import error. A red test that fails for the wrong reason teaches nothing.</p>${shell(
          String.raw`
$ python -m pytest -q
F                                                              [100%]
E       assert 0.0 == 8.0
E        +  where 0.0 = shipping_fee(2.0)
1 failed in 0.02s
`,
          "terminal — red"
        )}`,
      },
      {
        title: "Green: the simplest rule that passes",
        code: String.raw`
class StandardPricing:
    def fee(self, weight_kg):
        if weight_kg <= 1:
            return 5.00
        if weight_kg <= 5:
            return 8.00
        return round(12.00 + (weight_kg - 5) * 1.50, 2)


def shipping_fee(weight_kg, pricing=None):
    if weight_kg <= 0:
        raise ValueError("weight must be positive")
    return (pricing or StandardPricing()).fee(weight_kg)
`,
        note: `<p>The tier boundaries are now explicit, and the invalid-weight guard is in place before anyone asks for it. The next test should pin the boundaries rather than repeating the middle of a range.</p>${shell(
          String.raw`
$ python -m pytest -q
1 passed in 0.01s
`,
          "terminal — green"
        )}`,
      },
      {
        title: "Refactor: parametrise the boundaries",
        code: String.raw`
import pytest

from shipping.pricing import shipping_fee


@pytest.mark.parametrize(
    "weight, expected",
    [(0.5, 5.00), (1.0, 5.00), (2.0, 8.00), (5.0, 8.00), (6.0, 13.50)],
)
def test_standard_tiers(weight, expected):
    assert shipping_fee(weight) == expected


@pytest.mark.parametrize("weight", [0, -1, -0.5])
def test_weight_must_be_positive(weight):
    with pytest.raises(ValueError, match="positive"):
        shipping_fee(weight)
`,
        note: `<p>Five tiers and three invalid inputs are now data. Adding a case is one tuple, and the failure message names the exact weight. This is the point of parametrisation: the rule is visible, not buried in repeated functions.</p>${shell(
          String.raw`
$ python -m pytest -q -k tiers
5 passed, 4 deselected in 0.01s
`,
          "terminal"
        )}`,
      },
      {
        title: "Extend: inject a second pricing strategy",
        code: String.raw`
class ExpressPricing:
    def __init__(self, base=None):
        self.base = base or StandardPricing()

    def fee(self, weight_kg):
        return round(self.base.fee(weight_kg) * 1.50, 2)


def test_express_multiplies_base_rate():
    assert shipping_fee(2.0, pricing=ExpressPricing()) == 12.00
`,
        note: `<p>Express pricing is a collaborator, not another branch inside <code>shipping_fee</code>. The function now depends on a role — an object with <code>fee</code> — so a new pricing scheme is a new class, and the existing tiers are untouched. This is Strategy, arrived at because the test demanded a seam.</p>${shell(
          String.raw`
$ python -m pytest -q -k express
1 passed, 9 deselected in 0.01s
`,
          "terminal"
        )}`,
      },
      {
        title: "Handle time, then refactor under green tests",
        code: String.raw`
from datetime import datetime


class SystemClock:
    def weekday(self):
        return datetime.now().weekday()


def shipping_fee(weight_kg, pricing=None, clock=None):
    if weight_kg <= 0:
        raise ValueError("weight must be positive")
    pricing = pricing or StandardPricing()
    clock = clock or SystemClock()

    fee = pricing.fee(weight_kg)
    if clock.weekday() >= 5:
        fee += 2.00
    return round(fee, 2)


def test_weekend_surcharge():
    class FixedClock:
        def weekday(self):
            return 5

    assert shipping_fee(1.0, clock=FixedClock()) == 7.00
`,
        note: `<p>Time enters through a one-method clock, so the weekend rule is tested deterministically. The production default is a system clock; the test supplies a fixed one. Run the full suite, then refactor the internals freely: the tests describe behaviour, so they survive changes to structure.</p>${shell(
          String.raw`
$ python -m pytest -q
$ python -m pytest --cov=shipping --cov-report=term-missing
`,
          "terminal"
        )}`,
      },
    ],
  },
  exercises: [
    {
      title: "A pytest suite for DateRange",
      prompt: `<p>Implement <code>DateRange(start, end)</code> with inclusive membership (<code>day in range</code>), a <code>days</code> property, an <code>overlaps</code> method, and a rejection of ranges whose end precedes their start. Then write a pytest suite that covers both boundaries, the inclusive length, reversed input, touching ranges, and disjoint ranges. Use a fixture and <code>parametrize</code>.</p>`,
      hint: "Inclusive membership is start <= day <= end; inclusive length is (end - start).days + 1. Touching ranges share one day and therefore overlap.",
      solution: `${py(
        String.raw`
from datetime import date


class DateRange:
    def __init__(self, start, end):
        if end < start:
            raise ValueError("end must not precede start")
        self.start = start
        self.end = end

    def __contains__(self, day):
        return self.start <= day <= self.end

    def overlaps(self, other):
        return self.start <= other.end and other.start <= self.end

    @property
    def days(self):
        return (self.end - self.start).days + 1
`,
        "date_range.py"
      )}
      ${py(
        String.raw`
from datetime import date

import pytest

from date_range import DateRange


@pytest.fixture
def week():
    return DateRange(date(2026, 3, 2), date(2026, 3, 8))


@pytest.mark.parametrize(
    "day, expected",
    [
        (date(2026, 3, 2), True),
        (date(2026, 3, 5), True),
        (date(2026, 3, 8), True),
        (date(2026, 3, 1), False),
        (date(2026, 3, 9), False),
    ],
)
def test_membership_boundaries(week, day, expected):
    assert (day in week) is expected


def test_inclusive_length(week):
    assert week.days == 7


def test_rejects_reversed_range():
    with pytest.raises(ValueError, match="precede"):
        DateRange(date(2026, 3, 8), date(2026, 3, 2))


def test_touching_ranges_overlap():
    left = DateRange(date(2026, 3, 1), date(2026, 3, 2))
    right = DateRange(date(2026, 3, 2), date(2026, 3, 3))
    assert left.overlaps(right)


def test_disjoint_ranges_do_not_overlap(week):
    later = DateRange(date(2026, 3, 9), date(2026, 3, 12))
    assert not week.overlaps(later)
`,
        "tests/test_date_range.py"
      )}
      <p>The suite has nine cases from five test functions, and every one of them names a boundary rather than a happy-path example. The reversed-range test asserts the message as well as the type, so a future refactor cannot replace the failure with a generic one. The imports are deliberately minimal: this implementation needs only <code>date</code>.</p>`,
    },
    {
      title: "Test a service with a fake repository and a fake clock",
      prompt: `<p>Using the <code>LoanService</code> from 10.2, write a test suite with an in-memory repository and a fixed clock. Cover: the due date is exactly fourteen days after the clock's date, the fourth active loan is refused, and a refused checkout does not write a loan. Then explain why both the success and failure paths assert the repository's state.</p>`,
      hint: "Create a fresh repository per test. For the refusal case, call checkout three times, assert the fourth raises, then assert active_loans is still 3.",
      solution: `${py(
        String.raw`
from datetime import date

import pytest

from loans import LoanService


class FakeLoanRepository:
    def __init__(self):
        self.loans = []

    def active_loans(self, member_id):
        return sum(1 for loan in self.loans if loan["member"] == member_id)

    def save(self, member_id, sku, due):
        self.loans.append({"member": member_id, "sku": sku, "due": due})


class FixedClock:
    def __init__(self, today):
        self._today = today

    def now(self):
        return self._today


def test_checkout_sets_due_date():
    repository = FakeLoanRepository()
    service = LoanService(repository, FixedClock(date(2026, 1, 5)))

    due = service.checkout("m1", "PEN-01")

    assert due == date(2026, 1, 19)
    assert repository.loans[0]["sku"] == "PEN-01"


def test_fourth_loan_is_refused_without_writing():
    repository = FakeLoanRepository()
    service = LoanService(repository, FixedClock(date(2026, 1, 5)))

    for index in range(3):
        service.checkout("m1", f"SKU-{index}")

    with pytest.raises(ValueError, match="limit"):
        service.checkout("m1", "SKU-3")

    assert repository.active_loans("m1") == 3
`,
        "tests/test_loan_service.py"
      )}
      <p>The failed call asserts repository state because the interesting bug is a limit check that runs too late — raising after the write. The test would pass a naive exception-only check and fail on the state assertion. That is the difference between testing that an error occurred and testing that the error had no side effect.</p>`,
    },
    {
      title: "Replace a global with injected settings",
      prompt: `<p>This service reads a module-level configuration dictionary, which makes every test share the same tax rate and makes parallel tests order-dependent. Refactor it to accept an immutable settings object, then write a test proving that two services can use different rates without interfering. Explain what the global version made difficult.</p>
      <pre><code>CONFIG = {"tax_rate": 0.08}

class ReportService:
    def total(self, subtotal):
        return round(subtotal * (1 + CONFIG["tax_rate"]), 2)</code></pre>`,
      hint: "Use a frozen dataclass for settings, take it in the constructor, and construct a service per test. Do not mutate the settings object anywhere.",
      solution: `${py(
        String.raw`
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    currency: str = "USD"
    tax_rate: float = 0.08


class ReportService:
    def __init__(self, settings: Settings):
        self.settings = settings

    def total(self, subtotal):
        return round(subtotal * (1 + self.settings.tax_rate), 2)


def test_settings_are_isolated_per_service():
    standard = ReportService(Settings(tax_rate=0.20))
    exempt = ReportService(Settings(tax_rate=0.0))

    assert standard.total(100) == 120.0
    assert exempt.total(100) == 100.0
`,
        "test_settings_injection.py"
      )}
      <p>The global version forced every test in the process to share one dictionary, so a test that changed the rate leaked into every test that ran afterwards, and test order became significant. The frozen settings object makes the dependency visible in the signature, lets each service have its own policy, and turns configuration into a value that can be passed, compared, and tested. Note that this is the same Dependency Inversion move as in Module 6: the policy depends on an injected value rather than on a module-level access point.</p>`,
    },
  ],
  quiz: [
    {
      q: "Which file and function naming does pytest discover by default?",
      options: [
        "Any <code>.py</code> file, any function.",
        "Files named <code>test_*.py</code> or <code>*_test.py</code>, with functions named <code>test_*</code>.",
        "Only files inside a <code>tests</code> package with a <code>main</code> function.",
        "Any function decorated with <code>@pytest.test</code>.",
      ],
      answer: 1,
      why: "Discovery is by convention, not registration. Misnamed files are silently skipped, which is a common reason for a 'missing' test.",
    },
    {
      q: "What is the main purpose of a pytest fixture?",
      options: [
        "To assert that a function returns the right value.",
        "To provide reusable arrangement (and cleanup) that tests request by name.",
        "To replace every collaborator with a mock.",
        "To measure code coverage.",
      ],
      answer: 1,
      why: "Fixtures set up shared state such as temporary files, sample objects, or patched configuration, and are torn down automatically.",
    },
    {
      q: "When is a fake preferable to a mock?",
      options: [
        "When the collaborator has behaviour the test depends on, such as an in-memory repository.",
        "Whenever the collaborator is a third-party API.",
        "When you need to assert an exact sequence of calls.",
        "Fakes are always preferable; mocks are obsolete.",
      ],
      answer: 0,
      why: "A fake implements the contract with simple behaviour, keeping tests readable and less coupled to call patterns. Mocks are for interaction assertions at boundaries.",
    },
    {
      q: "In a layered architecture, which dependency is correct?",
      options: [
        "Domain imports infrastructure to save entities.",
        "Application imports the web framework to read requests.",
        "Infrastructure implements interfaces defined by the application, and the domain imports nothing outward.",
        "Every layer imports every other layer through a shared utilities module.",
      ],
      answer: 2,
      why: "Dependencies point inward. Ports are owned by the application; adapters in infrastructure implement them. This is what makes use cases testable without I/O.",
    },
    {
      q: "What is a characterisation test for?",
      options: [
        "To assert the ideal behaviour the system should have.",
        "To pin the current behaviour of legacy code so a refactor can be proven behaviour-preserving.",
        "To measure performance before and after a change.",
        "To replace integration tests with unit tests.",
      ],
      answer: 1,
      why: "It documents what the code does now, including quirks, providing a safety net before restructuring. Fixing a quirk is a separate, deliberate change.",
    },
  ],
};
