# Ludo Battle — Agent Instructions

## Project identity
This is a browser-based local multiplayer 3D Ludo game. It uses plain HTML, CSS and JavaScript, Three.js, and Vite. The installed Three.js version is pinned by package metadata; do not upgrade it or introduce a framework/dependency unless the user explicitly asks.

## Source layout
- `index.html` is the browser shell and game lobby.
- `src/main.js` installs the startup controller.
- `src/game.js` owns the Three.js board, turn state, and token animations.
- `src/ai.js` contains the rule-aware computer move selector.

## Required workflow
1. Read `mandatoryai/README.md` and `mandatoryai/AI-ENGINEERING-WORKFLOW.md` for the shared engineering process.
2. For every game-development task, read `.agents/skills/router/SKILL.md`, then open the smallest relevant skill(s) under `.agents/skills/`.
3. For bugs, use `mandatoryai/skills/systematic-debugging/SKILL.md` before changing code.
4. Inspect the live source and actual call paths before editing. The main game currently lives in `index.html`; verify the current tree before assuming that remains true.
5. Preserve local multiplayer rules, token paths, player counts, touch support, and existing no-extra-dependency constraints.
6. Treat Android/Chrome mobile rendering as a first-class target. Do not assume desktop success proves mobile success.
7. Make focused changes, run `npm run build`, inspect the diff, and verify the original symptom with a real browser/device when available.
8. Do not claim a visual or interaction bug is fixed solely because JavaScript syntax or the production build passes. State what was and was not tested.

## Current project constraints
- Target: mobile browser first, desktop browser also supported.
- Runtime: Three.js + browser APIs; Vite is tooling only.
- No additional runtime packages without explicit approval.
- Keep Android-safe fallback rendering unless a tested replacement is proven on the target device.
- UI controls must remain above the canvas, have real touch hit areas, and be reachable at phone viewport sizes.
- Avoid broad lighting/material changes when investigating a black or blank canvas. Establish renderer, camera, scene, draw-call and console evidence first.

## Skill routing
Use `.agents/skills/router/SKILL.md` as the entry point. Skill files are project-specific working guides informed by the upstream GameDev Agent Skills project; source links and scope are documented in each skill.
