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

3D Characters and Robots are solids from our own ray marcher, rendered from 13 angles. The face is drawn over them and turns by the same angles.

## A new avatar

1. Add a line to the pack in `meta.ts`.
2. Add a function with the same id to the pack in `packs/`. It returns a drawing and says where the face is. The six states come from the rig.
   For a solid, add a scene and a face to `scenes.py`, then:
   `gcc -O3 -ffast-math -march=native scripts/avatars/render.c -lm -o /tmp/avr && python3 scripts/avatars/render.py /tmp/avr public/avatars/solid <id>`
3. `node scripts/avatars/stills.cjs` makes the small pictures for lists.
4. `npx tsx --test tests/avatars.test.ts` checks names, states, ids and files. Raise the numbers there when a pack grows.

## Rules

- Every silhouette is new. Other libraries may show what is possible, never what to draw.
- No female characters in this collection.
- Movement turns, moves and scales only, rests outside the window and with reduced motion.
