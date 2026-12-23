# Responsive guidelines

## Measure the box, not the window

A card in a sidebar is narrow on a large screen too. That is why components use container queries. `Card` and most larger components are containers.

| Width of the box | Name | What changes |
| --- | --- | --- |
| below 448 px | compact | Things stack, tables become lists, workflows become lists |
| 448 to 768 px | medium | Two columns, facts side by side |
| from 768 px | wide | Everything beside each other |

Only things that belong to the whole screen look at the window: dialogs, sheets, toasts.

## Change the layout, do not shrink it

| On a desktop | On a phone |
| --- | --- |
| `DesktopSidebar` | `MobileNavigation` |
| `Dialog` | rises from the bottom, or `MobileDialog` for long forms |
| `AgentTimeline` | `MobileAgentTimeline` |
| `AgentExecutionCard` | `CompactExecutionCard` |
| `AgentWorkflow` as a canvas | the same component as a list |
| `ResizablePanels` side by side | one panel and a switch |

## Under a finger

- Controls are at least 44 px high when the pointer is coarse
- Text in fields is 16 px, so that the browser does not zoom in
- Nothing needs hover. Tooltips only repeat what can be found elsewhere
- Bars at the bottom keep clear of the home indicator

## Long content

Names wrap, long words break, code scrolls inside its own box. A single line that is cut always has the whole text one step away. The tests draw every state of every component at 280 px and look for anything that sticks out.
