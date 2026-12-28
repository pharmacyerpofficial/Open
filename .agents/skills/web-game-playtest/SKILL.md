---
name: web-game-playtest
description: Verify this browser game with real browser inputs, screenshots, state assertions and console/network error checks.
---

# Browser game playtesting — Ludo Battle

## Scope
Use after UI, gameplay, rendering or responsive changes. A visible canvas alone does not prove the game is playable.

## Core test journey
1. Open the Vite dev/preview URL in a fresh browser context.
2. Record viewport, browser, device/emulation status and initial screen.
3. Capture setup screen.
4. Select 2, 3 and 4 players in separate resets; start each game.
5. Confirm setup hides, board is visible, HUD updates and dice becomes enabled.
6. Roll dice; verify displayed roll and legal token choices.
7. Select a legal token and confirm its position changes correctly.
8. Verify restart/new game returns to setup and resets state.
9. Check one tap causes one action; inspect errors and failed requests.
10. Capture full viewport for setup and active play.

## Evidence rules
- Establish before → input → after. Do not mutate internal state to force a pass.
- A build pass or advancing render loop does not prove the screen is visible.
- Inspect screenshots for black/blank frames, clipping, overlays and unreadable text.
- Emulated phone viewport cannot establish actual Android GPU performance or touch reliability.
- Report browser/device, viewport, steps, screenshot and console result. Mark missing physical-device tests as unverified.

## Project constraints
Do not add Playwright or another package to the production app. Use an already available browser driver or a disposable test environment if available.

## Upstream
https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/web-engines/web-game-playtest/SKILL.md
