# OWASP Application Security Verification Standard (ASVS) — Security Requirements and Verification

## Official source and version

- Official site: https://asvs.owasp.org/
- Official repository: https://github.com/OWASP/ASVS
- Stable release verified on 2026-12-21: **ASVS 5.0.0**, published 30 May 2025. Use the stable tagged release for planned baselines; the repository's bleeding-edge branch changes and is for preview/testing, not a stable project baseline.
- Official downloads include PDF, DOCX, and machine-readable CSV. Use the CSV/official requirement identifiers when building a traceable checklist rather than retyping requirements from memory.

ASVS provides security requirements and a basis for testing technical security controls in web applications and services. It is a verification standard, not a guarantee of security by itself.

## How the single agent should apply ASVS

1. **Scope the feature/system.** Identify data sensitivity, user roles, trust boundaries, exposed endpoints, third-party dependencies, and threat scenarios.
2. **Select a suitable verification target.** ASVS describes increasing verification rigor through levels. Level 2 is commonly the practical target for most applications; choose scope based on risk and explain it. Do not automatically claim Level 2 or any other level is achieved.
3. **Find exact requirements in the stable ASVS version.** Keep the requirement ID, version, applicability, implementation evidence, test evidence, status, and gap/exception. Do not invent requirement IDs or paraphrase a requirement as if it were an exact official statement.
4. **Map requirements to implementation.** Identify relevant route/middleware/service/data access, configuration, and tests. A feature existing in code is not sufficient evidence that the requirement is enforced correctly.
5. **Use OWASP Cheat Sheets for implementation guidance.** ASVS says what security outcome/control should be verified; cheat sheets provide focused implementation guidance. Official docs establish precise API and platform behavior.
6. **Test both positive and negative paths.** Include unauthenticated, unauthorized, cross-pharmacy/branch, invalid input, stale/revoked session, concurrency, and abuse cases as relevant. Prefer executable regression tests and integration evidence over checkboxes alone.
7. **Record evidence and gaps.** Use states such as `Not assessed`, `Not applicable (reason)`, `Implemented`, `Tested`, `Gap`, and `Accepted risk (owner/reason/date)`. Keep implementation and test evidence separate.
8. **Report honestly.** Say “mapped/reviewed against selected ASVS requirements” or “verification checklist completed for the stated scope” only when evidence supports it. Do not claim OWASP certification, full ASVS compliance, or a penetration test unless the relevant formal process actually occurred.
9. **Revisit the baseline.** Track the ASVS version used; review updates deliberately and assess changed requirements before upgrading the project's checklist.

## Pharmacy ERP security domains to prioritize

Use the official ASVS 5.0.0 requirements to build a project-specific checklist for these risk areas, locating the exact current requirement IDs in the official source:

- Architecture, trust boundaries, threat modeling, and secure design.
- Authentication, password handling, account lifecycle, and recovery.
- Server-side authorization, role/permission checks, and pharmacy/branch tenant isolation.
- Session creation, rotation, expiration, revocation, logout, and permission-change behavior.
- API input validation, output/error handling, and abuse/resource limits.
- Cryptography, transport security, secret handling, and sensitive data protection.
- Database access, injection prevention, data integrity, and concurrency/transaction safety.
- Security logging, audit trails, monitoring, and sensitive-data minimization.
- Configuration, dependency management, deployment, and operational security.
- File upload or external URL handling only if those capabilities exist in the actual product.

## Suggested checklist record format

For each applicable requirement, record:

- ASVS version and exact requirement ID
- Requirement summary (briefly written; link to official source)
- Applicability and rationale
- Code/config location(s) that implement the control
- Test(s) or review evidence
- Status and known limitations
- Risk owner/approval if an exception is accepted

## Relationship to other project references

- `AGENTS.md`: the required engineering workflow and project constraints.
- `mandatoryai/skills/`: methods for investigation, planning, debugging, testing, review, and verification.
- `mandatoryai/technical/owasp-cheat-sheet-series.md`: focused implementation advice.
- This document: structured security requirements and evidence-oriented verification.
- `nodejs-best-practices.md`: general Node.js engineering knowledge.

## License and attribution

ASVS is an OWASP community project. The official repository states that the standard is licensed under Creative Commons Attribution-ShareAlike 4.0 International. This file is an independently written usage guide and links to official materials; it does not reproduce the standard's full requirement text. Review the official license and attribution requirements before redistributing substantial copied/adapted ASVS content.
