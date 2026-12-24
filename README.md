# Nepal-Inspired Open World Game

A web-first, cross-platform third-person 3D open-world game inspired by Nepal's geography and settlements.

## Project direction

- **Platforms:** Android and Windows PC through modern web browsers.
- **Development approach:** Build and preview through a browser-first workflow; GitHub is the source of truth.
- **Engine:** No pre-built game engine. Build a custom, modular web game framework.
- **Core technology:** TypeScript/JavaScript, HTML/CSS, and WebGL 2.
- **Future graphics path:** WebGPU may be evaluated as an optional enhancement when browser/device support and project needs justify it.
- **Controls:** Touch controls on Android; keyboard and mouse on desktop.
- **Graphics:** Start optimized, then improve visual quality incrementally.
- **World:** Five approved major cities and nine approved villages, with mountains, forests, rivers, lakes, dams, reservoirs, roads, trails, and smaller settlements.

The game is browser-first rather than Windows-native. It should not require DirectX 12, Win32, or a Windows-only executable. WebGL 2 is the initial rendering baseline; WebGPU is not a launch requirement.

A custom renderer and game framework are still substantial engineering work. The first goal is a small, reliable browser-playable 3D prototype—not a complete open world. The project must be designed around mobile memory, thermal, battery, and GPU limits as well as desktop performance.

## Documentation

### World design
- [World vision](docs/world/01-world-vision.md)
- [Major locations](docs/world/02-major-locations.md)
- [Cities](docs/world/03-cities.md)
- [Villages](docs/world/04-villages.md)
- [Terrain and regions](docs/world/05-terrain-and-regions.md)
- [Roads and travel](docs/world/06-roads-and-travel.md)
- [Decisions and open questions](docs/world/07-decisions-and-open-questions.md)
- [Water systems and hydrology](docs/world/08-water-systems.md)

### Technical design
- [Custom web game framework architecture](docs/architecture/01-custom-windows-architecture.md)
- [Web-first development roadmap](docs/architecture/02-development-roadmap.md)

## Current status

- [x] Web-first, cross-platform direction selected.
- [x] Android browser and Windows desktop browser are target platforms.
- [x] No pre-built game engine; custom framework direction retained.
- [x] WebGL 2 selected as the initial rendering baseline; WebGPU remains optional.
- [x] Optimization-first graphics strategy selected.
- [x] Five major cities and nine villages approved as the starting roster.
- [ ] Confirm browser/device compatibility targets and performance budgets.
- [ ] Finalize relative location layout, map scale, and major watersheds.
- [ ] Build a minimal browser-based 3D renderer and touch/desktop input.
- [ ] Prove a small playable vertical slice before expanding the world.

## Repository rule

Document decisions before implementation. Keep world planning, technical architecture, and implementation status accurate and separate. Do not describe planned features as implemented until code exists and has been tested.
