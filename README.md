# Nepal-Inspired Open World Game

A Windows PC, third-person 3D open-world game inspired by Nepal's geography and settlements.

## Project direction

- **Platform:** Windows PC.
- **Engine:** No pre-built game engine. We are building our own C++ game framework.
- **Graphics:** Start optimized, then improve visual quality incrementally.
- **Initial technology direction:** Win32, DirectX 12, HLSL, XAudio2, CMake, and MSVC.
- **World:** Five approved major cities and nine approved villages, with mountains, forests, rivers, lakes, dams, reservoirs, roads, trails, and smaller settlements.

DirectX 12 is a graphics API, not a game engine. This project must implement its own renderer and supporting systems. A custom engine/framework is a substantial undertaking, so the first goal is a small, stable 3D prototype rather than a complete open world.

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
- [Custom Windows architecture — no game engine](docs/architecture/01-custom-windows-architecture.md)
- [Development roadmap](docs/architecture/02-development-roadmap.md)

## Current status

- [x] Windows PC selected as the first platform.
- [x] No pre-built game engine selected; custom framework direction confirmed.
- [x] Optimization-first graphics strategy selected.
- [x] Five major cities and nine villages approved as the starting roster.
- [ ] Finalize relative location layout, map scale, and major watersheds.
- [ ] Select reference PC and performance targets.
- [ ] Build native Windows application and minimal DirectX 12 renderer.
- [ ] Prove a small playable vertical slice before expanding the world.

## Repository rule

Document decisions before implementation. Keep world planning, technical architecture, and implementation status accurate and separate.
