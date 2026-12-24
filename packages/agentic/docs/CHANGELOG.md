# Changelog

All notable changes. The rules are in [Versions and support](VERSIONING.md).

## 3.0.0

- Fourteen new components, each drawn from something agents really do: Context Ribbon, Prompt Map, Cost Waterline, Thought Tree, Run Score, Growth Rings, Source Arc, Score Comets, Layer Stack, Surface Stage, Status Horizon, Work Progress, Quiet Hours and Spend Receipt. There are 310.
- Previews stand on a solid color or on a soft gradient. A switch in the gallery, on component pages and on blocks chooses for all of them, and the choice is kept. The background is no part of a component and is not in its source.
- Larger components are built as plates in a tray, with the classes `g-panel` and `g-plate`.
- Lines between parts start at a dot and end in a ring (`tether.tsx`), with grains that run along when something moves.
- The 70 screens belong to one sample product, sorted by what people do in it. Its menus lead from page to page.
- The page HTML and CSS was removed. Its old address leads to the components.

## 2.2.0

- Five new components: Thinking Orb, Rhythm Map, Dot Flow, Signature Pad and Woven Ground. There are 296.
- Dots are now the material of the library. `useCanvas` in `lib/gr8r/canvas.ts` draws them: sharp, in the colors of the theme, at rest outside the window, and one still picture with reduced motion.
- Agent Org Chart is drawn as a chart with tasks, cost, details and teams that fold. It moved to `agent-org-chart.tsx`, and `OrgMember` has new optional fields.
- Cache Flow and Token Flow show streams of dots that can be followed. `CacheFlow` takes `sources`, `models` and `errorRate`.
- Charts draw themselves in, digits roll, and areas and bars carry a fine weave. New data colors, checked for color blindness.
- Bars use the softer `success-bar`, `error-bar`, `waiting-bar`, `running-bar` and `thinking-bar`.

## 2.1.0

- Two new components: Agent Composer and Image Processing. There are 291.
- Light around what is active: `Aura`, `Mist` and `Halftone` in `aura.tsx`, with six new colors `aura-1` to `aura-6`. They move only a transform and stand still with reduced motion.
- Quieter colors: second text #717171, lines #EAEAEA, a new `hairline`, dark cards on #191919, accent #CF3417 for text on light.
- Voice Session has an orb that follows the level of the sound. AI Answer and the active node of a workflow show the light while they work.
- `AgentAvatar` shows a ring while an agent runs and a check when it is done. A picture that does not load falls back to the icon.

## 2.0.0

- 148 new components, so there are 289, in 11 categories. Every old address still works.
- 19 components have a new name (for example Agent Routing is now Agent Router). Their exports and addresses are the same, and the old names are still found by the search.
- Two styles, Clean and Classic. Put `data-g-style="classic"` on any element. Without it everything is Clean.
- New colors: neutral grays, a dark theme on #101010, and the accent of Gr8r Elements.
- `CommandMenu` has `fallback` and sorts the best hit first.
- 64 new screens and 22 blocks.

## 1.0.0

First version.

- 141 components in ten groups, with light and dark theme
- Six example screens
- Design tokens as JSON, CSS, TypeScript and files for Figma
- Registry for the shadcn command
- MCP server with ten tools, over HTTP and as a program
- 120 icons drawn by Gr8r Studio

Breaking changes: none. Deprecated: none.
