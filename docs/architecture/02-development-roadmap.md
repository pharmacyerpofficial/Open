# Custom Windows Game Development Roadmap (No Engine)

## Guiding strategy

Build our own C++ game framework for Windows using Win32 and DirectX 12. Do not use Unreal Engine, Unity, Godot, or another pre-built game engine. Start with a tiny working renderer and a playable vertical slice; expand only after profiling and validating each milestone.

A custom engine is a major undertaking. The roadmap deliberately separates engine/framework engineering from building the actual game world.

## Phase 0 — Technical planning

- Confirm Windows PC as the first platform.
- Confirm no pre-built game engine.
- Set C++, Win32, DirectX 12, HLSL, XAudio2, CMake, and MSVC as the initial technology direction.
- Choose a reference PC and measurable performance targets.
- Decide the dependency policy; default to Windows SDK and custom code until a dependency is justified and approved.
- Continue world planning: map scale, relative settlement positions, watersheds, rivers, lakes, dams, and road corridors.

**Exit criteria:** technical baseline and reference hardware documented.

## Phase 1 — Native Windows application

- Create CMake project and MSVC build.
- Create a Win32 application window and message loop.
- Add logging, error handling, and clean shutdown.
- Add keyboard and mouse input.
- Add a repeatable Debug and Release build.

**Exit criteria:** application builds from a clean checkout, opens a window, handles input, resizes, and closes cleanly.

## Phase 2 — Minimal DirectX 12 renderer

- Initialize DXGI and Direct3D 12 device.
- Create swap chain, command queue, command allocator/list, fences, and descriptor heaps.
- Clear and present a frame.
- Compile a minimal HLSL shader.
- Draw a triangle, then a 3D mesh.
- Add camera and transform matrices.
- Add GPU validation and diagnostics.

**Exit criteria:** stable 3D scene renders without synchronization or resource-lifetime errors.

## Phase 3 — Small 3D framework

- Add mesh and texture resource handling.
- Add basic materials and lighting.
- Add camera controls and scene objects.
- Add basic collision primitives and ray queries.
- Add a simple asset loading path.
- Add frame-time and memory telemetry.

**Exit criteria:** a small test scene can be loaded, explored, and profiled.

## Phase 4 — First playable vertical slice

Build one compact area:
- Small hill/valley terrain.
- A few village buildings and paths.
- One road and bridge.
- A river or lake edge.
- Basic vegetation.
- Third-person character movement and camera.
- One interaction.
- Basic save/load proof.

**Exit criteria:** playable prototype works reliably on the reference PC and meets the agreed initial performance budget.

## Phase 5 — World systems

- Develop terrain chunk and region data.
- Add visibility culling, LOD, and instancing.
- Add asynchronous asset streaming.
- Add world-region and point-of-interest definitions.
- Add coherent rivers, tributaries, lakes, reservoirs, and water crossings.
- Add road and settlement content pipelines.

**Exit criteria:** multiple connected test regions stream without unacceptable frame-time spikes or memory growth.

## Phase 6 — Expand the Nepal-inspired world

- Block out the five approved cities and nine approved villages.
- Add mountain, hill, valley, forest, and Terai regions.
- Add major river watersheds and tributaries.
- Add natural lakes and selected geographically plausible dams/reservoirs.
- Add waterfalls, wetlands, canals, bridges, tunnels, winding roads, trails, farms, and smaller settlements.
- Preserve the village-rich landscape throughout expansion.

**Exit criteria:** all major locations and the major geographic systems are represented in a connected world blockout.

## Phase 7 — Gameplay expansion

- Add a robust player controller and interaction system.
- Add a first vehicle and vehicle framework.
- Add NPCs and wildlife.
- Add ambient activity and basic AI.
- Add missions, activities, and progression.
- Add audio and environmental effects.

**Exit criteria:** a repeatable exploration and gameplay loop exists.

## Phase 8 — Visual upgrades and optimization

- Improve materials, lighting, shadows, water, vegetation, and effects.
- Expand LOD and streaming quality.
- Profile CPU, GPU, memory, and loading.
- Add graphics settings and quality presets.
- Test on minimum and recommended hardware.

**Exit criteria:** stable packaged Windows build with documented performance characteristics.

## Phase 9 — Release preparation

- Build packaging and installer workflow.
- Add crash reporting/log collection appropriate to the project.
- Test save compatibility and clean installation.
- Validate asset licenses.
- Create user documentation and release notes.

## Important constraints

- No pre-built game engine.
- No full-world build before the renderer and vertical slice are proven.
- Avoid unnecessary external dependencies; explicitly review any proposed dependency.
- Do not promise GTA V-level fidelity or performance before profiling demonstrates what is achievable.
- Keep planning decisions and implementation status documented in the repository.
