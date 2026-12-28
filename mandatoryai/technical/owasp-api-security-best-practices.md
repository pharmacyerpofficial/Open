# OWASP API Security Best Practices

A practical API security reference for the Pharmacy ERP's primary engineering agent. This guide is based on the OWASP API Security Top 10 (2023), OWASP Cheat Sheet Series, and OWASP ASVS. It is a security review and implementation aid—not a claim that the ERP is secure or compliant.

## How to use this guide

1. Inspect the live routes, middleware, authentication/session model, authorization logic, schemas, database queries, and API response conventions before proposing changes.
2. Identify the API's assets, trust boundaries, caller identity, pharmacy/branch scope, and expected permissions.
3. Use the OWASP API Security Top 10 as a risk taxonomy; use Cheat Sheets for practical controls and ASVS for verifiable requirements.
4. Apply controls at the backend and data-access boundaries. Frontend validation and hidden UI elements are not security controls.
5. Add focused tests for the vulnerability and its negative cases, run relevant suites, and report evidence and remaining gaps.
6. Do not blindly add gateways, microservices, libraries, or architecture layers. Choose controls compatible with the existing system and explain meaningful trade-offs.

## OWASP API Security Top 10 (2023) risk areas

### API1: Broken Object Level Authorization (BOLA)
An authenticated user can access or alter a record by manipulating its identifier without authorization for that specific object.

ERP examples: changing sale, batch, customer, supplier, report, branch, or pharmacy IDs to access another pharmacy's data.

Controls:
- Derive pharmacy/tenant scope from trusted authenticated membership, not a client-supplied tenant ID alone.
- Include tenant/branch scope in database queries and verify object-level permission before read or mutation.
- Check authorization for every operation and every referenced object; one authorized parent does not automatically authorize all related records.
- Use tests with two pharmacies and multiple users; attempt cross-tenant reads, updates, deletes/voids, exports, and nested references.
- Avoid revealing whether an inaccessible record exists when that distinction is sensitive.

### API2: Broken Authentication
Authentication is missing, weak, inconsistent, or improperly implemented.

Controls:
- Centralize authentication middleware and apply it consistently to protected routes.
- Verify credentials securely; use a password hashing scheme recommended by current OWASP Password Storage guidance rather than reversible encryption or plain hashes.
- Use cryptographically secure, opaque session identifiers when using server-side sessions.
- Rotate session IDs at login and privilege changes where appropriate; invalidate sessions on logout, expiry, revocation, and relevant account/security changes.
- Configure cookies appropriately for the deployment: Secure over HTTPS, HttpOnly, and a suitable SameSite policy; assess CSRF risk based on the actual cookie-based authentication design.
- Rate-limit credential and recovery attempts; avoid account enumeration in responses.
- Test missing, malformed, expired, revoked, and invalid sessions, as well as login/logout and session fixation protections.

### API3: Broken Object Property Level Authorization
The API exposes sensitive properties or allows callers to modify fields they should not control. This includes excessive data exposure and mass assignment.

Controls:
- Define explicit request and response schemas/allowlists for each operation.
- Never bind arbitrary client JSON directly to database models or update objects.
- Server-authoritatively set pharmacy ID, ownership, role, permissions, audit fields, stock balances, payment status, and other privileged properties.
- Return only fields needed by the caller and endpoint; separate public, employee, owner, and sensitive response shapes where appropriate.
- Test attempts to submit or retrieve restricted properties, including nested objects and unexpected extra fields.

### API4: Unrestricted Resource Consumption
An API can consume excessive CPU, memory, database connections, storage, or third-party costs.

Controls:
- Enforce request body size, pagination limits, bounded filters/sorts, and reasonable timeouts.
- Limit expensive reports, exports, search, uploads, and bulk operations by authorization, quotas, and rate/concurrency controls where justified.
- Avoid unbounded loops, huge response payloads, expensive regexes, unrestricted user-controlled query complexity, and unbounded retries.
- Use database indexes and query plans based on measured workload; avoid adding indexes or caching speculatively.
- Test oversized payloads, extreme pagination, abusive request rates, and expensive query combinations.
- Ensure rate limits and resource controls are tenant-aware where shared resources could be monopolized.

### API5: Broken Function Level Authorization (BFLA)
A caller can invoke a function intended for a more privileged role, even if they can access the API generally.

Controls:
- Define permissions by business action and resource scope; do not rely on route obscurity or frontend menus.
- Apply server-side authorization to every sensitive route and service operation.
- Distinguish read, create, update, delete/void, approve, export, owner/admin, and financial actions as the actual business model requires.
- Avoid trusting role names or permissions submitted by clients.
- Test employee/owner/admin role boundaries, HTTP method changes, alternate routes, and direct service invocation where applicable.

### API6: Unrestricted Access to Sensitive Business Flows
Automated or abusive use of sensitive workflows can harm business operations even when each request is individually valid.

ERP examples: repeated checkout/sale submissions, bulk account creation, stock manipulation, repeated returns, or expensive report/export requests.

Controls:
- Identify critical flows and abuse scenarios; apply suitable rate limits, quotas, approval rules, idempotency, or anomaly monitoring.
- Enforce business invariants and authorization independently of rate limiting.
- For duplicate submissions, define an idempotency contract and persist/verify the idempotency key safely if required.
- Avoid treating CAPTCHA or a single rate limit as a complete solution.
- Test repeated and concurrent requests and verify resulting business records and balances.

### API7: Server Side Request Forgery (SSRF)
The server is induced to make requests to unintended destinations through user-controlled URLs or integrations.

Controls:
- Avoid fetching arbitrary client-supplied URLs unless the feature requires it.
- Validate scheme, hostname, resolved IP addresses, redirects, and destination policy; block loopback, private, link-local, and cloud metadata destinations as applicable.
- Consider DNS rebinding and redirect chains; validate the actual connection destination, not only the original URL string.
- Use outbound network restrictions as defense in depth.
- Test malicious URL inputs if URL fetching, webhooks, image imports, or document integrations exist.

### API8: Security Misconfiguration
Unsafe defaults, inconsistent environments, excessive CORS, verbose errors, missing headers, or exposed debug/admin endpoints.

Controls:
- Use explicit, reviewed environment configuration and safe production defaults.
- Disable debug output and stack traces in client responses; log useful diagnostics securely on the server.
- Configure CORS with known origins and required methods/headers only; never combine credentialed requests with a wildcard origin.
- Apply appropriate TLS, security headers, request limits, and reverse-proxy trust configuration.
- Remove sample routes, unused endpoints, default credentials, and unnecessary HTTP methods.
- Keep dependencies/runtime patched and verify deployment configuration separately from application tests.

### API9: Improper Inventory Management
Unknown, obsolete, undocumented, or insufficiently controlled API versions and endpoints create attack surface.

Controls:
- Maintain an inventory of routes, versions, owners, authentication requirements, and sensitive operations.
- Remove or disable obsolete routes deliberately after compatibility assessment; avoid leaving old handlers accessible.
- Keep API documentation accurate and avoid publishing internal endpoints or secrets.
- Test that deprecated routes and alternate versions do not bypass newer validation or authorization.
- Review routes, middleware coverage, and deployed API surface during release.

### API10: Unsafe Consumption of APIs
The ERP trusts external API responses too much, allowing malicious or malformed upstream data to affect the application.

Controls:
- Treat third-party responses as untrusted input; validate types, lengths, structure, URLs, and expected values.
- Set timeouts, bounded retries, response-size limits, and safe error handling.
- Avoid forwarding raw upstream errors or secrets to clients.
- Protect integrations with least-privilege credentials and secure secret storage.
- Test malformed, oversized, slow, unavailable, and unexpected external responses.

## Cross-cutting API security requirements

### Validation and data handling
- Validate request path, query, headers, and body at a consistent boundary before business logic.
- Reject malformed values, invalid types, unsupported fields, unreasonable sizes, and invalid state transitions.
- Use parameterized database queries or safe ORM query construction; never concatenate untrusted input into SQL.
- Validate business rules in the backend and enforce critical invariants at the database boundary where feasible.
- Avoid logging passwords, session tokens, access tokens, sensitive patient/pharmacy records, or payment secrets.

### Authentication, session, and authorization
- Authentication establishes identity; authorization checks whether that identity may perform this action on this object in this pharmacy/branch.
- Use deny-by-default for protected operations and explicit permission checks.
- Re-check authorization on every request and at service/data boundaries where necessary to prevent bypass through alternate entry points.
- Cache permissions only with a defined invalidation/version strategy; stale cache must not preserve revoked access beyond the accepted policy.
- Never treat a session ID as proof of permission by itself.

### Error responses and observability
- Return consistent status codes and safe error bodies.
- Do not disclose stack traces, database errors, internal paths, secrets, or sensitive record existence.
- Log security-relevant events with correlation IDs and enough context for investigation, while minimizing sensitive data.
- Protect logs from injection and restrict access/retention according to the data's sensitivity.

### Testing checklist for each protected endpoint

- [ ] No session / malformed session
- [ ] Expired or revoked session
- [ ] Correct role but wrong pharmacy or branch
- [ ] Wrong object ID / related object belongs to another tenant
- [ ] Insufficient permission for the action
- [ ] Client attempts to set privileged fields
- [ ] Missing, malformed, extra, oversized, and boundary input
- [ ] Duplicate or concurrent request where state changes
- [ ] Safe error response with no sensitive data leak
- [ ] Successful authorized request preserves business invariants

Use this checklist based on endpoint risk; not every item applies to every route. Tests should use isolated data and must never run destructive setup against production.

## References

- OWASP API Security Top 10 (2023): https://owasp.org/API-Security/editions/2023/en/0x00-header/
- OWASP API Security Project: https://owasp.org/www-project-api-security/
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/
- OWASP Authorization Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP REST Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
- OWASP Input Validation Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html
- OWASP Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- OWASP ASVS: https://asvs.owasp.org/

Use official OWASP pages for current details and version-specific requirements. This guide is a curated working reference, not a complete standard, penetration test, or certification.
