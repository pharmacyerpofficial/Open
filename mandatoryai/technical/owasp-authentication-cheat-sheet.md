# OWASP Authentication Cheat Sheet — Practical Reference

## Purpose

Use this reference when designing or reviewing account signup, login, credential verification, password changes, account recovery, and authentication-related protections in the Pharmacy ERP backend.

Authentication establishes which user is making a request. It is distinct from authorization: after authenticating a user, the backend must still verify their role, permissions, and pharmacy/tenant scope for each protected operation.

This is a curated implementation guide. Consult the upstream OWASP cheat sheet and the relevant password-storage, session-management, MFA, and recovery guidance for current details. Inspect the ERP's actual code and dependencies before implementation.

## Upstream source

- OWASP Authentication Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- OWASP Password Storage Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- OWASP Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- OWASP Forgot Password Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html

## 1. Identity and signup

- Give each account a stable, unique internal user identifier; do not rely on a user-editable display name as the primary identity.
- Define the accepted login identifier(s), such as verified email or a username, and enforce uniqueness consistently in the database.
- If email is used as an account identifier, verify ownership before treating it as verified.
- Validate signup fields server-side: required fields, types, lengths, formats, and allowed values.
- Do not allow public signup to assign privileged roles, pharmacy ownership, permission sets, or other protected properties.
- Establish pharmacy ownership and employee membership through a controlled server-side workflow with appropriate authorization.
- Avoid revealing whether an account exists through overly specific signup, login, or recovery responses where enumeration is a meaningful risk.

## 2. Password policy and storage

- Never store plaintext passwords or reversible password encryption.
- Use a purpose-built password hashing algorithm such as Argon2id, scrypt, bcrypt, or PBKDF2, configured according to current OWASP guidance and the library's documentation.
- Prefer Argon2id when it is supported and suitable for the runtime and deployment resource budget; evaluate its memory and CPU cost under expected concurrent login load.
- Use a maintained library rather than implementing password hashing yourself.
- Permit long passphrases and a broad range of characters; do not silently truncate passwords.
- Apply a reasonable maximum input size to limit abuse, while respecting the chosen hashing implementation's documented limits.
- Screen new passwords against common or known-compromised password lists when feasible.
- Avoid arbitrary periodic password-change requirements; require changes when compromise or another meaningful security event warrants it.
- Keep password hashes out of API responses, logs, analytics, and client-visible error details.

## 3. Login protections

- Use generic failure messages that do not disclose whether the username, email, or password was incorrect.
- Apply rate limiting and abuse controls to login and other sensitive authentication endpoints.
- Consider progressive delays, temporary throttling, or other proportionate controls; avoid permanent account lockout patterns that enable denial of service against users.
- Monitor suspicious authentication activity without logging plaintext credentials or session secrets.
- Use a safe password verification function from the selected library.
- Protect login and all authenticated traffic with HTTPS/TLS.
- Ensure successful login establishes a fresh authenticated session rather than upgrading a potentially attacker-known pre-authentication session identifier.

## 4. Session management integration

For a server-side session design:

- Generate session identifiers using a cryptographically secure random generator with sufficient entropy.
- Treat the session ID as a bearer secret: possession can grant access, so protect it in transit, storage, logs, and client handling.
- Prefer secure cookies for browser sessions; configure Secure, HttpOnly, and an explicit SameSite policy appropriate to the application's cross-site behavior.
- Enforce session expiration and logout invalidation on the server; do not rely only on browser closure or cookie deletion.
- Rotate session identifiers after login and privilege changes, and invalidate old identifiers.
- Invalidate or appropriately revoke sessions after password reset, suspected compromise, and other security-sensitive events.
- Keep authorization decisions server-side. A valid session is not proof that a user may access every pharmacy or perform every action.
- If Redis is used as a session store/cache, ensure session expiry, access restrictions, operational availability, and invalidation behavior are designed deliberately. Durable account, membership, and business records remain in the authoritative database.
- Review the OWASP Session Management Cheat Sheet for token entropy, cookie configuration, renewal, timeout, and storage details.

## 5. Password changes and sensitive actions

- Require an authenticated session for a password change.
- Verify the current password or use an appropriate strong re-authentication method before changing sensitive credentials.
- Re-authenticate for sensitive account actions, such as changing verified email, password, or security settings, according to risk.
- Notify the user through a verified channel after important credential changes.
- Rotate or revoke relevant sessions and recovery credentials after a change.
- Do not expose whether current credentials are valid through unrelated endpoints.

## 6. Account recovery

- Use a dedicated, securely designed recovery flow; do not use security questions as a substitute for strong authentication.
- Return consistent responses that do not reveal whether an account exists.
- Generate recovery tokens with a cryptographically secure random generator, sufficient entropy, limited lifetime, and single-use semantics.
- Store recovery-token verifiers securely where appropriate; never log or expose raw tokens.
- Bind the recovery process to the intended account and prevent token reuse or guessing.
- Rate-limit recovery requests and token verification.
- After successful reset, invalidate the recovery token and revoke or rotate active sessions as appropriate.
- Send a notification after recovery and provide a safe path for users to report unexpected changes.
- Avoid automatically logging a user in after password reset unless the design has been carefully assessed; a normal login after reset is a straightforward safer pattern.

## 7. MFA and higher-risk accounts

- Consider MFA for privileged users, sensitive actions, and higher-risk account contexts.
- Avoid treating SMS as the strongest factor where more secure options are practical.
- Recovery and factor-reset workflows must be at least as carefully protected as ordinary login.
- Do not allow a weak recovery process to bypass the security of MFA.
- Consult OWASP MFA guidance before implementing factors, enrollment, recovery, or step-up authentication.

## 8. Pharmacy ERP authorization boundary

Authentication does not replace backend authorization.

- Resolve the authenticated user from trusted server-side session state.
- Check current account status, pharmacy membership, role, and required permission before every protected operation.
- Do not trust pharmacy IDs, role names, permission arrays, or ownership fields supplied by the browser as authorization evidence.
- Apply pharmacy/tenant scope to data access and writes; test attempts to access another pharmacy's records.
- Permission changes and account suspension must take effect through a defined invalidation or re-check mechanism.
- Keep frontend permission-based UI hiding as a usability feature only; the backend remains authoritative.

## Review and testing checklist

- [ ] Signup rejects invalid input and protected role/ownership fields.
- [ ] Account identifiers are unique and verification is enforced where needed.
- [ ] Passwords are stored using a maintained adaptive password-hashing library.
- [ ] Passwords are never logged, returned, or silently truncated.
- [ ] Login errors do not reveal account existence or credential details.
- [ ] Login, signup, and recovery have appropriate abuse/rate controls.
- [ ] Login uses HTTPS and issues a fresh session identifier.
- [ ] Session cookies and server-side expiry/invalidation are correctly configured.
- [ ] Logout, password reset, and privilege changes revoke or rotate sessions appropriately.
- [ ] Recovery tokens are random, time-limited, single-use, and protected.
- [ ] Sensitive account changes require suitable re-authentication.
- [ ] Authentication and authorization are tested separately.
- [ ] Cross-pharmacy access attempts are denied by backend checks.
- [ ] Tests cover valid flows, invalid credentials, expired sessions, revoked sessions, rate limits, and recovery edge cases.
- [ ] Logs and error responses contain no credentials, raw tokens, or sensitive details.

## Applying this to the project

Before implementation, inspect the current routes, user/account schema, password-hashing dependency, session store and cookie configuration, Redis usage, signup/verification design, pharmacy membership model, authorization middleware, environment configuration, and tests. This reference does not claim the ERP currently implements any particular mechanism.

Implement the smallest complete authentication flow that fits the verified architecture. Validate configuration and behavior with automated tests; do not claim production readiness based on documentation or static review alone.

## Attribution

This document summarizes and adapts guidance from the OWASP Authentication Cheat Sheet and related OWASP password storage, session management, and account recovery references. Consult the official sources for complete and current recommendations. OWASP Cheat Sheet Series content is published under CC BY-SA 4.0; retain attribution and license notices when redistributing source-derived material.
