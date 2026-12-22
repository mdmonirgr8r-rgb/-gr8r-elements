# Adding to the library

## An icon

1. Add a glyph to the right file in `packages/core/src/glyphs`. Draw on a 24 unit grid and keep shapes inside 2 to 22. `b` is the main body and must be closed. Other parts are optional: secondary shapes, detail lines, dots and cut-outs. See `packages/core/src/types.ts`.
2. Give it a name, category, tags, description, motion and sound. Tags feed search.
3. Run `npm test`. It renders the icon in every style, validates the SVG and fails if two assets are identical.
4. Run `npm run ingest`, then `npm run build:packages`.

Counts in the interface come from the library itself, so there is no number to update.

## A style

Add an id to `STYLES` and an entry to `STYLE_INFO` in `packages/core/src/render.ts`, then handle it in `buildLayers`. Name every layer. The names become group ids in SVG files and layer names in Figma.

## A motion preset

Add it to `packages/core/src/motion.ts`. One set of keyframes drives CSS, Lottie, GIF and the timeline. Animate transform, opacity or draw only.
