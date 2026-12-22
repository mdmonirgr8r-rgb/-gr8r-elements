# Accessibility review

WCAG 2.2 AA, 22 December 2026. Pages: icons, icon details, motion studio, collections, and the pages covered by `tests/e2e/a11y.e2e.ts` on desktop and phone.

**1 issue found, major, open.** It needs a brand decision.

| Issue | Criterion | Severity | Fix |
| --- | --- | --- | --- |
| White text on `#FE370B` buttons is 3.64 to 1, below 4.5 to 1 | 1.4.3 Contrast | Major | Use `#D92D0A` (4.85 to 1) behind white text and keep `#FE370B` for everything else, or make the button text 19 px bold |

| Pair | Ratio | Needs | Result |
| --- | --- | --- | --- |
| Body text on white | 17.58 | 4.5 | Pass |
| Muted text on white | 5.02 | 4.5 | Pass |
| Muted text on light gray | 4.61 | 4.5 | Pass |
| Text on the soft red highlight | 15.85 | 4.5 | Pass |
| Focus ring on white | 3.64 | 3 | Pass |
| White on brand red | 3.64 | 4.5 | **Fail** |
| White on hover red | 4.85 | 4.5 | Pass |

- Keyboard: the skip link comes first, focus is visible, popovers give focus back, dialogs close with Escape, and arrow keys move through the grid.
- Zoom: no sideways scrolling at 200%.
- Motion: the system setting for reduced motion is respected. Nothing makes a sound until the visitor turns sound on.
- Not done: no one has tried the site with a real screen reader such as VoiceOver or NVDA.

The automated test allows the brand red pair on purpose, so it stays green while this is open.
