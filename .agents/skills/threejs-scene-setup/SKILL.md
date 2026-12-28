---
name: threejs-scene-setup
description: Diagnose and maintain the Three.js scene, renderer, camera, resize, animation loop and WebGL lifecycle in this Vite browser game.
---

# Three.js scene setup — Ludo Battle

## Scope
Use for blank/black canvases, missing world, renderer failures, camera framing, resize issues, animation loop and WebGL context loss.

## Inspect before changing
- Read `package.json` and lockfile before using an API; the project currently declares Three.js `^0.170.0`. Do not use r187/r188-only APIs.
- Identify the actual canvas and parent container, computed size, CSS stacking, camera position/look target, near/far planes, scene background/fog, renderer pixel ratio and render loop.
- Check console/page errors and network failures. Check whether the canvas has nonzero dimensions and whether frames/draw calls advance.
- Confirm the camera sees the board/world bounds. Distinguish invisible geometry from an invisible/covered canvas.
- Check whether mobile fallback code converts materials or disables fog/shadows; do not remove it without device evidence.

## Safe diagnosis sequence
1. Reproduce on the affected viewport and record the exact initial screen.
2. Check DOM canvas dimensions, visibility, z-index, pointer-events and parent bounds.
3. Check renderer context, drawing buffer, frame count and draw calls.
4. Temporarily use a reversible unlit/normal diagnostic on a small representative mesh only if needed; never replace all materials as a permanent guess.
5. Check camera frustum, object transforms, visibility and clipping.
6. Inspect the first thrown exception and the first failed resource.
7. Change one cause at a time and replay the same reproduction.

## Invariants
- Keep WebGLRenderer unless there is a proven reason to migrate.
- Keep one render loop and update camera aspect/projection on resize.
- Cap mobile pixel ratio deliberately; measure before raising it.
- Avoid post-processing on mobile unless verified.
- Do not introduce new dependencies.
- Preserve touch interaction and the game canvas's layering.

## Verification
Run `npm run build`. Then test the real local browser build at phone size and desktop size. Capture the full viewport, inspect console errors, confirm the arena appears and that the animation continues. If no real browser/device is available, say so; build success is not visual proof.

## Upstream
https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/web-engines/threejs-scene-setup/SKILL.md
