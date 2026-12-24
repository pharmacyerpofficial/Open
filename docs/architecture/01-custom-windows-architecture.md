# Custom Windows Game Framework Architecture (No Game Engine)

## Product direction

- Platform: Windows PC.
- Game: third-person 3D Nepal-inspired open-world game.
- Graphics strategy: start optimized and improve visual quality incrementally.
- No pre-built game engine: do not use Unreal Engine, Unity, Godot, or another engine as the foundation.
- Build a custom game framework in C++ using Windows-native APIs and DirectX 12.

This is a substantially larger engineering project than making a game inside an existing engine. The first milestone must be a small, working 3D prototype, not the entire open world.

## Technology baseline

| Technology | Responsibility |
|---|---|
| C++ | Game and framework implementation |
| Win32 API | Native Windows application window, messages, input integration |
| DirectX 12 | GPU rendering, command queues, resources and presentation |
| HLSL | Vertex, pixel and compute shaders |
| XAudio2 | Windows-native audio playback |
| CMake + MSVC | Build configuration and Windows compilation |
| Git + GitHub | Source control and collaboration |

DirectX 12 is a graphics API, not a game engine. The project must implement the renderer, resource management, scene representation, asset loading, world systems, and gameplay framework itself.

Prefer Windows SDK capabilities and avoid third-party dependencies initially. If a later requirement makes a library genuinely worthwhile, document the reason and get approval before adding it.

## Core architecture

### 1. Platform layer
- Win32 window creation and message loop.
- Keyboard and mouse input; controller support later.
- File-system paths, timing, and application lifecycle.
- DPI awareness and window resizing.

### 2. Renderer
- DirectX 12 device and adapter selection.
- Swap chain, command queues, command lists, fences, and descriptor heaps.
- GPU buffer and texture allocation.
- Shader compilation and pipeline state management.
- Camera, transforms, materials, lighting, shadows, and post-processing.
- Debug layer and GPU validation during development.

Start with a forward-rendered scene and a small number of lights. Add more advanced rendering only after the basic renderer is stable and profiled.

### 3. Asset pipeline
- Mesh, texture, material, and shader loading.
- Asset metadata and stable identifiers.
- Offline conversion/import tools where needed.
- Explicit asset licensing and provenance records.
- Resource lifetime management and GPU upload staging.

Do not invent a complex proprietary asset format at the beginning. Start with a documented, minimal format or a small approved importer, then evolve it when content needs are clear.

### 4. Scene and world
- Entity/component or similarly lightweight scene representation.
- Transform hierarchy.
- Static and dynamic objects.
- Terrain tiles and region metadata.
- Spatial partitioning for visibility and collision queries.
- Region streaming and asynchronous asset loading.
- Data-driven settlement, road, water, and point-of-interest definitions.

### 5. Gameplay framework
- Third-person player controller and camera.
- Interaction interface.
- Vehicle framework.
- NPC and wildlife framework.
- Mission and activity state.
- Save/load and settings.

Keep gameplay logic separate from DirectX-specific rendering code.

### 6. Physics and collision
Start with simple, deterministic collision primitives and ray/shape queries sufficient for the prototype:
- Static terrain collision.
- Player capsule collision.
- Basic rigid objects only when needed.
- Vehicle physics only after the player and terrain prototype work.

A full production physics simulation is a major subsystem. Do not pretend a few custom collision routines are equivalent to a mature physics engine. Reassess whether to implement more physics internally or approve a dedicated dependency when the vehicle milestone is reached.

### 7. Audio
- XAudio2 device and voice management.
- Ambient loops, one-shot effects, and spatial audio foundations.
- Region ambience, footsteps, vehicles, rivers, and waterfalls.
- Audio streaming and resource cleanup.

### 8. Tools and diagnostics
- Logging and error reporting.
- Debug camera and developer controls.
- Frame-time, CPU, GPU, memory, and streaming telemetry.
- Asset validation and content checks.
- Repeatable packaged Windows builds.

## Suggested repository layout

```text
Open/
  CMakeLists.txt
  README.md
  docs/
    world/
    architecture/
  src/
    platform/
    renderer/
    assets/
    scene/
    world/
    physics/
    audio/
    gameplay/
    tools/
  shaders/
  assets/
    source/
    processed/
  tests/
  tools/
  third_party/       # Empty unless a dependency is explicitly approved
  build/             # Generated locally; do not commit
```

The actual code layout may evolve as the first prototype reveals the right boundaries.

## Frame loop

The intended high-level loop is:

1. Process Windows messages and input.
2. Advance fixed-step simulation where needed.
3. Update player, world, and gameplay systems.
4. Determine visible objects and prepare render data.
5. Record and submit DirectX 12 commands.
6. Present the frame and collect timing/diagnostic information.

Keep simulation timing separate from rendering frame rate. Avoid doing expensive asset loading synchronously in the frame loop.

## World scale and streaming

- Represent the game world as geographic regions and streamed terrain chunks.
- Keep the authoritative settlement roster and geographic decisions in Markdown.
- Use spatial indexes to find nearby objects and relevant terrain.
- Load and unload assets based on distance and memory budget.
- Keep world data separate from rendering implementation.
- Do not lock final coordinates or streaming cell sizes before map scale is agreed and tested.

## Optimization-first graphics plan

Start with:
- Conservative terrain and mesh complexity.
- Small texture budgets and sensible texture sizes.
- Frustum and distance culling.
- Instancing for repeated vegetation and props.
- Level-of-detail meshes.
- Baked/static lighting where appropriate.
- Limited real-time shadow casters.
- Simple water shader and limited transparency.
- Streaming and explicit memory budgets.

Later improvements can include more advanced physically based materials, better shadows, volumetric effects, richer water, denser vegetation, and higher-detail assets. Every upgrade must be profiled against the reference PC.

## Engineering risks

- DirectX 12 requires careful synchronization and GPU resource lifetime management.
- A custom renderer, editor/tooling, physics, asset pipeline, and streaming system are significant projects by themselves.
- Creating all art assets and the world is a separate large workload.
- Large open-world streaming and realistic vehicles should not be attempted before a stable small-world prototype exists.

## Decisions still open

- Minimum and recommended PC hardware.
- Reference GPU/CPU/RAM for performance testing.
- 1080p target frame rate and quality baseline.
- Exact DirectX feature level and Windows SDK baseline.
- Single-player scope and save-slot requirements.
- Whether any third-party physics, import, or tooling libraries may be approved later.
- Final world dimensions and region streaming strategy.

## First technical acceptance test

The first prototype is successful only when it can:
- Build from a clean checkout with documented steps.
- Open a native Windows window.
- Initialize DirectX 12 and render a colored 3D object.
- Move a camera using keyboard and mouse.
- Resize and close cleanly.
- Report initialization and rendering errors clearly.
- Run repeatably on the selected reference PC.
