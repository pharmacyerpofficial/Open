# OWASP REST Security Cheat Sheet — Pharmacy ERP Practical Reference

## Purpose

Use this guide when designing, implementing, or reviewing the related security controls in the Pharmacy ERP. It is a curated, project-oriented summary—not a claim of compliance or a substitute for the upstream OWASP sheet, current official documentation, or inspection of the live code.

## Scope

HTTPS, endpoint authorization, validation, safe errors.

## Practical guidance

Protect API traffic with HTTPS; enforce authentication and authorization on every protected endpoint; validate request/response shapes; use safe content types and consistent errors; bound request size, pagination, and expensive operations; rate-limit abuse-prone routes. Inventory endpoints and versions and test tenant isolation. Never rely on frontend controls or obscure URLs.

## Pharmacy ERP review checklist

- [ ] Apply the control on the backend and at every relevant trust boundary.
- [ ] Include pharmacy/tenant ownership and role checks wherever records or actions are scoped.
- [ ] Protect patient, inventory, batch, sales, purchase, payment, and accounting data as applicable.
- [ ] Avoid leaking secrets or sensitive data through responses, logs, caches, or exports.
- [ ] Cover normal, invalid, abuse, edge, and cross-tenant cases with tests.
- [ ] Inspect the actual implementation, schema, dependencies, configuration, and callers before changing code.
- [ ] Verify the control in tests and report what was or was not executed; this guide alone is not evidence of implementation.

## Upstream source

https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html

Consult the official OWASP source for full and current recommendations. OWASP Cheat Sheet Series material is published under CC BY-SA 4.0; preserve attribution and license notices when redistributing source-derived content.
