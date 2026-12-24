# Web-First Game Development Roadmap

## Guiding strategy

Build a browser-first, cross-platform 3D game for Android and Windows PC. Use a custom modular web game framework, with WebGL 2 as the initial rendering baseline. Do not use Unreal Engine, Unity, Godot, or another pre-built game engine.

The browser is the delivery platform. Android users play with touch controls; desktop users play with keyboard and mouse. WebGPU may be evaluated later, but the first prototype must not depend on it.

A custom game framework is a major undertaking. The roadmap separates framework engineering from building the actual Nepal-inspired world. Start with a small, playable vertical slice.

## Phase 0 — Technical planning

- Confirm web-first delivery for Android and Windows desktop browsers.
- Confirm no pre-built game engine.
- Set TypeScript/JavaScript, HTML/CSS, WebGL 2, and GLSL ES as the initial technology direction.
- Keep WebGPU optional.
- Confirm dependency policy and choose only the build tooling needed to produce browser assets.
- Define representative Android and desktop test targets.
- Continue world planning: map scale, relative settlement positions, watersheds, rivers, lakes, dams, and road corridors.

**Exit criteria:** browser/platform baseline, dependency policy, and initial test devices documented.

## Current implementation status (2026-12-24)

The first browser prototype is now in the repository:
- TypeScript + Vite project shell.
- WebGL 2 renderer with GLSL ES shaders.
- Procedural 3D terrain mesh with basic altitude-based materials and lighting.
- Basic free-fly camera and keyboard/touch movement.
- Procedural winding road ribbon and river ribbon following the terrain.
- GitHub Actions type-check/build workflow has passed for the initial renderer.

This is an early technical prototype, not yet a playable open-world game. It does not yet have a third-person character, buildings, detailed vegetation, bridges, vehicles, world streaming, or a public hosted preview. The road and river are first-pass procedural meshes and need visual/device testing.

## Phase 1 — Browser application shell

- Create the minimal web project and documented build workflow.
- Create responsive page and game canvas.
- Add loading/error states and basic application lifecycle.
- Handle resize, orientation, focus, and page visibility.
- Add keyboard/mouse input abstraction.
- Add touch input abstraction and a basic on-screen control test.
- Host a simple preview that can be opened on Android and desktop.

**Exit criteria:** hosted page opens on target browsers, responds to basic input, resizes, and reports unsupported rendering clearly.

## Phase 2 — Minimal WebGL 2 renderer

- Detect and initialize WebGL 2.
- Create shader compile/link diagnostics.
- Clear and present a frame.
- Draw a triangle, then a 3D mesh.
- Add camera and transform matrices.
- Add basic depth testing and simple lighting.
- Handle resource cleanup and context loss/restoration where practical.

**Exit criteria:** stable 3D scene renders on a real Android device and a desktop browser.

## Phase 3 — Small 3D framework

- Add mesh and texture resource handling.
- Add basic materials and lighting.
- Add camera controls and scene objects.
- Add basic collision primitives and ray queries.
- Add a simple asset loading path.
- Add frame-time, draw-call, and memory telemetry.
- Add configurable quality settings.

**Exit criteria:** a small test scene can be loaded, explored, and profiled on both device classes.

## Phase 4 — First playable vertical slice

Build one compact area:
- Small hill/valley terrain.
- A few village buildings and paths.
- One winding road and bridge.
- A river or lake edge.
- Basic vegetation.
- Third-person character movement and camera.
- Touch controls on Android and keyboard/mouse on desktop.
- One interaction.
- Basic save/load proof if appropriate.

**Exit criteria:** playable prototype works reliably on target Android and desktop browsers and meets agreed initial performance budgets.

## Phase 5 — World systems

- Develop terrain chunk and region data.
- Add visibility culling, LOD, and instancing.
- Add asynchronous asset streaming.
- Add world-region and point-of-interest definitions.
- Add coherent rivers, tributaries, lakes, reservoirs, and water crossings.
- Add road and settlement content pipelines.
- Validate memory and loading behavior on mobile hardware.

**Exit criteria:** multiple connected test regions stream without unacceptable frame-time spikes or memory growth on target devices.

## Phase 6 — Expand the Nepal-inspired world

- Block out the five approved cities and nine approved villages.
- Add mountain, hill, valley, forest, and Terai regions.
- Add major river watersheds and tributaries.
- Add natural lakes and selected geographically plausible dams/reservoirs.
- Add waterfalls, wetlands, canals, bridges, tunnels, winding roads, trails, farms, and smaller settlements.
- Preserve the village-rich landscape throughout expansion.

**Exit criteria:** all major locations and major geographic systems are represented in a connected world blockout.

## Phase 7 — Gameplay expansion

- Improve the player controller and interaction system.
- Add a first vehicle and vehicle framework.
- Add NPCs and wildlife.
- Add ambient activity and basic AI.
- Add missions, activities, and progression.
- Add audio and environmental effects.
- Validate touch and desktop control quality separately.

**Exit criteria:** a repeatable exploration and gameplay loop exists on both target platform classes.

## Phase 8 — Visual upgrades and optimization

- Improve materials, lighting, shadows, water, vegetation, and effects.
- Expand LOD and streaming quality.
- Profile CPU, GPU, memory, loading, and thermal behavior.
- Add graphics settings and adaptive quality options.
- Test minimum and recommended device classes.
- Evaluate WebGPU as an optional backend only if it provides a measurable benefit and a suitable fallback remains available.

**Exit criteria:** stable browser builds with documented performance characteristics across target devices.

## Phase 9 — Release preparation

- Establish reliable static hosting and release/version workflow.
- Add crash/error diagnostics appropriate to a browser game.
- Test save compatibility and browser storage limits.
- Validate asset licenses.
- Test on real Android devices and desktop browsers.
- Create user documentation and release notes.

## Important constraints

- No pre-built game engine.
- WebGL 2 is the initial rendering baseline; do not require WebGPU.
- No Windows-only DirectX 12 or Win32 application requirement.
- Avoid unnecessary external dependencies; review and document any proposed dependency.
- No full-world build before the renderer and vertical slice are proven.
- Do not promise GTA V-level fidelity or performance before profiling demonstrates what is achievable.
- Mobile thermal, battery, memory, and GPU limits are core design constraints.
- Keep planning decisions and implementation status documented in the repository.
