# OWASP SQL Injection Prevention Cheat Sheet

## Purpose

Use this reference when designing, implementing, or reviewing database access in the Pharmacy ERP backend. SQL injection occurs when untrusted input is interpreted as part of a database command rather than as data. The core defense is to keep query structure separate from values.

This is a curated implementation guide, not a substitute for the official OWASP guidance, the database driver's documentation, or inspection of the ERP's actual code and schema.

## Upstream source

- OWASP SQL Injection Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/

Consult the upstream sheet for current detail and examples. Preserve its core recommendations while checking their fit against the project's actual database and query layer.

## Primary defenses

### 1. Use parameterized queries / prepared statements

- Pass user-controlled values through the driver's parameter-binding API.
- Do not concatenate, interpolate, or format untrusted values into SQL command text.
- Keep query text fixed where possible; values should be supplied separately.
- Verify the exact placeholder syntax and parameter API against the database driver or ORM in use.
- Parameterization protects values; it does not automatically make dynamically assembled identifiers, operators, or SQL fragments safe.

### 2. Use safely implemented stored procedures when appropriate

Stored procedures can help when they keep SQL structure fixed and bind inputs safely. They are not inherently injection-proof: unsafe dynamic SQL inside a procedure can still be injectable.

Use them only when they fit the existing architecture and operational needs; do not add them solely as a blanket security measure.

### 3. Allow-list dynamic SQL structure

Some query elements cannot be passed as ordinary parameters, such as table or column identifiers, sort direction, or selected SQL operators.

- Map client choices to a small set of hard-coded, approved identifiers or expressions.
- Validate sort keys, order direction, and filter modes against explicit allow-lists.
- Reject unknown values rather than copying them into SQL.
- Never assume escaping or a regular expression alone makes arbitrary SQL structure safe.

Example pattern (illustrative only):

```js
const sortColumns = {
  name: "product_name",
  createdAt: "created_at",
};

const sortColumn = sortColumns[input.sortBy];
if (!sortColumn) {
  throw new Error("Unsupported sort field");
}

const direction = input.direction === "desc" ? "DESC" : "ASC";

// Keep identifiers from the trusted map; bind all actual values.
```

This snippet is not a complete endpoint and must be adapted to the project's driver, validation, and error conventions.

### 4. Apply least privilege to database accounts

- Use separate credentials/roles where operationally justified (for example, application runtime versus migration/administration).
- Grant the application only the permissions needed for its normal operations.
- Avoid running the application as a database superuser or owner.
- Restrict access to sensitive tables, schemas, and administrative capabilities.
- Keep credentials outside source control and rotate them through the project's secret-management process.

Least privilege reduces impact if an injection or other application compromise occurs; it does not replace query parameterization.

### 5. Validate inputs as a complementary control

- Validate type, format, length, range, and allowed values at the API boundary.
- Reject malformed or unexpected input with a safe, consistent client error.
- Do not treat validation as the primary SQL injection defense: valid-looking strings can still contain SQL syntax.
- Do not rely on frontend validation; backend validation is mandatory.

## ORM and query-builder cautions

- An ORM or query builder is not automatically safe in every usage mode.
- Prefer documented parameterized APIs and safe query-builder expressions.
- Review raw SQL, raw fragments, string-built conditions, dynamic identifiers, and any escape hatch.
- Never pass user-controlled text directly into raw query APIs.
- Confirm the generated SQL and binding behavior when a query is complex or security-sensitive.

## Pharmacy ERP security considerations

SQL injection prevention and authorization are separate requirements. A parameterized query can still expose another pharmacy's data if the query lacks proper ownership/tenant constraints.

For pharmacy-scoped operations:

- Derive the authorized pharmacy/tenant scope from authenticated server-side context, not from a client-supplied ID alone.
- Include the required pharmacy scope in reads and writes, and verify the user's membership/permission for the requested operation.
- For updates and deletes, constrain the target record by both its identifier and authorized scope; check affected-row behavior where relevant.
- Do not allow client-supplied object properties to alter tenant ownership, role, permission, or other protected fields through mass assignment.
- Preserve inventory, batch, sales, purchase, payment, and accounting history. Use transactions and appropriate concurrency controls for multi-step business writes.
- Keep database constraints and business invariants as additional safeguards, not as replacements for backend authorization.

## Anti-patterns to flag in code review

- SQL built with template strings or concatenation containing request data.
- Raw query APIs receiving user-controlled values or fragments.
- Client-supplied column/table names or sort expressions copied into SQL.
- “Sanitization” or escaping used instead of parameter binding.
- ORM calls that switch to unsafe raw SQL without review.
- Application database credentials with excessive privileges.
- Queries that are injection-safe but omit pharmacy/tenant authorization.
- Errors or logs that expose query text, credentials, or sensitive business data.

## Review and testing checklist

- [ ] Query values are parameterized using the correct driver/ORM API.
- [ ] Dynamic identifiers and SQL structure come only from fixed allow-lists.
- [ ] Raw SQL usage has been identified and reviewed.
- [ ] Backend input validation handles wrong types, lengths, ranges, and unsupported values.
- [ ] Database runtime credentials follow least privilege.
- [ ] Pharmacy/tenant access is enforced independently of injection defenses.
- [ ] Negative tests cover hostile-looking input, malformed values, and unauthorized tenant access.
- [ ] Tests verify that input is treated as data and cannot change query intent.
- [ ] Critical multi-step writes preserve transaction and business-data integrity.
- [ ] Errors are safe for clients and useful without leaking sensitive internals.

## Project-specific application

Before changing ERP code, inspect the live database schema, migrations, ORM/driver, raw-query call sites, service authorization flow, and existing tests. Apply these recommendations to the actual code and conventions; do not assume the project uses a particular database or ORM based on this document alone.

## Attribution

This document summarizes and adapts security guidance from the OWASP SQL Injection Prevention Cheat Sheet. Consult the official source for full guidance and current examples. OWASP Cheat Sheet Series content is published under CC BY-SA 4.0; retain attribution and license notices when redistributing source-derived material.
