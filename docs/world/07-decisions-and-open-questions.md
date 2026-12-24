# Decisions and Open Questions

Use this document to record future decisions so the world plan stays consistent.

## Confirmed decisions

- The project is a Nepal-inspired open-world game.
- The visual target is grounded, GTA V-like environmental realism, approached incrementally.
- Windows PC is the first target platform.
- The project will not use a pre-built game engine; the direction is a custom C++ game framework.
- Initial technology direction: Win32, DirectX 12, HLSL, XAudio2, CMake, and MSVC.
- Graphics development starts optimized and improves in measured stages.
- The first technical milestone is a small native Windows application and minimal 3D renderer, followed by a playable vertical slice.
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

## Not decided yet

- Minimum and recommended PC hardware and reference test machine.
- Initial resolution and frame-rate target.
- Exact Windows SDK and DirectX feature baseline.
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

## Next steps

1. Draw a rough relative placement of the five cities and nine villages.
2. Review and adjust the layout with the user.
3. Mark high ground, watersheds, major river corridors, and natural lake basins.
4. Add suitable dams and reservoirs, then connect downstream channels.
5. Select a reference PC and measurable performance targets.
6. Build a native Windows application and minimal DirectX 12 renderer.
7. Prove a small playable vertical slice before expanding the world.

## Change log

- Initial documentation created from the world-planning discussion.
- The 14-location starting roster was approved by the user.
- Added the requirement for regionally appropriate, connected, functional water systems.
- Confirmed Windows PC as the target and a custom C++ framework with no pre-built game engine.
