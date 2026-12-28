---
name: game-ui-ux
description: Build and debug responsive, accessible game menus and HUDs with reliable mouse, keyboard and mobile touch interaction.
---

# Game UI/UX — Ludo Battle

## Scope
Use for setup/start menu, player count selector, dice/turn HUD, restart, overlays, hit targets and mobile layout.

## Required checks
- Inspect full viewport at phone portrait, phone landscape and desktop widths.
- Keep interactive overlays above the Three.js canvas with deliberate stacking contexts.
- Verify no parent or overlay unintentionally sets `pointer-events:none`, captures pointer events, or covers buttons.
- Buttons should have touch-safe hit areas (aim for at least 44 CSS px), clear active/disabled states and visible focus.
- Use semantic buttons, not clickable decorative elements.
- Avoid relying only on `pointerup` and `click` together without guarding duplicate activation.
- Respect safe areas and browser viewport changes; prevent the HUD from covering the board or essential actions.
- Keep text legible and high contrast; do not use colour as the only player identifier.

## Screen flow
Define the state transition explicitly: setup → active game → game over → new game/setup. UI should reflect the authoritative game state, not just hide/show unrelated controls. A start action should be idempotent while a transition is in progress.

## Debugging a dead button
1. Inspect the actual element, bounding box and computed style.
2. Inspect hit-test result at the button centre (`elementFromPoint`).
3. Check overlay stacking and pointer-events up the ancestor chain.
4. Check event listeners and whether an exception occurs in the handler.
5. Confirm the start state changes and the setup overlay is dismissed.
6. Replay on the same real phone; emulated touch is not proof of physical-device behavior.

## Verification
Test each player-count option, start, dice, token selection and new game. Check one tap triggers exactly one action. Capture full viewport and inspect browser console.

## Upstream
https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/game-ui-ux/SKILL.md
