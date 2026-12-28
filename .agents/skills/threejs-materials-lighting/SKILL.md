---
name: threejs-materials-lighting
description: Choose and debug Three.js materials, procedural maps, lights, shadows, colour management and Android-safe rendering.
---

# Three.js materials and lighting — Ludo Battle

## Scope
Use when the board, tokens, ground, stones, wood, cloth or metal look black, flat, plastic, washed out or visually inconsistent.

## Project-specific constraints
- Match the installed Three.js version from `package.json`; do not paste newer release APIs blindly.
- Preserve the Android material fallback until a real device test proves an alternative safe.
- Keep authored base colours intact when adding neutral detail maps.
- Colour/albedo textures use `THREE.SRGBColorSpace`; normal, roughness, AO and other data maps remain linear.
- Keep normal strength subtle on small/mobile surfaces to avoid shimmer.
- Avoid assigning one texture to unrelated material families unless intentional.
- Metal needs an environment/reflection source for convincing PBR appearance; increasing metalness alone can make it dark.
- Keep transparent surfaces and depth-write settings intentional.

## Investigation
1. Identify the exact mesh and material instance, including shared/cached materials.
2. Record material class, base colour, roughness, metalness, maps, side, opacity and vertex-colour flags.
3. Inspect the active render path separately for desktop and mobile.
4. Verify lights, environment, tone mapping, output colour space and post-processing output conversion.
5. Check texture dimensions, wrapping, repeat, anisotropy and memory cost.
6. Change one material family at a time and compare the same view.

## Verification
Build, inspect material assignments, then compare actual screenshots on desktop and the target Android phone. Check grazing angles and movement for normal-map shimmer. Do not claim PBR appearance on Android if its fallback strips those maps.

## Upstream
https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/web-engines/threejs-materials-lighting/SKILL.md
