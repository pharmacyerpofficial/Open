---
name: performance-optimization
description: Measure and improve frame time, draw calls, memory, texture cost and mobile GPU performance without premature optimization.
---

# Performance optimization — Ludo Battle

## Scope
Use for slow frames, hot phones, excessive draw calls, memory growth, texture cost or mobile-specific quality settings.

## Workflow
1. Define target device and measurable budget; compare the same scene and action.
2. Measure CPU frame time, GPU/frame presentation where possible, draw calls, triangles, texture memory and sustained performance.
3. Separate CPU-bound from GPU-bound work before changing code.
4. Prefer high-impact, low-risk changes: instancing repeated static meshes, reducing overdraw, sensible culling, capped pixel ratio and texture sizes.
5. Avoid per-frame allocations and repeated scene traversal.
6. Do not pool or simplify assets without evidence.
7. Recheck visual quality and gameplay after optimization.

## Mobile rules
- Pixel ratio 2 draws four times as many pixels as 1; use a deliberate cap and measure.
- Emulated viewport cannot prove thermal or sustained-device behavior.
- Keep a safe fallback path; change one quality setting at a time.
- Procedural textures should be generated once and reused; avoid creating canvas textures during animation.
- Avoid excessive normal detail that shimmers at phone resolution.

## Verification
Compare before/after on the same phone and route. Report frame-time/draw-call measurements where available, and note if physical-device profiling was not performed.

## Upstream
https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/performance-optimization/SKILL.md
