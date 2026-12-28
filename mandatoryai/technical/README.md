# Technical Knowledge Base — AI Reading Guide

## Purpose

This folder contains curated engineering and security references for the Pharmacy ERP's primary AI engineering agent. This README is the **navigation and reading policy**: use it to select the next reference based on the task, understand why it matters, and avoid loading unrelated material.

These documents are guidance—not proof of the ERP's current implementation, a substitute for project workflow instructions, or an automatic compliance guarantee.

## Mandatory reading behavior for an AI agent

1. **Start here.** Identify the task, affected system boundary, sensitive data, and likely risks.
2. **Select references by relevance.** Read the specific technical document(s) listed below. Do not read every technical Markdown file for every small task; use the full set when conducting a broad security audit, architecture review, or security baseline assessment.
3. **Read the source file before relying on its summary.** Open the relevant linked Markdown file and use its actual scope/checklist. Follow the upstream official source when current details, exact requirements, examples, or version-sensitive guidance matter.
4. **Inspect the live ERP.** Check actual code, routes, middleware, services, schema, migrations, dependencies, configuration, tests, and caller/data flow as relevant. A reference must not cause the agent to invent files, APIs, fields, or current behavior.
5. **Apply selectively and critically.** Explain important trade-offs; don't blindly copy a recommendation, package, framework, or architecture. Prefer the smallest correct change consistent with security, existing conventions, and project constraints.
6. **Verify.** Add/run suitable tests and review security, tenant isolation, and data integrity. Report what was actually tested and what remains unverified.
7. **Keep truth clear.** These documents are curated knowledge. They do not establish that a control exists, that the ERP is secure, or that OWASP/ASVS compliance or certification has been achieved.

## How this folder works with mandatoryai/skills/

The repository also contains `mandatoryai/skills/`. The technical references and skills are complementary, not interchangeable:

- **Skills = how to work.** They define task procedures and engineering workflow (for example, discover the skill system, brainstorm/design, investigate/debug, plan, implement, test, review, and verify).
- **Technical references = what engineering/security guidance to consult.** They explain relevant Node.js, testing, OWASP, database, API, and security topics.
- **Repository instructions = governing rules.** Root `AGENTS.md` and [mandatoryai README](../README.md) define the agent's operating policy and required reading sequence.

For a task, the primary agent should first follow root `AGENTS.md` and `mandatoryai/README.md`, then load `mandatoryai/skills/using-superpowers/SKILL.md` and select only relevant skills. Use the task table below to open matching technical reference(s), then inspect live code and verify. Skills do not replace technical research or project inspection; technical references do not replace the skill workflow.

Do not load all skills and technical references by default. For broad audits, architecture/security reviews, or when the task crosses many security boundaries, deliberately widen the reading set and record the scope.

## First-choice references by task

| Task / problem | Read these first | Why |
|---|---|---|
| General Node.js backend implementation or module design | [Node.js Best Practices](./nodejs-best-practices.md) | Architecture boundaries, JS/Node patterns, async/errors, configuration, production, security and ERP guardrails. |
| Writing tests, fixing bugs, regression or CI work | [JavaScript Testing Best Practices](./javascript-testing-best-practices.md) | Test levels/design, async test correctness, integration safety, auth/session, pharmacy isolation, stock/financial invariants, CI. |
| API security, API hardening, endpoint review | [OWASP API Security Best Practices](./owasp-api-security-best-practices.md), [OWASP REST Security](./owasp-rest-security-cheat-sheet.md), [OWASP Cheat Sheet Series](./owasp-cheat-sheet-series.md) | API-specific risks and endpoint protections; choose focused sheets below for the vulnerability/control in question. |
| Signup, login, password, session, account recovery | [OWASP Authentication](./owasp-authentication-cheat-sheet.md), [Password Storage](./owasp-password-storage-cheat-sheet.md), [Session Management](./owasp-session-management-cheat-sheet.md); also [Forgot Password](./owasp-forgot-password-cheat-sheet.md) or [MFA](./owasp-multifactor-authentication-cheat-sheet.md) if those flows are involved | Authentication identity and lifecycle, secure password verifiers, session creation/expiry/revocation, safe recovery, optional stronger factors. |
| Roles, permissions, owner/admin/staff boundaries | [Authorization](./owasp-authorization-cheat-sheet.md), [Access Control](./owasp-access-control-cheat-sheet.md), [Multi-Tenant Security](./owasp-multi-tenant-security-cheat-sheet.md) | Server-side deny-by-default permission enforcement, least privilege, role boundaries and pharmacy/branch scope. |
| Record IDs, cross-pharmacy data access, tenant isolation | [IDOR Prevention](./owasp-idor-prevention-cheat-sheet.md), [Multi-Tenant Security](./owasp-multi-tenant-security-cheat-sheet.md), [Authorization](./owasp-authorization-cheat-sheet.md) | Object-level authorization and consistent tenant scope across queries, caches, jobs, exports and files. |
| Request schemas, validation, updates, client-controlled fields | [Input Validation](./owasp-input-validation-cheat-sheet.md), [Mass Assignment](./owasp-mass-assignment-cheat-sheet.md), [OWASP Secure Coding Practices](./owasp-secure-coding-practices.md) | Validate untrusted values and restrict writable fields so clients cannot set protected roles, pharmacy ownership, stock, payment, or audit data. |
| SQL, ORM, raw queries, database access | [SQL Injection Prevention](./owasp-sql-injection-prevention-cheat-sheet.md), [Database Security](./owasp-database-security-cheat-sheet.md) | Parameterization, safe dynamic query structure, least-privilege DB roles, exposure, secrets, backups and database hardening. |
| Sales, purchases, returns, stock, payments, accounting or other business workflows | [Business Logic Security](./owasp-business-logic-security-cheat-sheet.md), [JavaScript Testing Best Practices](./javascript-testing-best-practices.md), [Node.js Best Practices](./nodejs-best-practices.md) | Workflow abuse, business invariants, duplicate/replay/concurrent operations, transaction safety and regression tests. |
| Cookies, browser authentication, frontend/backend origins | [Session Management](./owasp-session-management-cheat-sheet.md), [CSRF Prevention](./owasp-csrf-cheat-sheet.md), [CORS Security](./owasp-cors-cheat-sheet.md), [HTTP Headers](./owasp-http-headers-cheat-sheet.md) | Cookie/session safety, state-changing request protection, trusted browser origins and browser defense-in-depth. Applicability depends on the actual browser/auth model. |
| HTTPS, certificates, proxy or secure connections | [Transport Layer Security](./owasp-transport-layer-security-cheat-sheet.md), [REST Security](./owasp-rest-security-cheat-sheet.md), [HTTP Headers](./owasp-http-headers-cheat-sheet.md) | Transport protection and secure HTTP configuration. Verify the real hosting/proxy/runtime setup before changing settings. |
| Logs, audit events, error responses, secrets | [Logging](./owasp-logging-cheat-sheet.md), [Error Handling](./owasp-error-handling-cheat-sheet.md), [Secrets Management](./owasp-secrets-management-cheat-sheet.md), [Node.js Best Practices](./nodejs-best-practices.md) | Safe diagnostics and audit trails, no secret/patient data leakage, sanitized API errors, secure configuration and secret rotation. |
| Uploads, downloads, attachments | [File Upload](./owasp-file-upload-cheat-sheet.md), [Multi-Tenant Security](./owasp-multi-tenant-security-cheat-sheet.md) | Upload content/size validation, safe storage, authorized downloads, tenant isolation and path traversal protection. Read only if this feature exists or is being planned. |
| Backend fetches user-supplied URLs or external integrations | [SSRF Prevention](./owasp-ssrf-prevention-cheat-sheet.md), [Secrets Management](./owasp-secrets-management-cheat-sheet.md) | Restrict outbound requests and protect internal networks, metadata endpoints and credentials. |
| WebSockets, real-time updates, pushed events | [WebSocket Security](./owasp-websocket-security-cheat-sheet.md), [Authorization](./owasp-authorization-cheat-sheet.md), [Multi-Tenant Security](./owasp-multi-tenant-security-cheat-sheet.md) | Authenticate connections, authorize each message, validate origin/schema, enforce tenant scope, and handle permission/session revocation. |
| Rate limits, report endpoints, heavy requests, cost/load risks | [Denial of Service](./owasp-denial-of-service-cheat-sheet.md), [Node.js Best Practices](./nodejs-best-practices.md), [API Security Best Practices](./owasp-api-security-best-practices.md) | Bound request and resource use, concurrency, payloads, query work and abuse-prone flows; consider application, DB and infrastructure together. |
| Dependency updates, package security, CI supply chain | [Vulnerable Dependency Management](./owasp-vulnerable-dependency-management-cheat-sheet.md), [JavaScript Testing Best Practices](./javascript-testing-best-practices.md) | Track advisories and lockfiles, assess compatibility/risk, update safely and run regression checks. |
| New major feature, design review, threat/risk analysis | [Threat Modeling](./owasp-threat-modeling-cheat-sheet.md), [OWASP ASVS](./owasp-asvs.md), [OWASP API Security Best Practices](./owasp-api-security-best-practices.md) | Identify assets, actors, trust boundaries and abuse cases; translate risks into applicable, verifiable security requirements. |
| Security review of existing code or change before merge | [Secure Code Review](./owasp-secure-code-review-cheat-sheet.md), [OWASP Secure Coding Practices](./owasp-secure-coding-practices.md), plus focused references based on findings | Trace input → validation → business logic → database/files/external services → output/logs; inspect high-risk boundaries and verify controls. |
| Broad security baseline, formal requirement tracking or audit preparation | [OWASP ASVS](./owasp-asvs.md), [OWASP API Security Best Practices](./owasp-api-security-best-practices.md), [OWASP Cheat Sheet Series](./owasp-cheat-sheet-series.md), then all applicable focused sheets | ASVS provides structured requirements and evidence tracking; API guidance and cheat sheets help understand and implement controls. Establish scope/version and evidence—do not claim compliance without assessment. |

## Technical reference catalogue

### General engineering and verification

- [Node.js Best Practices](./nodejs-best-practices.md) — general backend structure, JS/Node implementation, async/error handling, configuration, security, production and project-specific data-integrity guardrails.
- [JavaScript Testing Best Practices](./javascript-testing-best-practices.md) — unit/integration/API tests, async behavior, test design, database safety, ERP security/business cases, regression and CI.
- [OWASP API Security Best Practices](./owasp-api-security-best-practices.md) — API Security Top 10 risks and practical backend endpoint, authorization, tenant isolation, validation and abuse-control review.
- [OWASP Secure Coding Practices — Node.js and JavaScript](./owasp-secure-coding-practices.md) — secure implementation patterns for input, data access, sessions, authorization, errors, HTTP, transactions and Node-specific code.
- [OWASP Cheat Sheet Series](./owasp-cheat-sheet-series.md) — index/overview of practical OWASP security implementation guidance; use to locate the relevant focused sheet.
- [OWASP ASVS](./owasp-asvs.md) — versioned security verification requirements, applicability, evidence and gap tracking; not an automatic certification.

### Database and authentication foundation

- [SQL Injection Prevention](./owasp-sql-injection-prevention-cheat-sheet.md) — parameterized SQL, safe dynamic identifiers/allow-lists, ORM/raw query cautions and tenant-scoped query review.
- [Database Security](./owasp-database-security-cheat-sheet.md) — database exposure, least privilege, credentials, configuration, encryption, backups/recovery, monitoring and critical data protection.
- [Authentication](./owasp-authentication-cheat-sheet.md) — account identity, signup/login, credential verification, authentication protections and the boundary between authentication and authorization.

### Focused OWASP security sheets

- [Password Storage](./owasp-password-storage-cheat-sheet.md) — password hashing, salts, work factors, upgrades and credential handling.
- [Session Management](./owasp-session-management-cheat-sheet.md) — opaque session IDs, cookies, expiry, rotation, revocation and logout.
- [Authorization](./owasp-authorization-cheat-sheet.md) — server-side authorization, deny-by-default, role checks and pharmacy scope.
- [Access Control](./owasp-access-control-cheat-sheet.md) — least privilege, role boundaries and privileged operations.
- [Input Validation](./owasp-input-validation-cheat-sheet.md) — request schema, type, length, format, range, allowed values and semantic checks.
- [IDOR Prevention](./owasp-idor-prevention-cheat-sheet.md) — object-level authorization and scoped resource access.
- [Mass Assignment](./owasp-mass-assignment-cheat-sheet.md) — operation-specific writable fields and protection of sensitive model properties.
- [CSRF Prevention](./owasp-csrf-cheat-sheet.md) — protection for cookie-authenticated state-changing browser requests.
- [CORS Security](./owasp-cors-cheat-sheet.md) — trusted origins, credentials, methods, headers and preflight behavior.
- [REST Security](./owasp-rest-security-cheat-sheet.md) — HTTPS, endpoint authorization, input/output handling, safe errors and resource limits.
- [HTTP Security Headers](./owasp-http-headers-cheat-sheet.md) — browser headers such as CSP, framing protection, content-type and referrer policy.
- [Transport Layer Security](./owasp-transport-layer-security-cheat-sheet.md) — HTTPS/TLS, certificate validation, secure connections and renewal.
- [Logging](./owasp-logging-cheat-sheet.md) — security events, audit logging, correlation, log integrity and sensitive-data minimization.
- [Secrets Management](./owasp-secrets-management-cheat-sheet.md) — credentials, API keys, deployment secrets, access restrictions and rotation.
- [Error Handling](./owasp-error-handling-cheat-sheet.md) — safe client errors, internal diagnostics, fail-safe behavior and transaction failure handling.
- [File Upload](./owasp-file-upload-cheat-sheet.md) — upload validation, safe storage, download authorization and file-content risks.
- [SSRF Prevention](./owasp-ssrf-prevention-cheat-sheet.md) — safe server-side URL fetching, outbound network restrictions and redirect/DNS risks.
- [Multifactor Authentication](./owasp-multifactor-authentication-cheat-sheet.md) — MFA enrollment, privileged account protection, factor recovery and reset security.
- [Forgot Password](./owasp-forgot-password-cheat-sheet.md) — secure reset tokens, expiry, enumeration defenses, recovery and session revocation.
- [Business Logic Security](./owasp-business-logic-security-cheat-sheet.md) — workflow abuse, business invariants, duplicate/replay handling, concurrency and transaction safety.
- [Multi-Tenant Security](./owasp-multi-tenant-security-cheat-sheet.md) — pharmacy isolation across queries, cache, background jobs, exports, files and logs.
- [WebSocket Security](./owasp-websocket-security-cheat-sheet.md) — connection security, origin checks, message validation/authorization and session/permission changes.
- [Vulnerable Dependency Management](./owasp-vulnerable-dependency-management-cheat-sheet.md) — package advisories, lockfiles, CI scanning, safe updates and supply-chain controls.
- [Secure Code Review](./owasp-secure-code-review-cheat-sheet.md) — risk-focused data-flow review and security-sensitive code inspection.
- [Threat Modeling](./owasp-threat-modeling-cheat-sheet.md) — assets, actors, trust boundaries, attacker goals, abuse cases and risk-driven mitigations.
- [Denial of Service](./owasp-denial-of-service-cheat-sheet.md) — rate/resource limits, timeouts, expensive operations, concurrency and saturation protection.

## References to keep distinct

- AGENTS.md — repository-wide rules for how the AI agent must work.
- mandatoryai/README.md — overall AI engineering workflow and project guidance.
- mandatoryai/skills/ — task procedures such as investigation, planning, debugging, testing, review and verification.
- mandatoryai/technical/README.md — this technical reference navigation and reading policy.
- Live source code, schema, migrations, tests, runtime/dependencies and current official documentation — determine actual project behavior and implementation facts.

## ERP safety rules to remember while using technical references

- Backend authorization is authoritative; frontend visibility or validation is not a security boundary.
- Derive pharmacy/tenant access from authenticated server-side membership and validate every protected resource/action.
- PostgreSQL or the actual durable database remains authoritative for inventory, batches, sales, purchases, returns, payments, accounting and history. Redis may support ephemeral sessions/cache/coordination, not permanent business truth.
- Preserve historical business records. Use transactions and appropriate concurrency controls for critical multi-step stock/financial operations.
- Inspect schema, migrations, constraints, indexes, data access and existing conventions before database changes.
- Do not introduce a dependency, framework, service, abstraction or architecture merely because a reference mentions it.
- Do not claim a control is implemented, a security assessment passed, or OWASP/ASVS compliance exists without code-level evidence and a clearly scoped verification process.

## Upstream sources and maintenance

These are independently written curated summaries that link to upstream material; they are not full copies of the standards or cheat sheets. Consult official sources for current details, exact requirements, versions, examples, and license terms. Update this guide when technical files are added, renamed, removed or materially change scope. Keep links accurate and avoid treating the number of documents read as a security metric.
