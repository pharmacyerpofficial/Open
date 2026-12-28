---
name: game-visuals
description: Turn visual goals into coherent, readable lighting, materials, effects and rendering choices suited to the actual target device.
---

# Game visuals — Ludo Battle

## Scope
Use for art direction, board readability, surface appearance, lighting mood, environment detail and visual polish.

## Workflow
1. Inspect the current game and target device before choosing a technique.
2. Identify what the player should notice first: board path, token positions, active player, dice result and legal moves.
3. Keep the board readable and gameplay cues stronger than decoration.
4. Match material roughness, scale and detail to stone, grass, wood, metal and cloth rather than applying one generic texture everywhere.
5. Keep highlights and effects restrained; avoid making the whole scene brighter to fix one dark material.
6. Compare the same camera angle and exposure before/after; inspect a still and movement for shimmer.
7. Test the least capable target and report missing device checks.

## Mobile-first constraints
Prefer authored colour and baked/procedural detail over expensive real-time effects when the visual result is comparable. Maintain a reliable fallback and keep detail readable at phone resolution.

## Upstream
https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/game-visuals/SKILL.md
