# Implementation log, version 2

What was built, why, and what is not done.

| Part | Decision |
| --- | --- |
| Colors | One source for the app and the components (`tokens/colors.json`). Three colors of the specification were changed, because they fail 4.5:1 for text: the muted gray #71717A on dark, the light gray #929292 on white, and the accent #E94327 on white |
| Clean and Classic | Token sets on `data-g-style`, not two versions of each component |
| Categories | One category for each component. A component that belongs to two is listed once and found by both filters |
| Names | A name from the specification that means an existing component became its name. Nothing was built twice |
| Previews | Cards draw the component itself when they come near the screen. Detail pages use a frame with a real window size, so media queries act as on the device |
| Inspector | Reads rectangles and computed styles of the page in the frame, four times a second at most, and never writes to it. SVG parts show their drawn size, fill and stroke |
| Shared engines | `NodeMap` for maps and `TimeTrack` for bars over time carry 20 of the new components |
| Screens | One sample product. Its menu leads from screen to screen |
| Effects | Plain CSS and Web Animations, so pause, speed and reduced motion work for all of them |

## Limits

- No component is marked Pro. A mark without a rule behind it would be a false promise; the rule is a decision about prices.
- React and Tailwind for all components. Plain HTML and CSS exist for the 14 small pieces and the 11 effects, and are not claimed for the others.
- Favorites, collections without an account, recently viewed, theme and style are kept in the browser.
- Checked in Chromium only. No test with a screen reader or on a real phone was made.
- The maps of the world and of Germany, Austria and Switzerland are simplified drawings.
- Buttons on example screens that would create something in a product do nothing, and the page says so.
