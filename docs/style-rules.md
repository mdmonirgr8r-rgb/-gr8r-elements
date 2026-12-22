# Style rules

Every visible shape must carry meaning, show material, or show a state. If it does none of these, it does not ship.

All 13 styles are drawn by `packages/core/src/render.ts` from the same parts, so an icon keeps one silhouette in every style. `npm run check:shapes` renders all 135,863 of them and fails when artwork sits away from the drawing or part of the drawing is missing.

| Style | How it is built |
| --- | --- |
| Glass | Tinted body, one reflection, a bright edge, a deeper lower edge and a tight shadow, all cut to the silhouette. A second part becomes a frosted pane |
| 3D-inspired | One light from the top left. Depth follows size: thick for bodies, thin for strokes |
| Layered | Shadow, plate, body, highlight and details, each a part of the same object |
| Color | One colour per part. Strokes use one hue in two strengths |
| Duotone, Outline Duo, Fill Duo | The two tones follow the build: shaft and head, every other bar in a list, one arm and the other |
| Line, Outline | One stroke weight, no extras |
| Fill | Solid silhouette, details cut out |
| Pixel | 24 cell grid. Bodies have a one pixel outline, free strokes are two pixels. Square corners stay, stair steps are not doubled |
| Halftone | Dots are cut to the silhouette. In strokes they are punched out of the line |
| Soft | Matte body with a short, tight shadow |

- Matching parts that stand apart, such as two headphone cups, share one treatment.
- A status icon is the base icon as it looks alone, trimmed for the status. The cut runs to the corner so no crumbs are left.
- Separate parts are fine when they mean something: Wi-Fi arcs, chart bars, connected nodes, a status mark.

Glass layers in the SVG, for example `AlertTriangle-…`: `Controlled-Shadow`, `Body`, `Glass-Surface`, `Internal-Reflection`, `Edge-Highlight`, `Details`.
