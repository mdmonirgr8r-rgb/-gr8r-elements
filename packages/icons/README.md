# @gr8rstudio/icons

10,451 icons in 13 styles as React components. Typed, tree-shakeable, server-safe, with optional motion.

```tsx
import { Folder } from '@gr8rstudio/icons';

<Folder size={24} />
```

| Prop | Type | Default |
| --- | --- | --- |
| `size` | number or string | 24 |
| `variant` | `line` `outline` `outline-duo` `fill` `fill-duo` `duotone` `glass` `layered` `color` `soft` `3d` `pixel` `halftone` | `line` |
| `color`, `color2` | hex or `currentColor` | text color, or a category palette in rich styles |
| `strokeWidth` | number | set by the style |
| `title` | string | none, icon is hidden from screen readers |
| `animate` | `true` or a motion id | off |
| `trigger` | `hover` `click` `load` `loop` | `hover` |

Other props go to the `<svg>`.

**Next.js.** Icons render in server components. No `"use client"` needed.

**Chosen at runtime.** Each icon loads as its own chunk.

```tsx
import { DynamicIcon } from '@gr8rstudio/icons/dynamic';

<DynamicIcon name="folder" size={20} fallback={null} />
```

**One file at a time.** `import Folder from '@gr8rstudio/icons/icons/folder'`.

**Names.** Ids become PascalCase. Icons that would hide a JavaScript global get a suffix, such as `MapIcon`.

**Size.** One icon plus the shared renderer is about 199 KB minified, 68 KB compressed. Most of that is the geometry engine that cuts clean gaps and joins. The renderer is counted once, however many icons you use.

**Motion** stops for people who prefer reduced motion.
