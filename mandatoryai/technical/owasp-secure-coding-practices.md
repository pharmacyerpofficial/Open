# OWASP Secure Coding Practices — Node.js and JavaScript

A curated secure-coding reference for the Pharmacy ERP's primary engineering agent. It translates security principles into implementation and review habits for a Node.js backend written in JavaScript. It does not replace OWASP standards, official runtime documentation, or inspection of the live code.

## Operating principles

- Treat all external input as untrusted: HTTP path/query/header/body, cookies, uploaded files, imported data, third-party API responses, and client-controlled IDs.
- Enforce security in the backend and database layer. Frontend checks are usability aids, not security boundaries.
- Prefer explicit allowlists, least privilege, safe defaults, parameterized queries, and fail-closed behavior.
- Keep security controls understandable and centralized where consistency benefits the system; avoid unnecessary abstractions.
- Do not reveal secrets, sensitive records, stack traces, internal database details, or authorization logic in client responses.
- Inspect existing code, dependencies, runtime, schemas, and deployment configuration before choosing a fix or adding a package.

## Input validation and data flow

- Validate inputs at the API boundary for shape, type, length, format, allowed values, and business constraints.
- Validate path parameters, query parameters, headers, and body separately; do not assume JSON body validation covers the whole request.
- Use allowlists for accepted properties and operations. Reject or deliberately handle unknown fields based on the API contract.
- Normalize input only when normalization is well-defined and does not change meaning unexpectedly.
- Use server-derived identity, pharmacy/branch scope, roles, prices, stock values, and audit metadata rather than trusting client-supplied equivalents.
- Validate state transitions, not just individual fields: a valid value may still be invalid in the current business state.
- Avoid double decoding, inconsistent normalization, or validation performed on one representation while a different representation is used downstream.
- Set payload and field-size limits to protect memory, logs, and database resources.

## Injection and database access

- Use parameterized queries or safe ORM query construction for values.
- Never concatenate untrusted strings into SQL, shell commands, LDAP queries, or other executable expressions.
- For dynamic sort keys, column names, or operators that cannot be parameterized, map user choices to a strict allowlist of known identifiers.
- Avoid executing user-provided code, templates, expressions, or serialized functions.
- Inspect generated SQL and ORM behavior when query construction is complex or security-sensitive.
- Use least-privilege database credentials; separate runtime privileges from migration/admin privileges where practical.
- Keep transaction boundaries explicit for multi-step stock, sale, return, purchase, and payment operations. Verify concurrency behavior with the actual database.

## Authentication, sessions, and secrets

- Use established, maintained authentication and password-hashing mechanisms; follow current OWASP Password Storage guidance and avoid custom cryptography.
- Store password hashes with a suitable password-hashing algorithm and parameters; never store plaintext or reversible password encryption.
- Generate opaque session identifiers using a cryptographically secure random source; do not use timestamps, predictable counters, or Math.random for security tokens.
- Store session state server-side where that is the project's chosen model; validate session existence, expiry, revocation, and account status on protected requests.
- Rotate session identifiers at appropriate authentication/privilege boundaries and prevent old identifiers from remaining valid when rotation is required.
- Configure cookie flags based on deployment and threat model: Secure, HttpOnly, and appropriate SameSite; assess CSRF protection for cookie-authenticated state-changing requests.
- Keep secrets out of source control, client bundles, logs, test fixtures, and error responses. Use environment or managed secret storage with controlled access.
- Avoid exposing whether a user account exists during login or recovery flows unless the product/security policy explicitly accepts that risk.
- Rate-limit login, password recovery, verification, and other abuse-prone authentication endpoints.

## Authorization and tenant isolation

- Separate identity (who is calling) from permission (what they may do) and object scope (which pharmacy/branch/record).
- Apply deny-by-default authorization to protected operations.
- Verify permissions on every request, for the specific action and resource; don't assume access to a list grants access to every object in it.
- Resolve pharmacy/branch scope from trusted membership/session context and verify requested scope against that membership.
- Ensure tenant filters are included in reads and writes, not only in an earlier UI or route check.
- Validate every related object reference (e.g., sale's customer, item, batch, branch) for correct tenant and business relationship.
- Never trust role, owner, pharmacy ID, or permission fields supplied by the client.
- Permission caches must have explicit invalidation/versioning and a bounded stale-access policy. Revoked access must not remain effective indefinitely.
- Test cross-pharmacy read/write, nested-ID tampering, privilege escalation, alternate routes, and exports.

## Error handling and logging

- Catch errors at appropriate boundaries, preserve internal diagnostics, and return stable safe responses.
- Do not expose stack traces, raw database errors, secret values, filesystem paths, or internal service details to clients in production.
- Avoid empty catch blocks and broad error suppression. Unexpected failures should be observable and should not be converted into misleading success.
- Log security-relevant events, authentication failures, authorization denials, suspicious validation patterns, and critical business actions with correlation IDs where useful.
- Do not log passwords, session IDs, access tokens, full sensitive patient/pharmacy records, or payment secrets.
- Sanitize log fields against newline/control-character injection and restrict access to logs.
- Keep audit records distinct from ordinary debug logs where business traceability is required.

## API and HTTP protections

- Use HTTPS in production and verify TLS termination, proxy trust, and secure-cookie configuration end-to-end.
- Apply authentication and authorization consistently to protected routes; explicitly identify intentionally public routes.
- Configure CORS to the known frontend origins and required methods/headers. CORS is not authentication and does not stop non-browser clients.
- Apply request size limits, rate limits, timeouts, pagination bounds, and concurrency controls appropriate to endpoint risk.
- Use safe response schemas and avoid returning full database objects by default.
- Validate content types and reject unexpected request formats where appropriate.
- Avoid unsafe redirects and user-controlled destination URLs; if outbound URL fetching exists, assess SSRF protections.
- Keep API route/version inventory and remove obsolete or test-only endpoints deliberately.

## Business-critical integrity and concurrency

- Treat inventory, batches, expiry, sales, returns, payments, and accounting as authoritative business records.
- Use database transactions for operations that must commit or roll back together.
- Enforce critical constraints at the database boundary when possible; application validation alone cannot protect against concurrent requests or alternate write paths.
- Use atomic updates, locking, or other database-supported concurrency control based on inspected schema and actual access patterns.
- Define duplicate request and retry behavior. Use idempotency where the business/API contract requires it.
- Preserve historical transaction and stock-movement records; prefer explicit void/reversal workflows over destructive edits when required by established domain rules.
- Redis may assist with sessions, caching, coordination, or rate limiting, but must not become the durable source of truth for stock, payments, or accounting.
- Test rollback, duplicate submissions, concurrent sales, stale permissions, and cross-tenant writes.

## Files, uploads, and external integrations

- If file uploads exist, validate extension, media type, content, size, storage location, and access permissions; do not trust client filenames or MIME headers alone.
- Store uploaded files outside executable/public paths where practical, use generated names, and enforce authorization on retrieval.
- Scan or safely process files when the threat model and supported formats warrant it; do not execute uploaded content.
- Treat third-party API data as untrusted; validate response structure and values before persistence or use.
- Set timeouts, bounded retries, and response-size limits on integrations; avoid retry storms and unsafe error forwarding.
- Restrict outbound destinations and credentials to the minimum needed.

## Node.js-specific practices

- Keep dependencies limited and maintained; review package provenance, lockfile changes, lifecycle scripts, and security advisories.
- Avoid unsafe dynamic evaluation and prototype-pollution-prone merging of arbitrary objects.
- Use explicit object construction or safe allowlisted property copying instead of merging untrusted objects into privileged configuration or models.
- Avoid leaking secrets through process arguments, debug endpoints, environment dumps, heap snapshots, or error reporting.
- Handle asynchronous errors and rejected promises deliberately; avoid unhandled rejections and fire-and-forget security-sensitive operations.
- Set resource limits and timeouts at appropriate layers; don't assume the event loop can safely absorb unbounded work.
- Configure reverse-proxy trust only for known proxies; incorrect trust settings can allow spoofed client IP/protocol headers.

## Secure implementation and review workflow

1. Identify assets, attacker-controlled inputs, trust boundaries, and the expected security/business contract.
2. Inspect current route → middleware → service → repository/database flow and existing conventions.
3. Choose a focused control that fits the architecture; explain trade-offs if a new dependency or structural change is needed.
4. Add tests for the allowed path, denied path, invalid input, and important boundary or concurrency cases.
5. Review data leakage, tenant scope, transaction behavior, logging, and error paths.
6. Run the focused tests and relevant broader checks; inspect actual output and database state where applicable.
7. Report what changed, what was verified, what wasn't tested, and residual risks. Never claim security certification based only on this guide.

## Review checklist

- [ ] All untrusted input validated at the correct boundary
- [ ] No injection-prone query/command construction
- [ ] Authentication consistently applied to protected routes
- [ ] Authorization checks action + object + pharmacy/branch scope
- [ ] Privileged fields are server-controlled
- [ ] Responses expose only necessary data
- [ ] Sessions, cookies, secrets, and revocation are handled safely
- [ ] Rate, payload, pagination, timeout, and concurrency limits considered
- [ ] Errors are safe for clients and useful for secure internal diagnostics
- [ ] Sensitive logs and audit data are minimized and protected
- [ ] Critical business writes are atomic and concurrency-safe
- [ ] Tests cover unauthorized access, malformed input, failures, and state integrity
- [ ] Dependencies and deployment configuration reviewed for the change

## Official references

- OWASP Secure Coding Practices: https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/
- OWASP API Security Top 10 (2023): https://owasp.org/API-Security/editions/2023/en/0x00-header/
- OWASP ASVS: https://asvs.owasp.org/
- Node.js Security Best Practices: https://nodejs.org/en/learn/getting-started/security-best-practices
- Node.js documentation: https://nodejs.org/api/

Use current official references for detailed requirements and APIs. This is a curated engineering guide, not a complete security standard or assurance of compliance.
