# OWASP Secure Code Review Cheat Sheet — Pharmacy ERP Practical Reference

## Purpose

Use this guide when designing, implementing, or reviewing related security controls in the Pharmacy ERP. This is a curated, project-oriented summary—not a claim of compliance or a substitute for upstream OWASP guidance, current official documentation, or inspection of live code.

## Scope

high-risk data flow and trust boundary review.

## Practical guidance

Review data flow from input → validation → business logic → database/files/external calls → output/logs. Prioritize auth/session, object and tenant authorization, raw SQL/ORM, mass assignment, secrets, uploads/path handling, crypto, concurrency, and errors/logging. Verify tests and actual behavior; checklists aid but do not replace threat-specific judgment.

## Pharmacy ERP review checklist

- [ ] Enforce the control on the backend and at relevant trust boundaries.
- [ ] Include pharmacy/tenant ownership and role checks wherever records or actions are scoped.
- [ ] Protect patient, inventory, batch, sales, purchase, payment, and accounting data as applicable.
- [ ] Avoid leaking secrets or sensitive data through responses, logs, caches, or exports.
- [ ] Cover normal, invalid, abuse, edge, and cross-tenant cases with tests.
- [ ] Inspect actual implementation, schema, dependencies, configuration, and callers before changing code.
- [ ] Verify controls in tests; this guide alone is not evidence of implementation.

## Upstream source

https://cheatsheetseries.owasp.org/cheatsheets/Secure_Code_Review_Cheat_Sheet.html

Consult the official OWASP source for full and current recommendations. OWASP Cheat Sheet Series material is published under CC BY-SA 4.0; preserve attribution and license notices when redistributing source-derived content.
