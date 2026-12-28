# OWASP Database Security Cheat Sheet — Practical Reference

## Purpose

Use this reference when configuring, reviewing, or operating the database layer that stores Pharmacy ERP business-critical information. Database security is a defense-in-depth concern: secure application queries and authorization must be paired with controlled database access, safe configuration, credential handling, backups, monitoring, and patching.

This is a curated summary, not a database-specific hardening checklist. Exact controls depend on the actual database engine, version, hosting model, and deployment topology. Inspect the live system and consult vendor documentation before applying configuration changes.

## Upstream source

- OWASP Database Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/

Consult the official source for its full guidance and current recommendations.

## Security principles

### 1. Minimize database exposure

- Do not expose database ports directly to the public internet unless there is a documented, necessary, securely controlled use case.
- Prefer private networking, restricted inbound firewall rules, or provider-supported private connectivity.
- Allow connections only from trusted application, administration, and backup paths.
- Separate database administration access from ordinary application traffic.
- Review network rules and access paths periodically; avoid broad allow-all rules.

### 2. Use least privilege and separate roles

- Create a dedicated runtime identity for the application; do not use a superuser or database-owner account for normal requests.
- Grant only required access to the specific schemas, tables, sequences, and operations used by the runtime.
- Separate migration/deployment privileges from application runtime privileges where practical.
- Use distinct identities for backup, monitoring, and administration when their permission needs differ.
- Reassess permissions as modules and endpoints are added; remove privileges that are no longer needed.
- Avoid shared human administrator accounts; use individually attributable access where supported.

### 3. Protect credentials and connection secrets

- Keep database passwords, connection strings, certificates, and private keys out of source code, client bundles, logs, and committed configuration.
- Use the deployment environment's secret mechanism or an appropriate secret manager.
- Restrict who can read or change production secrets.
- Use strong, unique credentials and rotate them through a planned process, including coordinated application updates.
- Do not expose full connection strings in error responses or diagnostic output.
- Prefer encrypted database connections when traffic crosses an untrusted network; verify certificate validation and the driver's TLS configuration.

### 4. Harden configuration safely

- Remove or disable unused database services, extensions, accounts, and features when supported and justified.
- Keep the database engine and relevant components on supported, patched versions.
- Review vendor security guidance for authentication, TLS, logging, network binding, extensions, and administrative interfaces.
- Avoid copying generic hardening settings without understanding engine/version impact.
- Keep environment-specific configuration explicit and reviewable; avoid weakening production security to make local development easier.

### 5. Encrypt and protect data

- Use transport encryption for database connections when appropriate to the deployment and threat model.
- Evaluate encryption at rest through the database, host, storage, or cloud-provider capabilities.
- Protect backups and exported data with access controls and encryption.
- Restrict access to patient, customer, employee, and financial data based on legitimate operational need.
- Encryption does not replace authorization, key management, or secure application behavior.

### 6. Backups, recovery, and integrity

- Establish a backup strategy appropriate to the business's recovery time and recovery point requirements.
- Protect backup credentials and storage separately from normal application access.
- Test restoration periodically; a backup that has never been restored is not proven recoverable.
- Define and verify recovery procedures, including schema migrations and application compatibility.
- Use database transactions, constraints, and appropriate concurrency controls for multi-step inventory and financial operations.
- Never treat Redis or another cache as the authoritative durable record for stock, payments, accounting, or transaction history.
- Avoid destructive production resets or migrations without explicit authorization, reviewed recovery plans, and verified backups.

### 7. Logging and monitoring

- Enable database and infrastructure logging appropriate to the engine, workload, and privacy requirements.
- Monitor authentication failures, unusual connection volume, privilege changes, unexpected schema changes, and suspicious query patterns.
- Protect logs from unauthorized access and tampering.
- Avoid logging passwords, tokens, full sensitive records, or unnecessary patient information.
- Set retention and access policies deliberately; logs themselves may contain sensitive business data.
- Ensure alerts are actionable and do not disclose secrets in notifications.

### 8. Application-layer controls still matter

Database hardening does not eliminate application vulnerabilities. The ERP must still:

- Parameterize SQL values and safely allow-list dynamic SQL structure.
- Authenticate users and authorize every protected action on the backend.
- Enforce pharmacy/tenant scope independently of client-supplied IDs.
- Validate input, prevent mass assignment of protected properties, and use safe error handling.
- Keep business rules and critical data integrity controls in the application and database as appropriate.
- Review direct database access paths, admin tools, scheduled jobs, and background workers—not just HTTP routes.

## Pharmacy ERP-specific risk areas

- **Tenant isolation:** A database login may be technically valid while an application query still reads or modifies another pharmacy's data. Scope records to the authorized pharmacy and verify ownership/permissions.
- **Inventory integrity:** Avoid lost updates and inconsistent stock balances during concurrent sales, purchases, returns, and adjustments. Use appropriate transactions, locking/atomic updates, and durable movement history.
- **Expiry and batch history:** Preserve batch-level traceability and historical movements; avoid overwriting or deleting records needed for audit and reconciliation.
- **Payments and accounting:** Keep authoritative financial records in the durable database; use transaction boundaries and reconciliation checks for related writes.
- **Patient privacy:** Limit access, avoid unnecessary data copies, and control exports, backups, logs, and administrative access.
- **Operational separation:** Ensure development/test environments do not accidentally connect to production or use real patient/business data without approved safeguards.

## Review checklist

- [ ] Database network exposure is limited to required trusted paths.
- [ ] Application runtime uses a dedicated least-privilege database role.
- [ ] Migration and administrative access are separated from runtime access where feasible.
- [ ] Secrets are stored securely and never committed or returned to clients.
- [ ] Database connections use appropriate TLS and certificate validation for the deployment.
- [ ] Database engine and components are supported and patched.
- [ ] Sensitive data, backups, and exports have appropriate access and encryption protections.
- [ ] Backup restore and disaster recovery have been tested and documented.
- [ ] Monitoring covers authentication, privilege, configuration, and suspicious activity.
- [ ] Logs do not expose credentials or unnecessary sensitive records.
- [ ] Application authorization and pharmacy isolation are independently enforced.
- [ ] Inventory and financial writes preserve transactionality and historical integrity.
- [ ] Production configuration changes and migrations have rollback/recovery plans.

## Applying this to the project

Before making changes, inspect the actual database engine/version, Prisma or other data-access configuration if present, schema and migrations, hosting/network topology, environment variables, deployment workflow, backup setup, and existing tests. This guide does not assert that any specific database, ORM, cloud feature, or configuration is currently used by the ERP.

Prefer a small, verifiable hardening change over a broad configuration overhaul. Validate configuration against vendor documentation and test changes in a non-production environment before production rollout.

## Attribution

This document summarizes and adapts guidance from the OWASP Database Security Cheat Sheet. Consult the official source for complete and current guidance. OWASP Cheat Sheet Series content is published under CC BY-SA 4.0; retain attribution and license notices when redistributing source-derived material.
