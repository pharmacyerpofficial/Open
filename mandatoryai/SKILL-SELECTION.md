# AI Skill Selection Guide

This guide helps the primary agent select **the smallest effective set of working skills** for a task. It complements root `AGENTS.md`, `mandatoryai/README.md`, and the full [AI Engineering Workflow](./AI-ENGINEERING-WORKFLOW.md). It is a selection index, not a replacement for the actual skill instructions.

## Read first

1. Root `AGENTS.md` and `mandatoryai/README.md`.
2. `mandatoryai/AI-ENGINEERING-WORKFLOW.md` for task classification, evidence, ERP invariants, and end-to-end working method.
3. `mandatoryai/skills/using-superpowers/SKILL.md` for how to discover and apply skills.
4. Read the actual selected skill `SKILL.md` before using its procedure.
5. Start technical knowledge selection at `mandatoryai/technical/README.md`, then read the relevant source references.
6. Inspect the live code, configuration, dependencies, schema/migrations, tests, and execution flow relevant to the task.

## Task-to-skill selection

| Task or stage | Skill | Why / use it for |
|---|---|---|
| Discover and apply the skill system | `using-superpowers` | Skill discovery, triggering, and correct use. |
| New feature, product behavior, architecture, unclear requirements | `brainstorming` | Clarify goals, constraints, alternatives, acceptance criteria, and trade-offs before implementation. |
| Substantial multi-step or risky work | `writing-plans` | Create an ordered implementation and verification plan with dependencies and checkpoints. |
| Bug, failure, regression, unexpected behavior | `systematic-debugging` | Gather evidence and find root cause before suggesting or applying fixes. |
| Testable behavior or regression fix | `test-driven-development` | Establish expected behavior with a focused test, implement, and verify; adapt only when TDD isn't practical. |
| Multi-step implementation following a plan | `executing-plans` | Track steps, execute systematically, and adjust based on evidence. |
| Critical review of a change or diff | `requesting-code-review` | Identify defects, missing tests, weak assumptions, security and regression risks. |
| Evaluate incoming review feedback | `receiving-code-review` | Check review claims against code and evidence; accept valid feedback, not blindly. |
| Before completion claims | `verification-before-completion` | Run relevant fresh checks, read output, and ensure every claim is evidence-backed. |
| Branch, PR, merge, or task wrap-up | `finishing-a-development-branch` | Confirm readiness and choose the appropriate completion path. |
| Create, edit, or maintain a skill | `writing-skills` | Skill structure, clarity, triggering, evaluation discipline, and deployment quality. |
| Skill invocation/discovery system issue | `diagnosing-superpowers` | Diagnose why the workflow or skill system is not working as expected. |
| Isolated branch/workspace work | `using-git-worktrees` | Avoid interference when isolation materially helps. |
| User asks for parallel work or independent audit is clearly valuable | `dispatching-parallel-agents` | Define bounded workstreams, outputs, and integration responsibilities. Optional. |
| Deliberate delegated implementation | `subagent-driven-development` | Structure delegation and integration. Optional; one primary agent remains responsible. |

## Common workflow combinations

| Scenario | Procedure sequence |
|---|---|
| Small, clear change | `using-superpowers` → relevant technical reference → inspect implementation → focused change → review → `verification-before-completion` |
| New or ambiguous feature | `brainstorming` → inspect architecture → `writing-plans` if substantial → `test-driven-development` where practical → `executing-plans` if useful → review → verification |
| Bug fix | `systematic-debugging` → reproduce/evidence → regression test where practical → root-cause fix → review → verification |
| Security/API/auth/tenant work | `systematic-debugging` if bug-related, otherwise brainstorm/plan as needed → focused implementation skill → relevant OWASP/ASVS references → abuse/negative tests → critical review → verification |
| Database/schema/business workflow | Plan proportionately → inspect schema/migrations/data flow → focused test → implementation → transaction/history/concurrency review → migration and regression checks |
| Broad audit or architecture review | Define scope and evidence bar → expand relevant skills/references → trace high-risk boundaries → evidence-backed findings with severity → recommendations and verification gaps |
| Skill/workflow improvement | `writing-skills` → inspect existing instructions and upstream guidance → define scenarios/expected behavior → focused update → structure/link/selection validation → behavioral evaluation if runtime supports it |
| Review comment or proposed patch | `receiving-code-review` → inspect exact implementation and evidence → test valid concerns → apply focused fixes → review and verify |
| Branch/PR completion | `verification-before-completion` → `finishing-a-development-branch` when relevant |

## Technical knowledge selection

Skills guide **how to work**. Technical references guide **what to understand/check**. Read references based on affected system boundaries, risks, and data flow—not by skill name alone.

Start with `mandatoryai/technical/README.md` and open the specific files:

- Node.js/JS implementation → Node.js best practices.
- Tests, bug fixes, CI/regressions → JavaScript testing best practices.
- API security → API security, REST security, relevant OWASP sheets.
- Signup/login/password/session/recovery → authentication, password storage, session management, forgot password, MFA as applicable.
- Roles, permissions, owner/staff, branch access → authorization, access control, multi-tenant security.
- Resource IDs or cross-pharmacy access → IDOR prevention, tenant security, authorization.
- Request validation, update payloads, protected fields → input validation, mass assignment, secure coding.
- SQL/ORM/database → SQL injection prevention and database security.
- Stock, sales, purchase, returns, payments, accounting → business logic security, testing, Node.js practices; inspect transaction/concurrency design.
- Cookies, browser origins, state-changing browser requests → session, CSRF, CORS, HTTP headers as applicable.
- HTTPS/TLS/proxy → TLS, REST, headers; verify actual hosting/runtime.
- Logs/errors/secrets → logging, error handling, secrets management.
- Uploads/files/exports → file upload and tenant isolation.
- Server-side URL fetch/external integration → SSRF and secrets.
- WebSockets/realtime → WebSocket security, authorization, tenant isolation.
- Expensive endpoints/load/resource abuse → DoS, API security, Node.js practices.
- Dependencies/supply chain → dependency management and testing.
- New design/threat analysis/security review → threat modeling, ASVS, API security, focused sheets.
- Broad security audit → ASVS, API security, secure coding, cheat sheet index, and all references in scope.

Open actual sources; the index is navigation only. Use current official documentation when version/API/advisory facts may have changed.

## Rules for choosing skills and references

- Select skills that materially improve the current task; don't mechanically invoke all skills.
- Process skills (brainstorm/debug/plan) establish approach; domain/implementation guidance informs execution; review and verification close the loop.
- Skills are procedures, not separate agents, guarantees, or competing personas.
- If guidance conflicts, resolve it using explicit user requirements, root instructions, live implementation, evidence, security/data integrity, and the simplest correct solution. Explain consequential deviations.
- A skill example is not proof that a file, function, endpoint, API, dependency, schema field, or behavior exists in this ERP.
- For broad/high-risk work, widen reading deliberately and record what was reviewed.
- Do not create a new skill for a one-off task or duplicate existing instructions. Use progressive disclosure and evaluate skill behavior when possible.
- Always verify actual work and report what was and wasn't tested. Same-agent review is not independent verification.

## Skills, references, instructions, and automation

- `AGENTS.md` / `mandatoryai/README.md`: governing rules and always-needed project context.
- `mandatoryai/skills/`: reusable task procedures and workflows.
- `mandatoryai/technical/`: engineering/security knowledge and review criteria.
- Live source/schema/tests/runtime: facts about current system behavior.
- Tests, CI, scripts, permissions, and supported hooks: deterministic checks/enforcement where available.

## Completion report

Report result, exact changed files/components, rationale for important decisions, tests/checks actually run and outcomes, checks not run/blocked, and remaining risks/uncertainty. Never claim inspection, implementation, test success, commit, or deployment without evidence.
