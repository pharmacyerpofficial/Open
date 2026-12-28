# Node.js Best Practices — Curated Engineering Reference

**Purpose:** Give the Pharmacy ERP's single primary agent practical Node.js engineering knowledge to consult during implementation and review. This is a selective summary, not a replacement for the upstream living guide or official documentation.

## Source and attribution

Based on themes from [goldbergyoni/nodebestpractices](https://github.com/goldbergyoni/nodebestpractices), by Yoni Goldberg and contributors. The upstream project describes its 2026 edition as a growing compilation of 80+ practices and marks selected newer/updated material. It is licensed under **CC BY-SA 4.0**; this independently written summary links to and attributes the source rather than reproducing its chapters verbatim. When redistributing substantial adaptations, review and comply with the upstream license.

Upstream source: https://github.com/goldbergyoni/nodebestpractices

## How the agent should apply it

- Consult the section matching the current task, not the whole guide for every change.
- First inspect the ERP's actual structure, patterns, package versions, tests, and runtime. Do not impose an example architecture onto existing code without a justified migration.
- Distinguish principles from implementation choices. A practice may be valid while its suggested package or framework is unnecessary here.
- For current API behavior, supported Node versions, or security advisories, verify against official/current documentation.
- If a recommendation conflicts with project constraints, security, correctness, or simpler established patterns, explain the conflict and choose based on evidence.
- Do not add dependencies, services, abstractions, or layers merely because an article mentions them.

## Architecture and boundaries

- Organize code around cohesive business capabilities; keep related routes, domain rules, and persistence concerns discoverable.
- Keep HTTP/controller concerns at the web boundary. Domain and service logic should not depend unnecessarily on request/response objects, so it can be reused and tested from other entry points.
- Separate responsibilities when it improves clarity and change safety, but avoid creating layers or microservices without a real need.
- Define clear module interfaces; avoid importing another module's private internals.
- Keep side effects (database/network access, timers, process changes) inside explicit functions or controlled initialization. Avoid surprise work at import time.

Upstream topics: [Architecture](https://github.com/goldbergyoni/nodebestpractices#1-project-architecture-practices)

## Configuration and secrets

- Validate required configuration at startup and fail early with actionable internal errors.
- Keep secrets out of source, logs, client responses, and committed example files; use environment/config injection appropriate to deployment.
- Make configuration discoverable and environment-aware; avoid scattered reads of process.env throughout business logic.
- Defaults must be deliberate and safe. Never silently substitute insecure values for missing production secrets.

Upstream topic: [Environment-aware, secure configuration](https://github.com/goldbergyoni/nodebestpractices#14-use-environment-aware-secure-and-hierarchical-config)

## Async behavior and error handling

- Prefer async/await or promises with explicit awaited work; do not accidentally return before important operations complete.
- Centralize consistent HTTP error mapping while preserving useful error context internally.
- Distinguish expected operational failures (invalid input, unavailable dependency, conflict) from programming defects; don't disguise defects as successful responses.
- Handle process-level failures and shutdown deliberately. Stop accepting new work, allow bounded cleanup, and close resources without hanging forever.
- Catch errors at boundaries where they can be translated, logged safely, or used to trigger cleanup—not indiscriminately in every function.
- Never expose stack traces, secrets, SQL details, or internal implementation data to API clients.
- Add tests for error paths and ensure logs have useful correlation context without sensitive payloads.

Upstream topic: [Error handling](https://github.com/goldbergyoni/nodebestpractices#2-error-handling-practices)

## JavaScript and Node style

- Follow the repository's existing style and lint rules; use strict equality, const by default, clear names, and explicit module exports.
- Prefer readable native language/platform features over extra utility dependencies when they solve the need well.
- Avoid dynamic module loading or eval-like behavior with untrusted input.
- Keep module initialization predictable and avoid hidden global state.
- Don't introduce TypeScript or a new framework into this JavaScript project unless the user requests it and the trade-off is assessed.

Upstream topic: [Code style](https://github.com/goldbergyoni/nodebestpractices#3-code-style-practices)

## Testing and quality

- Prioritize tests at API/component boundaries because they exercise request validation, routing, middleware, services, and integrations together; add unit tests where focused logic benefits from them.
- Use clear test names describing behavior, condition, and expected result. Structure tests so setup, action, and assertions are easy to follow.
- Isolate test data; avoid shared mutable fixtures that make tests order-dependent.
- Test middleware and error paths, not only successful requests.
- Cover valid inputs, invalid inputs, authorization failures, boundary values, persistence outcomes, and regressions according to risk.
- Use realistic integration tests for database and external-service behavior when mocks could hide important issues.
- Keep Node runtime versions consistent across local, CI, and deployment; lock dependencies and use reproducible installs.
- Coverage is a signal for gaps, not proof of correctness. Passing tests are evidence, not a guarantee.

Upstream topics: [Testing and quality](https://github.com/goldbergyoni/nodebestpractices#4-testing-and-overall-quality-practices) and [Node.js testing guide](https://github.com/goldbergyoni/nodejs-testing-best-practices)

## Security

- Treat every request and external value as untrusted. Validate shape, type, length, ranges, and allowed values at API boundaries; enforce business invariants again where needed.
- Use parameterized database operations or a safe ORM/query interface; never build SQL by concatenating user-controlled values.
- Apply authentication, authorization, and pharmacy/tenant ownership checks server-side on every protected operation. UI hiding is not a security boundary.
- Limit payload size, request concurrency/rate, and expensive work to reduce abuse and resource exhaustion.
- Store password verifiers using a suitable modern password-hashing approach; never store plaintext passwords or log secrets.
- Configure security headers and CORS intentionally. CORS is not authentication or authorization.
- Avoid unsafe output rendering, redirects, regex patterns, eval, and dynamic imports from untrusted values.
- Return minimal safe errors; scan dependencies regularly and review security updates.
- Run with least privilege, including a non-root runtime where the deployment model supports it.
- Consider abuse cases and fail-safe behavior; don't add a control without testing its actual enforcement path.

Upstream topic: [Security](https://github.com/goldbergyoni/nodebestpractices#6-security-practices)

## Production readiness and operations

- Use a supported Node.js LTS release and reproducible dependency installation; inspect advisories before upgrades.
- Make health/readiness semantics explicit; readiness should reflect whether the service can safely serve requests, not just whether the process exists.
- Add structured, useful logs and request/transaction correlation IDs; never log credentials or sensitive pharmacy/patient data.
- Monitor errors, latency, resource use, and dependency health with a proportionate setup.
- Handle graceful shutdown and bounded timeouts. Ensure the deployment platform and app agree on process lifecycle and health checks.
- Keep app servers stateless where practical; store durable business state in the database, not process memory or Redis cache.
- Measure performance before optimizing. Avoid blocking the event loop with CPU-heavy work; protect memory and concurrency under load.
- Prefer deployment practices that make rollback, health validation, and configuration safety possible.

Upstream topics: [Production](https://github.com/goldbergyoni/nodebestpractices#5-going-to-production-practices), [Performance](https://github.com/goldbergyoni/nodebestpractices#7-performance-practices), and [Docker](https://github.com/goldbergyoni/nodebestpractices#8-docker-practices)

## Pharmacy ERP-specific guardrails

These are project constraints, not claims from the upstream Node.js guide:

- PostgreSQL/database records remain the source of truth for inventory, batches, sales, purchases, returns, payments, and accounting.
- Redis may support ephemeral sessions/cache/coordination but must not become permanent stock or financial truth.
- Enforce pharmacy ownership and permissions in backend/service/database paths; never trust client-supplied pharmacy IDs or permission flags without authorization checks.
- Use transactions and appropriate concurrency controls for operations that must preserve inventory or financial consistency.
- Preserve historical business records; do not casually delete or overwrite transactions.
- Inspect current schema, migrations, constraints, and indexes before database changes.

## Decision checklist

Before applying a recommendation, ask:

1. What concrete problem or risk does this practice solve in this task?
2. Does the current code already solve it adequately?
3. What complexity, dependency, runtime, security, or migration cost does it introduce?
4. Is there a simpler solution with equivalent correctness?
5. How will the behavior be verified and regression-tested?

A best practice is useful only when it improves this system under its real constraints.
