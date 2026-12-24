# Custom Web Game Framework Architecture

## Product direction

- **Platforms:** Android and Windows PC through modern web browsers.
- **Game:** Third-person 3D Nepal-inspired open-world game.
- **Approach:** Browser-first, cross-platform delivery.
- **Framework:** Custom modular web game framework; no pre-built game engine.
- **Rendering baseline:** WebGL 2.
- **Future option:** WebGPU may be added as a separate backend after compatibility and performance testing.
- **Graphics strategy:** Start optimized and improve visual quality incrementally.

Do not build a Windows-only executable or make DirectX 12/Win32 a requirement. The browser is the runtime platform. The user should be able to open a hosted game page on Android or Windows without installing a native game package.

This is still a substantial engineering project. A custom renderer, asset pipeline, world streaming, physics, tools, and gameplay systems must be built and tested. Begin with a tiny browser-playable prototype.

## Technology baseline

| Technology | Responsibility |
|---|---|
| TypeScript (preferred) or JavaScript | Game logic, framework modules, data models |
| HTML | Browser document and accessible interface structure |
| CSS | Menus, HUD, responsive layout, touch-control presentation |
| WebGL 2 | Initial cross-browser 3D rendering API |
| GLSL ES | WebGL shader programs |
| Browser APIs | Input, timing, audio, files/cache, and lifecycle where appropriate |
| Git + GitHub | Source control and collaboration |
| Static web hosting | Early playable previews and prototype distribution |

Use a simple build/dev workflow that can produce static browser assets. A lightweight development tool such as Vite may be evaluated for local development and bundling, but it is not a game engine. Do not add runtime libraries or third-party dependencies without documenting the need and reviewing them first.

WebGPU is not assumed to be available on every target Android device or browser. It must remain optional until a tested compatibility matrix proves otherwise.

## Platform and input layer

### Browser lifecycle
- Start, pause, resume, and handle page visibility changes.
- Handle viewport resize, orientation changes, and device pixel ratio.
- Detect WebGL 2 availability and show a clear compatibility message when unavailable.
- Handle context loss and restoration where possible.
- Avoid assuming the tab remains active or continuously scheduled.

### Input
- Android: touch controls, multi-touch handling, tap/drag interaction, and optional device orientation only with explicit permission.
- Windows desktop: keyboard and mouse.
- Keep input actions abstract so gameplay code does not depend on a particular device.
- Provide configurable sensitivity, button size, and control placement.

## Core architecture

### 1. Application shell
- Responsive browser page and game canvas.
- Loading screen, menus, settings, pause state, and error display.
- Device and rendering capability checks.
- Safe handling of browser focus and visibility changes.

### 2. Renderer
- WebGL 2 context and capability initialization.
- Shader compilation, linking, and diagnostics.
- Vertex/index buffers, textures, framebuffers, and resource lifetime.
- Camera, transforms, materials, lighting, shadows, and post-processing.
- Frustum culling, draw-call batching, instancing, and level of detail.
- Context-loss recovery and graceful fallback behavior.

Start with a simple forward-rendered scene and a small number of lights. Add advanced rendering only after the basic renderer is stable and profiled on both a representative Android device and desktop hardware.

### 3. Asset pipeline
- Mesh, texture, material, and shader loading.
- Compressed and appropriately sized assets.
- Asset metadata, stable identifiers, and versioning.
- Offline conversion/import tools where needed.
- Explicit asset licensing and provenance records.
- Progressive loading and caching of appropriate assets.

Do not invent a complex proprietary asset format at the beginning. Choose a documented, practical asset format and build only the import steps the prototype needs.

### 4. Scene and world
- Lightweight entity/component or similarly modular scene representation.
- Transform hierarchy.
- Static and dynamic objects.
- Terrain tiles and region metadata.
- Spatial partitioning for visibility and collision queries.
- Region streaming and asynchronous asset loading.
- Data-driven settlement, road, water, and point-of-interest definitions.

### 5. Gameplay framework
- Third-person player controller and camera.
- Device-independent action mapping.
- Interaction interface.
- Vehicle framework.
- NPC and wildlife framework.
- Mission and activity state.
- Save/load and settings, using browser storage carefully and with versioning.

Keep gameplay logic independent from WebGL-specific rendering code.

### 6. Physics and collision
Start with simple collision primitives and ray/shape queries sufficient for the prototype:
- Static terrain collision.
- Player capsule collision.
- Basic interaction/raycast queries.
- Vehicle physics only after player movement and terrain are proven.

A production physics simulation is a major subsystem. Do not imply that a few custom collision routines equal a mature physics engine. Reassess whether to implement more physics internally or approve a dedicated dependency when vehicle development begins.

### 7. Audio
- Browser audio initialization in response to user interaction where required.
- Ambient loops and one-shot effects.
- Region ambience, footsteps, vehicles, rivers, and waterfalls.
- Audio resource cleanup and sensible limits for mobile devices.

### 8. Tools and diagnostics
- Logging and clear error reporting.
- Debug camera and developer controls.
- Frame-time, memory, draw-call, and asset-loading telemetry.
- Asset validation and content checks.
- Repeatable static builds and hosted preview workflow.

## Suggested repository layout

```text
Open/
  README.md
  index.html
  package.json
  tsconfig.json
  docs/
    world/
    architecture/
  src/
    app/
    platform/
    input/
    renderer/
    assets/
    scene/
    world/
    physics/
    audio/
    gameplay/
    ui/
    tools/
  shaders/
  public/
    assets/
  tests/
  tools/
  dist/              # Generated build output; do not commit unless deliberately required
```

The actual code layout may evolve as the first prototype reveals the right boundaries.

## Frame loop

The intended high-level loop is:

1. Read browser/device input.
2. Advance fixed-step simulation where needed.
3. Update player, world, and gameplay systems.
4. Determine visible objects and prepare render data.
5. Submit WebGL 2 rendering commands.
6. Record frame-time and diagnostic information.

Use requestAnimationFrame for rendering. Keep simulation timing stable and avoid expensive asset loading or compilation in the frame loop.

## World scale and streaming

- Represent the game world as geographic regions and streamed terrain chunks.
- Keep the authoritative settlement roster and geographic decisions in Markdown.
- Use spatial indexes to find nearby objects and relevant terrain.
- Load and unload assets according to distance, device capability, and memory budget.
- Keep world data separate from rendering implementation.
- Design chunk sizes and quality levels around both mobile and desktop testing.
- Do not lock final coordinates or streaming cell sizes before map scale is agreed and tested.

## Optimization-first graphics plan

Mobile performance is a first-class requirement:
- Conservative terrain and mesh complexity.
- Sensible texture dimensions and memory budgets.
- Frustum and distance culling.
- Instancing for repeated vegetation and props.
- Level-of-detail meshes and terrain.
- Limited real-time shadow casters.
- Carefully controlled transparency and water effects.
- Region streaming and progressive asset loading.
- Adaptive render resolution or quality settings where useful.
- Monitor thermal throttling, battery use, and memory pressure on Android.

Desktop can offer higher quality settings, but both platforms must share the same world and gameplay data. Do not promise identical visual quality or frame rate across different hardware.

## Browser delivery and development workflow

- Keep the game deployable as static web assets for the early prototype.
- Use hosted previews so the user can open builds on an Android device.
- Keep source code and design decisions in GitHub.
- Do not assume a phone alone provides the same debugging, profiling, and asset-authoring experience as a desktop development environment. Use browser-based/cloud development tools where helpful, and validate performance on real target devices.
- Multiplayer, accounts, and server infrastructure are not part of the initial prototype unless separately approved.

## Engineering risks

- A custom renderer and game framework are significant projects.
- Browser/device GPU capabilities and memory limits vary substantially.
- Mobile browser tabs can be suspended, lose context, or be terminated under memory pressure.
- A realistic large open world requires careful asset production, streaming, and performance work.
- WebGPU support varies; it must not be a hard requirement for the first release.
- Creating all art assets and the world is a separate large workload.

## Decisions still open

- Minimum supported Android/browser versions and desktop browsers.
- Representative Android test device(s) and desktop performance target.
- Initial resolution and frame-rate targets for each class of device.
- TypeScript build tooling and dependency policy.
- Asset formats and compression strategy.
- Save-data strategy and offline expectations.
- Single-player scope and future online requirements.
- Final world dimensions and region streaming strategy.
- Whether any third-party physics, import, or tooling libraries may be approved later.

## First technical acceptance test

The first prototype is successful only when it can:
- Build from a clean checkout using documented steps.
- Open from a hosted HTTPS page in a supported browser.
- Detect and initialize WebGL 2.
- Render a colored 3D object with a movable camera.
- Support keyboard/mouse on desktop and basic touch input on Android.
- Resize and handle orientation changes cleanly.
- Display useful errors if WebGL 2 is unavailable or initialization fails.
- Recover gracefully from a WebGL context loss where practical.
- Run repeatably on at least one real Android test device and one desktop browser.
