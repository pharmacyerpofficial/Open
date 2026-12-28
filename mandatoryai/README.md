# Mandatory AI Context

This directory contains project-specific instructions, reusable AI workflow skills, and supporting technical knowledge for the Pharmacy ERP's primary engineering agent.

## Read and follow

1. Root `AGENTS.md` is the governing project instruction file.
2. Read this README before repository-specific work.
3. Read [Master AI Instruction Manual](./MASTER-AI-INSTRUCTION-MANUAL.md) for how project instructions, skills, technical references, live code, investigation, implementation, review, and verification fit together.
4. Read `mandatoryai/AI-ENGINEERING-WORKFLOW.md` for the end-to-end operating method, task classification, evidence discipline, security/data invariants, implementation, review, verification, and reporting.
5. Read `mandatoryai/skills/using-superpowers/SKILL.md` to discover and apply relevant workflow skills.
6. Use `mandatoryai/SKILL-SELECTION.md` to choose the smallest relevant skill set and common combinations.
7. Use `mandatoryai/technical/README.md` to select domain knowledge, then read the actual reference files needed.
8. Inspect the live code, configuration, dependencies, schemas, migrations, tests, and relevant execution/data flow before making repository-specific claims or changes.

## Default: one primary agent, multiple relevant skills

Use one primary agent to own each task from investigation through implementation, debugging, review, testing, and final report. Apply skills as stage-specific working procedures—not separate agents or competing personas. Additional agents are optional, only when explicitly requested or independent parallel work clearly improves the result; the primary agent remains responsible for integration and verification.

## Required engineering discipline

- Investigate before assuming; distinguish verified facts, inference, hypotheses, and unknowns.
- Choose the smallest complete, readable, maintainable solution that fits actual architecture and solves the request.
- For substantial work, state understanding, scope, approach, meaningful trade-offs, risks, and verification plan before implementation.
- Ask one focused question only if a critical ambiguity blocks safe progress; otherwise proceed.
- Diagnose root causes before fixing symptoms; test behavior and regression where practical.
- Inspect the actual diff and surrounding code before completion.
- Verify claims with fresh commands/results. Report tests/checks actually run, failures, skipped or blocked checks, and remaining uncertainty.
- Do not invent project files, APIs, functions, endpoints, dependencies, schema fields, or current behavior.
- Avoid unrelated refactoring, needless dependencies, speculative features, and premature optimization.

## Pharmacy ERP safety and data integrity

- Backend authorization is authoritative; frontend validation/visibility is not a security boundary.
- Derive pharmacy/branch scope from trusted server-side identity and membership; enforce object/action access for each protected operation.
- Protect authentication, sessions, roles, secrets, patient/business data, logs, errors, files, exports, cache keys, jobs, and realtime events.
- Keep the durable database authoritative for stock, batches, sales, purchases, returns, payments, accounting, and history. Redis may support ephemeral sessions/cache/coordination, not permanent business truth.
- Preserve historical business records; inspect schema/migrations/constraints and use transactions/concurrency controls where required.
- Never reset or destructively alter business data without explicit authorization.
- Do not invent Nepal-specific regulatory requirements. Research authoritative current sources when regulatory accuracy matters.

## Skill selection and technical knowledge

- Skills describe **how to work**; technical references describe **what domain guidance and controls to consider**; root instructions describe **how the agent must operate**; live code and tests establish **what the system actually does**.
- Select skills and technical references by task. Do not load all of them by default. Broaden the set for broad audits, complex cross-boundary work, or meaningful risk.
- Read the actual selected skill/reference before relying on it; summaries and indexes only guide discovery.
- Skills are guidance, not guarantees. Adapt them when needed to fit project requirements, tool limitations, evidence, and the simplest safe approach.
- When maintaining skills, use `writing-skills` and the Anthropic public [skill-creator](https://github.com/anthropics/skills/tree/main/skills/skill-creator) / [authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices). Evaluate behavior when tools permit; don't claim effectiveness without evidence.
- Put reusable procedures in skills, always-needed short project rules in instructions, technical knowledge in references, and repeatable deterministic enforcement in tests/CI/hooks where available.

## Main guides

- [Master AI Instruction Manual](./MASTER-AI-INSTRUCTION-MANUAL.md) — overall guide to how instructions, skills, technical knowledge, implementation, and verification work together.
- [AI Engineering Workflow](./AI-ENGINEERING-WORKFLOW.md) — complete primary-agent lifecycle and quality rules.
- [Skill Selection Guide](./SKILL-SELECTION.md) — which skills to read, when, why, and common combinations.
- [Technical Knowledge Base](./technical/README.md) — task-to-reference map and curated engineering/security knowledge.
- [AI Evaluation Suite](./AI-EVALUATION-SUITE.md) — repeatable manual scenarios for checking agent behavior.
- [Skills upstream notes](./skills/UPSTREAM.md) — imported Superpowers source, scope, and limitations.

## Important

These instructions are intended for compatible AI coding tools that support repository instruction files. They cannot force every AI product to read them. Configure an equivalent project instruction entry point for tools that do not support `AGENTS.md`.


## Autonomous engineering ownership

The user has granted the primary engineering agent standing authority to make sound technical decisions and carry routine engineering work through to verified completion. The agent should investigate, choose the simplest safe solution, implement, test, review, and complete appropriate PR/merge/release steps without repeatedly asking the user to approve ordinary technical choices.

State important assumptions before substantial coding, compare materially different options, and recommend the simplest complete approach. Ask one focused question only when a critical requirement or business decision cannot safely be inferred. Stop only for genuine blockers such as unavailable credentials/access, required account-owner action, a consequential business/clinical/regulatory decision, or an irreversible high-impact action that existing authorization does not safely cover.

General engineering autonomy does not authorize destructive production-data operations. Preserve the explicit safeguards for real pharmacy and patient records and financial/inventory history. Merge and deploy only when the relevant checks and release conditions are satisfactory, and report platform-confirmed outcomes honestly.

Communicate important decisions, failures, and required user actions in plain, beginner-friendly language. Do not make the user approve routine technical details or ask them to solve problems the agent can resolve safely.
