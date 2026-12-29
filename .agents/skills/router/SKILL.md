---
name: router
description: Select the smallest relevant game-development skill for this repository before any game task.
---

# Ludo Battle skill router

## Project fingerprint
- Browser game: Vite, HTML/CSS/JavaScript, Three.js.
- Dependency currently declared: `three ^0.170.0`; keep the project's installed API version. Do not copy examples targeting newer Three.js releases without checking compatibility.
- Browser shell and lobby: `index.html`.
- Startup bootstrap: `src/main.js`.
- Three.js game and gameplay state: `src/game.js`.
- Rule-aware computer move selector: `src/ai.js`.
- Target: Android Chrome/mobile touch first, desktop browser second.
- Multiplayer: 2–4 local players on one device.

## Routing
| Task | Read this skill | Add only when needed |
|---|---|---|
| Blank/black scene, camera, renderer, resize, animation loop, WebGL context | `threejs-scene-setup` | `threejs-materials-lighting` for material/light diagnosis |
| Material, PBR, texture, lighting, shadows, colour | `threejs-materials-lighting` | `game-visuals` for art direction; `performance-optimization` for cost |
| Menu, HUD, setup overlay, touch/click, responsive layout | `game-ui-ux` | `web-game-playtest` to replay taps |
| Real browser validation, screenshots, console errors, mobile viewport | `web-game-playtest` | relevant implementation skill for the defect |
| Frame rate, draw calls, memory, instancing, mobile GPU budget | `performance-optimization` | `threejs-scene-setup` or `threejs-materials-lighting` as relevant |
| Visual style, readable board, lighting mood, material appearance | `game-visuals` | Three.js materials skill for implementation |
| Token movement, dice, turn order, safe squares, capture, win rules | `ludo-gameplay` | `game-ui-ux` for player feedback |
| Feedback, animation, transitions, dice/token feel | `game-feel` | gameplay/UI skill for the event itself |

## Rules
1. Read the selected skill before implementation.
2. Read existing mandatory engineering skills for debugging, planning, TDD and verification as appropriate; game skills complement them, not replace them.
3. Never route to Godot, Unity, Unreal, Phaser or React Three Fiber skills: this project is plain Three.js.
4. Do not add dependencies just to satisfy a skill. Prefer browser-native tests and existing scripts.
5. For a rendering failure, reproduce and inspect first. Do not change lighting, materials, camera and post-processing together.
6. Report actual evidence and unverified device behavior.

## Upstream references
- Router: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/router/SKILL.md
- Catalogue: https://github.com/gamedev-skills/awesome-gamedev-agent-skills
