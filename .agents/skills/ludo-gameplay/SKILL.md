---
name: ludo-gameplay
description: Preserve and test the rules, turn state, dice, token movement, safe squares, captures and win condition of this local multiplayer Ludo game.
---

# Ludo gameplay — Ludo Battle

## Scope
Use for rules, turn order, dice, legal moves, token paths, safe squares, captures, home lanes, winning and reset behavior.

## Invariants
- Preserve 2-, 3- and 4-player local modes.
- Each active player has four tokens.
- A token in base requires the game's configured entry roll.
- Legal moves must follow the configured clockwise track and correct player home lane.
- Safe squares cannot be captured.
- Landing on an opponent's unprotected token captures it and returns it to base.
- A turn advances only according to the actual rules implemented; do not infer rules from visual layout.
- Win only when all four tokens of a player reach their destinations.

## Workflow
1. Read the current track, starts, lanes, safe-square set and state transition code.
2. Write down current behavior before changing rules.
3. Check edge cases: overshoot, multiple legal tokens, no legal move, safe square, capture, exact finish, game over and restart.
4. Test each player count and turn sequence.
5. Keep game rules separate from animation/presentation where possible; visual animation must not change authoritative token state.

## Verification
Use deterministic dice/test hooks only in isolated tests, not in live gameplay. Verify path index and token state, then check visible token placement in browser.

## Upstream
Related discipline: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/input-systems/SKILL.md
