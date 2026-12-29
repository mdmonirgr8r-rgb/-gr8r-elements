# Animated gradients

102 backgrounds in 17 collections, six in each. They took the place of the Illustrations page. The old scenes stay in `lib/content/illustrations.ts`, because Email Studio and the social graphics still use them.

| File | What it holds |
|---|---|
| `lib/gradients/shader.ts` | One scene in GLSL for each collection |
| `lib/gradients/data.ts` | Names, colors and numbers of all 102 |
| `lib/gradients/draw.ts` | The painter: WebGL, one surface for any number of gradients |
| `lib/gradients/code.ts` | The React and HTML files |
| `lib/gradients/export.ts` | PNG, WebP, video and GIF |
| `components/gradients` | Cards and the large view |

- Time only enters as whole turns. The last frame leads into the first one.
- Colors mix in OKLab, from the ground to the light.
- All cards share one drawing surface. A slow device moves fewer of them at once.
- Reduced motion shows the still pictures. A device without WebGL does too.
- Video is H.264 in MP4 where the browser can write it, or else WebM.

After a change to a scene or a color: `node scripts/gradients/posters.cjs`.

All scenes are our own code. Other libraries were looked at for quality only: no picture, name or shader of theirs is in here.
