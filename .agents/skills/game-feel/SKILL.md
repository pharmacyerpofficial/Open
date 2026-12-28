---
name: game-feel
description: Add clear, short visual and motion feedback to working Ludo actions without changing gameplay outcomes.
---

# Game feel — Ludo Battle

## Scope
Use after mechanics work for dice roll feedback, token movement, capture, safe-square confirmation, victory and button feedback.

## Rules
- Feedback reacts to authoritative gameplay events; it must never decide or alter the rules.
- Keep feedback short and readable on mobile.
- Use easing, small scale changes, subtle camera motion and clear highlights; avoid long blocking sequences.
- Do not obscure the board or legal token selection.
- Respect reduced-motion preferences where practical.
- Never let animation timing change turn order, dice values, capture or win state.

## Verification
Test normal move, capture, no-legal-move, restart and win flow. Confirm input remains responsive during and after animations.

## Upstream
https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/game-feel/SKILL.md
