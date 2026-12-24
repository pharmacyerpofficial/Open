# Decisions and Open Questions

Use this document to record future decisions so the world plan stays consistent.

## Confirmed decisions

- The project is a Nepal-inspired open-world game.
- The visual target is grounded, GTA V-like environmental realism, approached incrementally.
- The project is web-first and cross-platform.
- Target platforms are Android browsers and Windows desktop browsers.
- The browser is the game runtime; a Windows-only native application is not required.
- The project will not use a pre-built game engine; the direction is a custom modular web game framework.
- Initial technology direction: TypeScript/JavaScript, HTML/CSS, WebGL 2, and GLSL ES.
- WebGPU is an optional future enhancement, not a requirement for the first playable build.
- Android uses touch controls; desktop uses keyboard and mouse.
- Graphics development starts optimized and improves in measured stages.
- The first technical milestone is a hosted browser application with a minimal WebGL 2 renderer and input on both device classes, followed by a playable vertical slice.
- The first world-planning milestone is the major locations, not the entire map.
- The starting layout contains five major cities and nine major villages.
- The user approved the proposed five-city and nine-village roster.
- The landscape should include mountains, forests, rivers, waterfalls, lakes, plains, valleys, cliffs, passes, and tunnels.
- The world should include winding roads, hairpin bends, bridges, dirt roads, walking trails, remote villages, and secret mountain routes.
- Villages must not disappear when more terrain and road detail is added.
- Water systems must include rivers, tributaries, natural lakes, dams, reservoirs, waterfalls, streams, springs, wetlands, floodplains, ponds, and irrigation canals where geographically appropriate.
- Water features must be geographically plausible and functional in gameplay, not just decorative.
- Rivers must follow downhill drainage and form connected watersheds; dams must create coherent upstream reservoirs and downstream channels.
- Water should affect travel, crossings, vehicles, boats, exploration, and potentially weather/flood gameplay.
- Plan and document the world before beginning full-world implementation.
- Mobile memory, thermal, battery, and GPU limits must be considered from the beginning.
- Early prototypes should be hostable as static web assets where possible; multiplayer/server features are not part of the initial prototype unless separately approved.

## Not decided yet

- Minimum supported Android/browser versions and desktop browsers.
- Representative Android test device(s) and desktop reference hardware.
- Initial resolution and frame-rate targets for each device class.
- Build tooling and exact TypeScript configuration.
- Dependency policy details and any approved development-only packages.
- Asset formats and compression strategy.
- Save-data strategy, browser storage limits, and offline expectations.
- Overall map dimensions and playable world scale.
- Exact relative positions or coordinates of all 14 major settlements.
- Whether the map follows Nepal's real geography closely or rearranges locations for gameplay.
- Exact primary watersheds, tributary routes, lake positions, and dam locations.
- Main highway layout and travel times.
- World boundaries and region streaming strategy.
- Secondary towns, hamlets, farms, landmarks, and points of interest.
- Weather, seasons, water-level changes, and flood simulation.
- Player activities, missions, vehicles, boats, and other gameplay systems.
- Whether a third-party physics or asset-import library is justified later; no such dependency is approved by default.
- Whether a WebGPU renderer backend is worth adding after the WebGL 2 version is proven.

## Next steps

1. Draw a rough relative placement of the five cities and nine villages.
2. Review and adjust the layout with the user.
3. Mark high ground, watersheds, major river corridors, and natural lake basins.
4. Add suitable dams and reservoirs, then connect downstream channels.
5. Confirm target Android and desktop browsers and performance budgets.
6. Build a hosted browser application and minimal WebGL 2 renderer.
7. Prove touch and desktop input plus a small playable vertical slice before expanding the world.

## Change log

- Initial documentation created from the world-planning discussion.
- The 14-location starting roster was approved by the user.
- Added the requirement for regionally appropriate, connected, functional water systems.
- Initially documented a Windows-native custom C++/DirectX 12 direction.
- Updated the official direction to web-first cross-platform delivery for Android and Windows browsers, with a custom WebGL 2 framework and optional future WebGPU path.
