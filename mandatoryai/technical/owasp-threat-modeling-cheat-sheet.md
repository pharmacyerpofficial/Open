# OWASP Threat Modeling Cheat Sheet — Pharmacy ERP Practical Reference

## Purpose

Use this guide when designing, implementing, or reviewing related security controls in the Pharmacy ERP. This is a curated, project-oriented summary—not a claim of compliance or a substitute for upstream OWASP guidance, current official documentation, or inspection of live code.

## Scope

assets, trust boundaries, attacker goals and mitigations.

## Practical guidance

For significant features, identify assets (patient/pharmacy records, stock, financial data, sessions), trust boundaries, actors, entry points, and abuse cases. Analyze cross-tenant access, privilege escalation, injection, credential abuse, data loss, and resource exhaustion. Prioritize mitigations and verify with tests. Keep models lightweight and update when data flows change.

## Pharmacy ERP review checklist

- [ ] Enforce the control on the backend and at relevant trust boundaries.
- [ ] Include pharmacy/tenant ownership and role checks wherever records or actions are scoped.
- [ ] Protect patient, inventory, batch, sales, purchase, payment, and accounting data as applicable.
- [ ] Avoid leaking secrets or sensitive data through responses, logs, caches, or exports.
- [ ] Cover normal, invalid, abuse, edge, and cross-tenant cases with tests.
- [ ] Inspect actual implementation, schema, dependencies, configuration, and callers before changing code.
- [ ] Verify controls in tests; this guide alone is not evidence of implementation.

## Upstream source

https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html

Consult the official OWASP source for full and current recommendations. OWASP Cheat Sheet Series material is published under CC BY-SA 4.0; preserve attribution and license notices when redistributing source-derived content.
