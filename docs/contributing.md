# Adding to the library

## An icon

1. Add a glyph to the right file in `packages/core/src/glyphs`. Draw on a 24 unit grid and keep shapes inside 2 to 22. `b` is the main body and must be closed. Other parts are optional: secondary shapes, detail lines, dots and cut-outs. See `packages/core/src/types.ts`.
2. Give it an id, tags, a motion and a sound. A motion is a verb from `packages/core/src/signature.ts` and the part it acts on: `seq:o1-3` lights the second to fourth outer stroke in turn. A sound is a model in `scripts/build-sounds.ts`; run `npm run build:sounds` after adding one.
3. Run `npm test`. It renders the icon in every style, validates the SVG, checks that the motion rests where it started and that the sound exists, and fails if two assets are identical.
4. Run `npm run ingest`, then `npm run build:packages`.

Counts in the interface come from the library itself, so there is no number to update.

## A symbol or a frame

`packages/core/src/glyphs/marks.ts` holds small symbols and `frames.ts` holds blank objects. Adding a symbol gives a new icon in every frame that accepts its group. Then run:

1. `npm run near-duplicates -- --fix` to leave out anything that looks like another icon at 24 px.
2. `npm run batches`, then `npm run audit`.

Status versions come from the hosts listed in `scripts/pick-hosts.ts`. `npm run hosts` keeps only drawings that stay recognizable with a badge.

## A style

Add an id to `STYLES` and an entry to `STYLE_INFO` in `packages/core/src/render.ts`, then handle it in `buildLayers`. Name every layer. The names become group ids in SVG files and layer names in Figma.

## A motion preset

Add it to `packages/core/src/motion.ts`. One set of keyframes drives CSS, Lottie, GIF and the timeline. Animate transform, opacity or draw only.
