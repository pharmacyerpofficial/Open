# OWASP Cheat Sheet Series — Security Implementation Reference

## Source

Use the official [OWASP Cheat Sheet Series site](https://cheatsheetseries.owasp.org/) for readable published guidance and [official OWASP CheatSheetSeries project](https://github.com/OWASP/CheatSheetSeries) for project information. The series is community-maintained concise application-security guidance and is licensed CC BY-SA 4.0. Prefer citing and linking the published cheat sheets rather than copying their Markdown source into this repository.

## How the agent must use it

1. For security-sensitive work, identify the threat/control area and consult the relevant official cheat sheet before designing or changing the control.
2. Inspect the current ERP code path and test how the control is actually enforced. A checklist item or middleware presence is not proof that all relevant routes/data are protected.
3. Translate guidance into concrete project requirements and tests: expected secure behavior, negative/abuse cases, logging/error behavior, and boundaries.
4. Adapt examples to the project's Node.js/JavaScript stack and current dependencies. Do not copy sample code blindly or add a library without evaluating need, compatibility, and maintenance.
5. For current protocol, API, or package details, use official primary documentation. For security posture, cross-reference the applicable ASVS requirement where possible.
6. If a security control is absent, uncertain, or only partly tested, report that accurately. Never imply an audit, penetration test, or compliance certification from reading guidance alone.

## High-priority cheat sheets for Pharmacy ERP

These are starting points, not an exhaustive checklist. Follow the official site links and confirm current content.

### Authentication, sessions, and identity

- [Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) — login design, authentication errors, and identity controls.
- [Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) — secure password verifier storage and algorithm considerations.
- [Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) — session identifiers, lifecycle, cookie protections, rotation, and invalidation.
- [Forgot Password Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) — safe account recovery flow.
- [Multifactor Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html) — MFA design where applicable.

### Authorization and tenant isolation

- [Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) — deny-by-default and server-side access enforcement.
- [Access Control Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Access_Control_Cheat_Sheet.html) — access-control design and testing.

ERP-specific test cases should include cross-pharmacy IDOR/BOLA attempts, role/permission changes, branch switching, disabled users, and access through alternate endpoints. Verify ownership and permission at the server-side operation/data boundary; frontend hiding is not security.

### API, input, and data access

- [REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html) — REST API security considerations.
- [Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html) — allowlists, validation boundaries, and canonicalization.
- [SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html) — parameterized queries and safe database access.
- [Mass Assignment Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html) — avoid binding client fields directly to sensitive models.
- [File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) — only if the ERP accepts uploads.

### Browser, cookies, and transport

- [Cross-Site Request Forgery Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) — evaluate based on cookie/session and browser request model.
- [Cross-Origin Resource Sharing Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Origin_Resource_Sharing_Cheat_Sheet.html) — origin policy; CORS is not authorization.
- [HTTP Headers Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html) — security headers and deployment considerations.
- [Transport Layer Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html) — secure transport configuration.

### Operations and abuse resistance

- [Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) — useful security events while minimizing sensitive data.
- [Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) — secret lifecycle and exposure prevention.
- [Denial of Service Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html) — resource limits and resilience against abuse.
- [ SSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) — if the server fetches user-controlled or external URLs.
- [Error Handling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html) — safe error behavior and information exposure.

## ERP security review minimum

For any feature involving identity, pharmacy/branch selection, records, inventory, payments, or sensitive data, check as relevant:

- Authentication and session lifecycle are enforced server-side.
- Authorization is deny-by-default and checks both action permission and resource ownership/tenant context.
- Client-controlled IDs, roles, pharmacy IDs, and permission claims are not trusted without server-side verification.
- Validation covers type, shape, bounds, allowed values, and business invariants.
- Database queries are parameterized; updates are constrained to allowed fields and tenant scope.
- State-changing browser requests have appropriate CSRF protection for the chosen auth model.
- Rate/resource limits, safe error responses, and security event logging are considered.
- Tests include unauthorized, cross-tenant, stale session, invalid payload, and abuse/boundary cases where applicable.

This is a practical review aid, not a complete security assessment. Use ASVS for systematic requirement coverage.
