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

| Troop | Strength | Weakness |
| --- | --- | --- |
| Sky Captain | Roll 2 travels 4 steps | Rolls 4–5 move one less |
| Royal Rider | Rolls 4–5 move one extra | Rolls 2–3 move one less |
| Iron Guardian | Enemy rolls 1–2 cannot land on an unprotected tank | Rolls 4–6 move one less |
| Rune Wizard | Rolls 1–2 move one extra | Rolls 5–6 move one less |
| Forest Archer | Rolls 3–4 move one extra | Rolls 2 and 6 move one less |
| Ember Drake | Roll 3 travels 5 steps and can pass over stacks, but not land on them | Rolls 5–6 move one less |

Powers modify the **shared track only**, not base entry or home-lane rolls. A natural six still deploys or earns the normal extra turn; a power-modified move must reach home exactly. Safe squares are protected as in Classic. The tactical move cards show the actual permitted distance after each roll and are also accessible controls. The CPU uses the same legal-move evaluator as players.

Rank records are local (25 honour per win, 5 per completed non-winning match for Player One); they are not online rankings. Squad and match statistics are saved in browser storage when available. Both modes remain local pass-and-play or versus CPU; no account, server, paid service, or new production dependency is required.

## Graphics quality

The lobby and the in-match control provide three quality presets:
- **Performance (Fast):** default on mobile, retains the unlit Android-safe board and low pixel ratio.
- **Balanced:** textured terrain, procedural HDR environment lighting on PBR materials, pooled fireflies/move particles and contact shadows. No extra scene reflection or screen-space AO pass.
- **Cinematic:** full PBR board and tactical troop materials with albedo, tangent-space normals, roughness and cavity AO; an original floating-point HDR sky with PMREM lighting; a 256×256 real planar reflecting pool; reduced-resolution 16-sample screen-space AO and a color grading pass. Requires floating-point render target support; otherwise falls back to Balanced. Disable Cinematic if the phone runs hot or the frame rate drops.

All maps are generated locally from typed pixel arrays and are shared across materials. No network asset, paid plugin or additional runtime dependency is required. Effects are decorative and do not change dice, move rules or outcomes. Reduced-motion preferences disable the extra particle effects.

## Storybook island art pass

The playable coordinates have not changed. The 3D board is now a hand-painted, rounded island with a layered stone cliff, turquoise water, distant islets, four faction-themed towers and banners, instanced flowers/trees and gilded, tiled base courtyards. All decorations sit outside the movement grid. The troop sculpts have distinct faces, trim, armour and accessories; small details use lower-segment geometry so each tactical model remains below 4,500 triangles on mobile. The collection uses a larger lit rotating preview.

Cinematic mode also adds FXAA and directional shadows, including on the mobile opt-in path; Performance retains the lower-cost textured, baked-color scene. The landscape camera shifts the battlefield clear of the right-side HUD, and portrait changes reframe the board. A physical phone/tablet performance check is still required before calling this release final.

## Original game-ready Blender assets

Seven local GLB files in `public/models/` replace the earlier procedural troop/keep placeholders when available: Sky Captain, Royal Rider, Iron Guardian, Rune Wizard, Forest Archer, Ember Drake and a timber-and-stone faction keep. Each was built in Blender from original geometry, merged by articulated pivot, with beveled armor and stone, sculpted faces, separate roughness/metallic materials and baked vertex shading. Troops retain the existing independent animation pivots (legs, wings, tail, wheels, staff, bow and turret), team colors, board positions, and gameplay rules. Each sculpted troop has 4.1k–7.4k triangles; assets total under 2 MB. The game loads and caches each file once, shares geometry across copies, uses baked unlit shading in Performance and textured PBR shading in Cinematic. Missing/invalid assets retain the previous procedural models.

For reproducibility, Blender is only an authoring tool; it is not needed on the Android device:
```sh
blender -b -t 2 -P tools/art/build_miniatures.py -- public/models
blender -b -t 4 -P tools/art/render_model_preview.py -- /tmp/kingdom-miniatures.png
```
The second command makes an offline studio render of the actual exported models (not a screenshot of game performance). No paid assets, dependencies, or external model service.
