# Style rules

Every visible shape must carry meaning, show material, or show a state. If it does none of these, it does not ship.

All 13 styles are drawn by `packages/core/src/render.ts` from the same parts, so an icon keeps one silhouette, one proportion and one position in every style. Only the treatment changes. `npm run check:shapes` renders all 135,863 of them, checks that each file is valid and not empty, and fails when artwork sits away from the drawing or part of the drawing is missing. The result is in `ICON_STYLE_VALIDATION.json`.

## One rule per style

The same numbers are used for every icon. "Free stroke" is a line that belongs to no closed body, such as a handle or an arrow.

| Style | Id | Stroke | Fill and opacity | Colour | Corners and ends |
| --- | --- | --- | --- | --- | --- |
| Glass | `glass` | Details 1.5. Free strokes 3.15 | Tinted gradient body, one reflection, bright edge, shadow at 0.2 to 0.25 | The hue of the icon, light to full. Marks white or deep | As drawn, round ends |
| Layered | `layered` | Details 1.5. Free strokes 2.85 | Shadow 0.26 to 0.3, plate, body, highlight 0.5 to 0.6 | The hue of the icon, a darker plate, a second hue for the second part | As drawn, round ends |
| Color | `color` | Details 1.6. Free strokes 3 | Flat fill, one shade plane at 0.16 | One colour per part. Free strokes use one hue in two strengths | As drawn, round ends |
| Soft | `soft` | Details 1.7. Free strokes 3.7 | Matte fill with an inner glow, shadow 0.26 | The hue of the icon at half strength, details deep | As drawn, round ends |
| 3D-inspired | `3d` | Details 1.6. Free strokes 2.9 | Lit face, solid side, edge light 0.6. Light from the top left | The hue of the icon and one darker side | As drawn, round ends |
| Pixel | `pixel` | Outline 1 cell. Free strokes 2 cells, 1 cell where 2 would close a space | Body 0.22, second part 0.5, marks solid | One colour | Square cells on a 24 grid |
| Halftone | `halftone` | Contour 1, details 1.5. Free strokes 2 | Dots, light at the top left, cut to the silhouette | One colour | As drawn, round ends |
| Duotone | `duotone` | 1.5 | Body tint 0.24 under a full line | One colour | As drawn, round ends |
| Line | `line` | 1.5 | No fill. Small marks solid | One colour | Round caps and joins |
| Outline | `outline` | 2 | No fill. Small marks solid | One colour | Round caps and joins |
| Outline Duo | `outline-duo` | 1.5 | No fill. The second tone is 0.42 | One colour in two tones, or two colours | Round caps and joins |
| Fill | `fill` | Cuts 1.5 | Solid silhouette, details cut out | One colour | As drawn, cuts with round ends |
| Fill Duo | `fill-duo` | Cuts and gaps 1.1 | Body 0.35, upper part and details solid | One colour in two tones, or two colours | As drawn, cuts with round ends |

One colour styles are drawn in `currentColor`, so they take the colour of the text around them on light and on dark.

## Rules that hold in every style

- Matching parts that stand apart, such as two headphone cups, share one treatment.
- A status is one of 29 masters: same place, same size, same weight, an even gap of 1.5 to the object. In Pixel each status has its own cell master laid over the drawn one.
- Separate parts are fine when they mean something: Wi-Fi arcs, chart bars, connected nodes, a status mark.
- An object made of strokes only, such as a bicycle, is drawn as heavy as its open spaces allow. The more crowded it is, the closer its strokes stay to 1.5.
- Two pieces of one part that touch, such as books in a stack, stay apart in every style: by a gap, a shade or a line.
- Pale hues, such as amber, get more colour in Glass and Soft, so they are seen on white.
- The deep tone of a hue keeps a contrast of 3 to 1 on `#141414`, so nothing disappears on dark.
- In Outline Duo the second tone goes to the details. An object without details that carries a status takes the second tone as a whole.

Glass layers in the SVG, for example `AlertTriangle-…`: `Controlled-Shadow`, `Body`, `Glass-Surface`, `Internal-Reflection`, `Edge-Highlight`, `Details`.
