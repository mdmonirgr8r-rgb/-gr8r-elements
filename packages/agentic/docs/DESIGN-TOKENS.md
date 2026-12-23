# Design tokens

The files in `tokens/` are the only place where a color, size or time is written. `npm run generate` makes everything else from them, and `npm run check` fails when a generated file was changed by hand.

| Output | For |
| --- | --- |
| `styles/gr8r.css` | CSS variables and the Tailwind theme |
| `lib/gr8r/tokens.ts` | Values in TypeScript |
| `export/tokens.json` | All tokens as JSON |
| `export/figma.light.tokens.json` and `figma.dark.tokens.json` | Colors for two modes in Figma |
| `export/figma.base.tokens.json` | Spacing, type, radii and motion for Figma |

## Names

| Kind | Class | Example |
| --- | --- | --- |
| Color | `bg-g-*`, `text-g-*`, `border-g-*` | `bg-g-surface`, `text-g-muted` |
| Type | `text-g-*` | `text-g-h3`, `text-g-body-sm`, `text-g-data` |
| Radius | `rounded-g-*` | `rounded-g-lg` |
| Shadow | `shadow-g-*` | `shadow-g-2` |
| Motion | `duration-(--g-duration-*)`, `ease-g-*`, `animate-g-*` | `animate-g-pulse` |

## What the colors mean

- `bg`, `surface`, `raised`, `sunken`, `hover` are the layers of the page
- `ink`, `muted`, `faint` are text, from strong to quiet
- `accent` marks a choice, the focus or the running step, and nothing else
- `idle`, `thinking`, `running`, `waiting`, `success`, `error` are states, each with a soft background
- `data-1` to `data-6` are for charts, always in this order

Every pair of text and background has a contrast of at least 4.5 to 1 in both themes. The six data colors were checked for the common kinds of color blindness.

## Make it yours

Change a value in your CSS after the theme:

```css
:root { --g-accent: #1f6f5c; --g-accent-soft: #e8f3ef; }
.dark { --g-accent: #5cc2a5; --g-accent-soft: #14302a; }
```

Check the contrast of white text on your accent.

## Figma

In Figma, open the variables of a file and import the light and dark files as two modes of one collection. The files follow the format of the Design Tokens Community Group. This is an import and not a live connection: after a change, import again. The import was not tested by us in Figma itself.
