# OWASP File Upload Security Cheat Sheet — Pharmacy ERP Practical Reference

## Purpose

Use this guide when designing, implementing, or reviewing the related security controls in the Pharmacy ERP. It is a curated, project-oriented summary—not a claim of compliance or a substitute for the upstream OWASP sheet, current official documentation, or inspection of the live code.

## Scope

upload validation, storage isolation, content risks.

## Practical guidance

If uploads are implemented, allow-list needed extensions, validate content/signatures and size, generate server filenames, and never trust client MIME/name. Store outside executable/public paths or behind authorized download handlers; scan where appropriate; enforce per-pharmacy access and quotas. Protect parsers and archives, validate download authorization, and prevent path traversal.

## Pharmacy ERP review checklist

- [ ] Apply the control on the backend and at every relevant trust boundary.
- [ ] Include pharmacy/tenant ownership and role checks wherever records or actions are scoped.
- [ ] Protect patient, inventory, batch, sales, purchase, payment, and accounting data as applicable.
- [ ] Avoid leaking secrets or sensitive data through responses, logs, caches, or exports.
- [ ] Cover normal, invalid, abuse, edge, and cross-tenant cases with tests.
- [ ] Inspect the actual implementation, schema, dependencies, configuration, and callers before changing code.
- [ ] Verify the control in tests and report what was or was not executed; this guide alone is not evidence of implementation.

## Upstream source

https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html

Consult the official OWASP source for full and current recommendations. OWASP Cheat Sheet Series material is published under CC BY-SA 4.0; preserve attribution and license notices when redistributing source-derived content.
