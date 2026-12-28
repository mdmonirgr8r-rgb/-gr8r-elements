# Avatars

160 original characters in eight packs of twenty. No outside artwork, no portraits from a generator, no service.

## How it is built

| Part | File |
|---|---|
| Names, words, colors, notes: one line each | `lib/avatars/meta.ts` |
| Drawings, fetched pack by pack | `lib/avatars/packs/*.ts` |
| Eyes, mouths, signs, states and all movement | `lib/avatars/rig.ts` |
| One avatar as SVG | `lib/avatars/render.ts` |
| SVG, PNG, WebP, GIF, animated PNG, React file | `lib/avatars/export.ts` |
| 3D scenes and their renderer | `scripts/avatars/scenes.py`, `render.c`, `render.py` |

## Second edition: the sculpts

`scripts/avatars/studio` builds characters in Blender's Cycles and replaces the first drawing of the same id. So far four of every pack, for approval.

| Pack | Direction |
|---|---|
| 3D Characters | Glazed ceramic, fur, jelly, lava |
| Isometric | Small worlds on a tile, one fixed camera |
| AI Bots & Agents | They float: glass, light, pearl |
| Robots & Droids | Copper, brass, enamel, a face behind glass |
| Abstract | Ribbon, beads, chrome knot, cut stone |
| Geometric | Turned wood and lacquer, made of plain solids |
| Pixel & Retro | The first pixel drawings as cubes |
| Minimal & Illustrated | One man, one color: soft face, glossy hair |

Light always comes from above left. Every face is set by hand in `cast.py`: eyes, lids, brows, mouth. `lib/avatars/temper.ts` says how each one carries itself.

```
pip install bpy pillow
python scripts/avatars/studio/go.py /tmp/out <id> -test   # two quick views
python scripts/avatars/studio/go.py /tmp/out <id>         # all 13 angles
python scripts/avatars/studio/collect.py /tmp/out && node scripts/avatars/stills.cjs
```

### Review before a character goes in

1. Would somebody who knows the references think of one of their characters? Then it goes. A blue furry one with horns and one with a fringe went that way.
2. Is the outline its own, also as a shadow at 64 px?
3. Does the material say what it is made of?
4. Is the face different from its neighbors?
5. Does it move like itself?

The remaining solids of the first edition come from our own ray marcher, also from 13 angles. The face is drawn over them and turns by the same angles.

## A new avatar

1. Add a line to the pack in `meta.ts`.
2. Add a function with the same id to the pack in `packs/`. It returns a drawing and says where the face is. The seven states come from the rig.
   For a solid, add a scene and a face to `scenes.py`, then:
   `gcc -O3 -ffast-math -march=native scripts/avatars/render.c -lm -o /tmp/avr && python3 scripts/avatars/render.py /tmp/avr public/avatars/solid <id>`
3. `node scripts/avatars/stills.cjs` makes the small pictures for lists.
4. `npx tsx --test tests/avatars.test.ts` checks names, states, ids and files. Raise the numbers there when a pack grows.

## Rules

- Every silhouette is new. Other libraries may show what is possible, never what to draw.
- No female characters in this collection.
- Movement turns, moves and scales only, rests outside the window and with reduced motion.
