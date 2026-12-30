# Ludo Battle

A lightweight local-multiplayer Ludo game built with plain HTML, CSS, and JavaScript. Vite is used only as the development server and production build tool; the game itself has no runtime framework dependency.

## Requirements
- Node.js and npm
- Git (for cloning and pulling updates)

## Run on Android with Termux

```sh
pkg update
pkg install nodejs git
git clone https://github.com/pharmacyerpofficial/Open.git
cd Open
npm install
npm run dev -- --host 0.0.0.0
```

Open the local address printed by Vite in Chrome. Usually it is `http://localhost:5173`. Keep Termux open while playing.

For later updates:

```sh
cd ~/Open
git pull origin main
npm install
npm run dev -- --host 0.0.0.0
```

## Production build

```sh
npm run build
npm run preview
```

The game supports 2, 3, or 4 local players on one device.

## Tactical Kingdoms

Select **Tactical** to use a four-class squad or **Classic** for the original Ludo rules. Open **Troops** to preview and choose any four of six unique troop types; each kingdom uses the same deck for a balanced local or CPU match. Select a squad slot, then a class card (choosing an existing class swaps its slot). The six classes have lightweight original procedural Three.js models and distinct movement animations.

| Class | Favorable combat (+2) vs | Unfavorable combat (-2) vs |
| --- | --- | --- |
| Sky Captain | Iron Guardian, Rune Wizard | Forest Archer, Ember Drake |
| Royal Rider | Forest Archer, Rune Wizard | Iron Guardian, Ember Drake |
| Iron Guardian | Royal Rider, Forest Archer | Sky Captain, Rune Wizard |
| Rune Wizard | Ember Drake, Iron Guardian | Sky Captain, Royal Rider |
| Forest Archer | Sky Captain, Ember Drake | Royal Rider, Iron Guardian |
| Ember Drake | Sky Captain, Royal Rider | Rune Wizard, Forest Archer |

Every class moves exactly the natural die roll on the shared track and home lane. Entering the track still requires a six, and an exact roll is required to finish. Class advantages never modify movement or allow stack bypasses. In Tactical mode, landing on an unprotected opponent triggers a clash: favorable matchups need a raw roll of 1+, neutral matchups need 3+, unfavorable matchups need 5+. The loser returns to base; the attacker only earns a capture extra turn when it wins. Safe squares are protected, stacks block the path, and Classic mode captures normally. Move cards reveal the predicted combat result; AI uses the same evaluator. Each class has two favorable and two unfavorable matchups.

Rank records are local (25 honour per win, 5 per completed non-winning match for Player One); they are not online rankings. Squad and match statistics are saved in browser storage when available. Both modes remain local pass-and-play or versus CPU; no account, server, paid service, or new production dependency is required.

## Graphics quality

The lobby and the in-match control provide three quality presets:
- **Performance (Fast):** default on mobile, retains the unlit Android-safe board and low pixel ratio.
- **Balanced:** textured terrain, procedural HDR environment lighting on PBR materials, pooled fireflies/move particles and contact shadows. No extra scene reflection or screen-space AO pass.
- **Cinematic:** full PBR board and tactical troop materials with albedo, tangent-space normals, roughness and cavity AO; an original floating-point HDR sky with PMREM lighting; a 256×256 real planar reflecting pool; reduced-resolution 16-sample screen-space AO and a color grading pass. Requires floating-point render target support; otherwise falls back to Balanced. Disable Cinematic if the phone runs hot or the frame rate drops.

All maps are generated locally from typed pixel arrays and are shared across materials. No network asset, paid plugin or additional runtime dependency is required. Effects are decorative and do not change dice, move rules or outcomes. Reduced-motion preferences disable the extra particle effects.

## Storybook island art pass

The playable coordinates have not changed. The 3D board is now a hand-painted, rounded island with a layered stone cliff, turquoise water, distant islets, four faction-themed towers and banners, instanced flowers/trees and gilded, tiled base courtyards. All decorations sit outside the movement grid. The troop sculpts have distinct faces, trim, armour and accessories; small details use lower-segment geometry so each procedural fallback tactical model remains below 4,500 triangles on mobile. The collection uses a larger lit rotating preview.

Cinematic mode also adds FXAA and directional shadows, including on the mobile opt-in path; Performance retains the lower-cost textured, baked-color scene. The landscape camera shifts the battlefield clear of the right-side HUD, and portrait changes reframe the board. A physical phone/tablet performance check is still required before calling this release final.

## Original game-ready Blender assets

Seven local GLB files in `public/models/` replace the earlier procedural troop/keep placeholders when available: Sky Captain, Royal Rider, Iron Guardian, Rune Wizard, Forest Archer, Ember Drake and a timber-and-stone faction keep. Each was built in Blender from original geometry, merged by articulated pivot, with beveled armor and stone, sculpted faces, separate roughness/metallic materials and baked vertex shading. Troops retain the existing independent animation pivots (legs, wings, tail, wheels, staff, bow and turret), team colors, board positions, and gameplay rules. Each sculpted troop has 4.1k–8.1k triangles; assets total approximately 2 MB. The game loads and caches each file once, shares geometry across copies, uses baked unlit shading in Performance and textured PBR shading in Cinematic. Missing/invalid assets retain the previous procedural models.

For reproducibility, Blender is only an authoring tool; it is not needed on the Android device:
```sh
blender -b -t 2 -P tools/art/build_miniatures.py -- public/models
blender -b -t 4 -P tools/art/render_model_preview.py -- /tmp/kingdom-miniatures.png
```
The second command makes an offline studio render of the actual exported models (not a screenshot of game performance). No paid assets, dependencies, or external model service.

## Matte human-led combat update

Every unit is human-led, including a visible pilot in the balloon basket, a commander in the tank hatch, a mounted dragon rider, cavalry rider, human wizard and human archer. Painted armor, worn leather, stone and cloth use matte roughness, zero metallic reflection and restrained specular response; only the decorative water retains its optional planar reflection. Animated combat poses include a dip/swing, cavalry lunge, armored recoil, magic staff swing, bow recoil and dragon wing flare. Combat outcomes are resolved in rules, not by the animation; the HUD announces the measured roll and the required value.

## Shared cinematic and showcase polish

The shared visual style now classifies bare metal (roughness 0.30, metalness 0.70), painted armor (0.68/0.26), cloth and leather (0.89/0), and organic surfaces (0.66/0). Only equipment has a restrained metallic sheen; skin and clothing remain matte. A single cached, baked height gradient darkens the underside of every sculpted troop. Larger procedural backup boxes use one-segment rounded bevels, and all six classes have signature accent colors on unit emblems/crystals and base rings.

ACES tone mapping uses exposure 1.1. Cinematic adds a bounded, reduced-resolution UnrealBloomPass (strength 0.34, radius 0.32, threshold 1.35) before grading, plus soft shadows and FXAA. Balanced uses PBR when HDR is supported but skips bloom and SSAO; Performance keeps low-cost textured baked shading. Contact shadows use a shared instanced draw in all three presets. The showcase has its own small, antialiased dark studio, warm key/cool fill/rim lights, reusable metallic rune-ring turntable, class-colored dust and subtle breathing animation. It renders only while the troop collection is visible. No new packages, paid services or gameplay-rule changes.

## Adaptive Cinematic performance (Android)

Cinematic was expensive because a small GLB download does not mean a small GPU workload. It drew the arena again for reflections, normals/AO, and shadows, and then executed multiple bloom/grade/AA passes. Mobile now starts with a capped 1.10 pixel ratio rather than 1.35, and adjusts among four bounded internal-resolution tiers when frame times remain slow. The board's CSS/UI size and all authored geometry stay intact. The renderer uses 8-sample lower-resolution AO and a 128×128 reflection target on mobile; static-view AO/reflections and shadow maps reuse recent results at bounded refresh cadences, refreshing immediately after camera motion or invalidation. It skips shadow rendering during the AO normal pass. Bloom resolution is reduced separately. Desktop retains its original higher spatial quality.

Repeated sculpted troop primitives use GPU instancing across factions, including per-instance color. Animated rig transforms update each instance matrix; original meshes remain on a picking-only layer for precise touch selection. No geometry is discarded and the same combat/movement logic applies. The HUD can still switch modes at any time. The animation clock allows up to 100 ms of real elapsed time per rendered frame so a slow frame does not unnecessarily slow the entire move.

In a short, controlled 860×540 touch viewport with DPR 1.5 and software-rendered Chromium, the same four-player scene measured 10.49 FPS before these changes, 19.92 FPS after the adaptive pass update, and 22.43 FPS after instancing. The final scene batched 564 repeated meshes into 135 draws (429 fewer submissions per scene render); all requested Cinematic effects stayed enabled. These are emulator measurements, not a guarantee of FPS on a physical Android device. Performance modes and the 30 FPS mobile frame cap remain available.

## Baked HD — mobile-first visual mode

Baked HD is the new default for fresh mobile sessions (existing saved preferences remain selectable). It retains the original detailed animated GLBs and GPU-instanced troops, but renders the world only once per frame. The lighting atlas is calculated during lobby idle from the actual static prop triangles: directional silhouettes, soft ambient footprints and board foundation contact shading. The CPU rasterizes and blurs this 384×384 RGB atlas once per scenery layout; the board's inexpensive textured unlit shader samples it each frame instead of generating live shadow maps, reflections or SSAO. The lightmap is reused when changing quality modes. The vertex normal shading and shared GLB vertex-color gradients provide directional modeling without costly per-pixel PBR evaluation. The water uses precomputed ripple artwork, and class charms have inexpensive additive point halos in one draw rather than a full-screen bloom pass. Dynamic troop contact shadows remain. Real-time Cinematic remains available as an optional mode.

In the same short 860×540/DPR 1.5 four-player software-rendered Chromium benchmark, Baked HD reached the 30 FPS mobile frame cap (about 30 FPS, compared with original Cinematic's 10.49 FPS and adaptive Cinematic's 22.43 FPS). This is a comparative software-browser measurement, not a guarantee of physical Android performance. Baked HD sacrifices real-time reflection, SSAO and fullscreen bloom, not the character geometry or combat rules.
