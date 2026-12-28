# Ludo Battle Agent Skills

These are the project-selected skills for this repository. They are concise, project-specific working procedures informed by the upstream [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) project. They are not a copy of the entire 82-skill catalogue.

## Start here
- [router](./router/SKILL.md) — required entry point for every game task.

## Installed skills
| Skill | Use for |
|---|---|
| [threejs-scene-setup](./threejs-scene-setup/SKILL.md) | Blank/black scene, camera, renderer, resize, render loop and WebGL lifecycle |
| [threejs-materials-lighting](./threejs-materials-lighting/SKILL.md) | PBR materials, procedural maps, lights, shadows and colour management |
| [game-ui-ux](./game-ui-ux/SKILL.md) | Menus, HUD, touch hit areas, screen flow and responsive layout |
| [web-game-playtest](./web-game-playtest/SKILL.md) | Real browser input, screenshots, state checks and console/network errors |
| [performance-optimization](./performance-optimization/SKILL.md) | Mobile frame time, draw calls, texture cost and memory |
| [game-visuals](./game-visuals/SKILL.md) | Art direction, readability, surface appearance and visual polish |
| [ludo-gameplay](./ludo-gameplay/SKILL.md) | Ludo rules, dice, turns, path, capture, safe squares and victory |
| [game-feel](./game-feel/SKILL.md) | Animation and feedback layered on top of working mechanics |

## How to use
1. Read `../AGENTS.md` (repository root) and this index.
2. Read the router skill.
3. Open only the relevant skill(s) for the current task.
4. Also apply the existing `mandatoryai/skills/systematic-debugging`, `test-driven-development`, `writing-plans` and `verification-before-completion` procedures when their triggers apply.
5. Keep upstream Three.js examples compatible with this repository's actual `three` version. Do not add packages without approval.

## Source and attribution
Upstream project: https://github.com/gamedev-skills/awesome-gamedev-agent-skills
The selected skill pages are linked individually in each local `SKILL.md`. The local files adapt their workflows to this repository's plain Three.js/Vite implementation and mobile-first constraints.
