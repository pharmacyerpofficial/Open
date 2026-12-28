# JavaScript Testing Best Practices

A curated testing guide for the Pharmacy ERP's primary engineering agent. It focuses on reliable tests for a Node.js backend written in plain JavaScript, while remaining framework-neutral unless the repository has already selected a tool.

## Purpose and rules

- Tests should verify observable behavior and important business/security guarantees—not merely execute lines.
- Start by inspecting the live repository: Node version, package scripts, module format (CommonJS/ESM), current test framework, test layout, database setup, and CI. Follow established conventions unless evidence justifies a change.
- Prefer the smallest test setup that meets project needs. Node's built-in `node:test` and `node:assert/strict` are a viable baseline; do not add Jest, Vitest, Supertest, or another dependency without checking the existing stack and explaining its value.
- Tests are executable evidence, not a guarantee of correctness. Combine tests with code review, security reasoning, and relevant operational checks.

## Test levels

### Unit tests
Test a focused function or module with controlled inputs. Use them for deterministic business rules, input normalization, calculations, permission decisions, and error mapping. Keep units independent of network, filesystem, and real database state where practical.

### Integration tests
Test interactions between real components at a meaningful boundary: service + database, session middleware + session store, or transaction + repository. Prefer a disposable test database/schema or isolated test data. Never point destructive test setup at production or an unverified database.

### API / end-to-end tests
Exercise HTTP behavior from request to response, including routing, middleware, validation, authentication, authorization, persistence, and response format. Test critical flows end-to-end, but keep the suite focused enough to run reliably in CI.

Choose test level based on the risk and behavior. Avoid testing every internal call in isolation when a higher-level observable contract is more valuable.

## Test design

- Name tests by behavior and expected result: `rejects a sale when the requested batch has insufficient available stock`.
- Arrange, Act, Assert (or Given, When, Then); keep setup and assertions easy to understand.
- One test should primarily prove one behavior. Multiple assertions are fine when they establish one coherent outcome, including state changes and invariants.
- Include representative valid inputs, invalid inputs, boundary values, missing fields, wrong types, empty values, and unexpected dependency failures where relevant.
- Test both success and failure paths. For errors, assert the meaningful error type/code/status and relevant state outcome—not fragile full stack traces or incidental wording.
- Prefer deterministic test data and explicit expected results. Avoid random data unless the seed is fixed and the randomness tests a real requirement.
- Do not assert implementation details that can change without changing the contract.
- Keep tests readable; avoid giant fixtures, deep nesting, opaque helper layers, or excessive shared setup.

## Async JavaScript and Node.js

- Use `async`/`await` for clear asynchronous tests and ensure every promise is awaited or returned. An unawaited promise can let a test pass before its assertions or failure occur.
- Verify rejected promises with the framework's supported rejection assertions or explicit try/catch; do not accidentally swallow errors.
- Use timeouts only to detect hangs or bound genuinely time-sensitive behavior; avoid arbitrary sleeps as synchronization.
- For timers, retries, expiration, or scheduled behavior, prefer controllable clocks/fake timers when supported and verify compatibility with the project's runtime/framework.
- Clean up servers, sockets, timers, database connections, temporary files, and other handles. A test process that hangs often indicates leaked resources or incomplete teardown.
- Avoid concurrent execution when tests share mutable database rows, global state, ports, or fixtures. Enable concurrency only after isolation is demonstrated.

## Mocking and test doubles

- Mock external or nondeterministic boundaries when necessary: third-party APIs, email/SMS providers, clocks, or costly infrastructure.
- Do not mock the core business logic or database behavior in tests whose purpose is to verify persistence, constraints, transactions, or query correctness.
- Prefer small explicit stubs/fakes over elaborate mocks when adequate.
- Verify important integration behavior against the real supported database engine; a mock or different database cannot prove SQL constraints, locking, isolation, or transaction semantics.
- Avoid assertions about private call counts unless the count itself is a required contract (for example, a rate-limiting or performance guard).

## Pharmacy ERP critical test areas

### Authentication and sessions
- Valid and invalid credentials; account state and login policy.
- Session ID rotation at authentication or privilege changes where required; invalid, expired, revoked, and unknown sessions.
- Logout/revocation invalidates server-side session state.
- Permission or membership changes take effect according to the actual session/cache invalidation design.
- Session cookies and responses follow configured security requirements; test the real middleware/configuration rather than only helper functions.

### Authorization and pharmacy isolation
- Backend rejects missing, insufficient, stale, or forged permissions; frontend visibility is never the security boundary.
- User from Pharmacy A cannot read or mutate Pharmacy B's records by changing IDs, query parameters, body fields, or branch identifiers.
- Branch access is validated server-side on every relevant operation.
- Owner/admin/employee permission boundaries and role changes are tested, including negative cases.
- Test cross-tenant access for read, create, update, delete/void, reports, exports, and related endpoints as applicable.
- Ensure unauthorized attempts do not leak sensitive record details and do not mutate data.

### Inventory and financial integrity
- Batch-level stock, expiry, returns, purchase/sale adjustments, and availability rules.
- Concurrent sales or stock updates cannot oversell or produce inconsistent balances.
- Multi-step operations either commit all required changes or roll back all of them.
- Historical sales, stock movements, payments, and accounting records are not silently overwritten or lost.
- Idempotency/duplicate submission behavior where the API promises it.
- Validate totals, rounding, discounts, taxes/fees when applicable, and reconciliation invariants against established business rules.

### API validation and reliability
- Missing/extra/malformed fields and invalid types/ranges are rejected consistently.
- Client-supplied pharmacy, owner, role, price, stock, or audit fields cannot override server-authoritative values.
- Error responses have stable, safe formats and avoid leaking stack traces, secrets, or internal database details.
- Rate limits, payload limits, pagination, and abuse controls are tested when implemented.

## Database test safety and quality

- Inspect schema, migrations, constraints, indexes, and database engine before writing integration tests.
- Use isolated test data and predictable cleanup; prefer transactions or per-test namespaces when suitable, while recognizing that transaction wrapping may not work for every concurrency or API test.
- Never use production credentials or real pharmacy/patient data in test fixtures.
- Test constraints and failure behavior at the database boundary, not only in JavaScript validation.
- Test race-sensitive stock/payment workflows with realistic concurrency where feasible; simple sequential tests do not prove race safety.
- Verify rollback and post-failure state for operations that must be atomic.

## Regression-driven debugging

When fixing a bug:
1. Reproduce it or establish the failing behavior with a focused test.
2. Identify the first point where actual behavior diverges from expected behavior.
3. Write a regression test that fails before the fix, when practical.
4. Make the focused change.
5. Run the regression test and relevant surrounding suites.
6. Review whether the test proves the underlying cause was addressed rather than merely hiding the symptom.

## Coverage and CI

- Use coverage to identify untested areas, not as a target that replaces risk-based test design.
- Prioritize security boundaries, business invariants, transaction paths, and high-impact failure cases over trivial lines.
- CI should run a reproducible test command from a clean checkout and fail on test failures, unhandled errors, or required checks that are missing.
- Keep CI test configuration aligned with the local runtime and package lockfile.
- Separate fast unit tests from slower integration/API suites only when that improves feedback; ensure critical suites still run in the required pipeline.
- Diagnose flaky tests; do not repeatedly rerun or skip them to make CI appear green.
- Report exactly which commands and suites were run, their results, and any blocked/unrun checks.

## Agent workflow for testing tasks

1. Inspect the code and test infrastructure before choosing a framework or writing tests.
2. State expected behavior and risk briefly for substantial work.
3. Add the smallest useful test set: normal case, invalid case, boundary/edge case, and security/data-integrity case as appropriate.
4. Keep test changes related to the requested work; do not refactor the whole test suite unnecessarily.
5. Run focused tests first, then the relevant broader suite, lint/type/build checks if configured.
6. Review test quality, isolation, cleanup, false-positive risk, and whether assertions match actual requirements.
7. Report changes, exact verification performed, failures, limitations, and residual risk honestly.

## Reference sources

- Node.js Test Runner (official): https://nodejs.org/api/test.html
- Node.js Learn — Using the Test Runner: https://nodejs.org/learn/test-runner/using-test-runner
- Node.js core — Writing tests: https://github.com/nodejs/node/blob/main/doc/contributing/writing-tests.md
- Jest — Asynchronous testing: https://jestjs.io/docs/asynchronous.html
- Vitest — Writing tests: https://vitest.dev/guide/learn/writing-tests
- Better Tests — JavaScript testing practices (Jest-oriented community guide): https://bettertests.js.org/

Use official documentation for exact APIs and version compatibility. Community best-practice lists are useful ideas, not mandatory rules or a substitute for repository inspection.
