# Icon pairs

One drawing per icon, two files: `{name}-fill.svg` and `{name}-line.svg`. Both come from the same skeleton, so the outside edge of the solid is the outside edge of the outline, and a line in the outline is a cut at the same place in the solid.

## What the reference icons do

Studied: the 13 hand-drawn icons in the brief (photos, certificate, ZIP file, XLS file, briefcase with a down badge, wallet with a check, pattern swatch, polo shirt, cloud AI, planet, clock 24, receipt with a plus, users with a plus), solid and outline, measured from the 192 px images. The reference site was not named in a way that could be opened, so nothing was taken from it. These are observations about style. No path was copied or traced.

1. **Corners.** A body has large corners, 4 to 5 units when the body is 20 units wide. Medium parts have 2 to 2.5, small ones about 1. There are no hard corners except where a cut crosses an edge.
2. **Little detail.** One object and at most two inner details. A document has two lines, the second one shorter. Anything that would leave less than a stroke of space is left out.
3. **The solid is one piece.** An inner line becomes a cut of the same width with round ends. It stops before the outside edge, so the piece never falls apart. A closed detail, such as a window or a lens, becomes an opening.
4. **Layers.** Two objects that overlap are separated by an even gap of one stroke. The one behind is simply cut away. Nothing shows through.
5. **Badges.** The badge is inlaid. The gap follows the shape of the badge, one stroke wide on every side: around a plus it hugs the arms, around a disc it is a ring. The body goes on under the left arm of a plus. There is no diagonal cut and no crumb is left beyond the gap.
6. **Weight.** One weight within an icon, between 1.4 and 1.9 units on a 20 unit body, also inside a badge. A badge is 40 to 50% of the width and sits in the bottom right corner.
7. **Balance.** Bodies fill the grid, 18 to 20 units on the long side. A narrow object is full height and a wide one is full width.

## Rules of this set

- Grid 24, artwork inside 2 to 22 (a round shape may pass it by less than 0.1), stroke 1.5, round caps and joins, `currentColor`, no masks, no clip paths, no white shapes.
- Large corners grow with the body, up to 4 (`swell` in `packages/core/src/pair/kit.ts`). Small ones are drawn as 0.75 to 1.25, medium as 2 to 2.5.
- Cuts stop 1.25 before an edge and before an opening.
- 29 badge masters in `packages/core/src/pair/badges.ts`, the same place, size and weight in every icon. Clear space 1.5.
- A detail that would collide with a badge moves aside in every version of that icon (`AWAY`) or is left out in both styles.
- A symbol inside an object is a solid mark, so it reads at 24 px. It is drawn as large as 1.5 of clear space to its frame allows.
- Outlines keep live strokes, so the weight can still be changed.

## Files

| File | What it does |
| --- | --- |
| `packages/core/src/pair/kit.ts` | Builds both styles from one drawing, and measures the result |
| `packages/core/src/pair/badges.ts` | The badge masters |
| `packages/core/src/pair/sprites.ts` | The same badges for the pixel grid |
| `packages/core/src/pair/redraw.ts` | Drawings made anew, corrections, badge versions, object frames |
| `packages/core/src/pair/marks.ts` | Small symbols that were redrawn for use inside an object |
| `library.ts` | The inventory: every icon of the library and how it is put together |
| `run.ts` | `npx tsx run.ts out part parts` writes the SVG files and a report |
| `sheet.ts` | `npx tsx sheet.ts out.html px columns filter from count` makes a contact sheet |
| `twins.ts` | Finds icons that look almost the same |
| `../progress.ts` | Writes `PROGRESS.md`, the matrix of every icon and style, from the check results |

The library in `packages/core` draws Line, Outline and Fill from the same files, so what these scripts show is what ships.
