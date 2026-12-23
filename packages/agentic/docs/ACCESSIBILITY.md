# Accessibility

## What was done

- Every control can be reached and used with the keyboard, and shows a focus ring
- States have a shape and a word, never only a color
- Text has a contrast of at least 4.5 to 1 in light and dark
- Motion ends when the device asks for less motion
- Text that streams is not read word by word: "Writing an answer", then "Answer complete"
- Charts have a table, and values can be read with the arrow keys
- A canvas can be used without dragging: arrow keys, Enter, and C to connect

## What was checked, and what was not

All states of all components are checked with axe-core in light and dark, on a phone and a desktop size. Keyboard paths are tested for dialogs, menus, combobox, tabs, workflow, panels and approvals.

Automatic checks find only a part of all problems. **No screen reader was used by a person yet**, neither VoiceOver nor NVDA nor TalkBack. Do that for your own screens before you call them accessible.

## Known limits

- The border of fields has a contrast below 3 to 1. It gets stronger when the device asks for more contrast (`prefers-contrast: more`). Fields are also marked by their label. Set `--g-line-strong` to `var(--g-muted)` if you need the stronger border for everyone.
- Words such as "Running" are English. Change them in `STATUS` in `lib/gr8r/types.ts`. Texts inside components are English too and can be changed in the source.
- Layouts from right to left were not tested.

## Rules for your own screens

- Give each page one `h1`, and each `AgentWorkflow` its own `label`
- Set `decorative` on an avatar when the name stands beside it
- Do not put anything important into a tooltip
- Say in the title of an approval what will happen, with a verb
