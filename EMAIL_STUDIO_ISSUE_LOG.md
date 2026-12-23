# Email Studio issue log

All 28 issues of the QA report, with the cause that was found, what changed and the test that guards it. "Fixed" means that the named test ran and passed on the final build. The numbers are those of the report.

Tests: **P** is `tests/e2e/persistence.e2e.ts`, **Q** is `tests/e2e/qa-report.e2e.ts` (the test names start with the issue number), **N** is `tests/e2e/nine-pages.e2e.ts`, **X** is `tests/email-export.test.ts`, **U** is `tests/email.test.ts`.

| No. | Issue | Cause | Change | Status | Test |
| --- | --- | --- | --- | --- | --- |
| **P0** | | | | | |
| 1 | Saved work disappears on the server | Without `DATABASE_URL` every server instance kept its own database in `/tmp`, which the host empties | No fallback on a host: PostgreSQL or a clear refusal (503). Transactional saves, numbered migrations, images in S3 or Blob, a database refuses the other stage | Fixed in code. The live site needs a database, see `DEPLOYMENT_READINESS.md` | P, `npm run test:persistence` |
| 2 | No way to rescue work when saving fails | The error was a short notice, and the only copy was in memory | Copy in IndexedDB after every change, a banner that stays, Try again, Save as new email, Restore or discard when the email is opened again | Fixed | P |
| 3 | A template does not replace the email, with no reason given | The replace waited for a save that could not succeed | A dialog gives the reason and offers Try again, Save as new email and Replace anyway | Fixed | P |
| **P1** | | | | | |
| 4 | Enter closes the save dialog | The first button in the dialog was the close button | The field has the focus and its text is selected. Enter saves | Fixed | Q |
| 5 | Old alt text stays with a new image | Replacing only changed the address | The new picture brings its own description. Text a person wrote is replaced only after a question. A leftover is in the checklist | Fixed | Q |
| 6 | Color panel is cut off | It was drawn inside a scrolling column | It is drawn on the page itself, 8 px from every edge, and opens upward where there is more room | Fixed | Q at four widths |
| 7 | Brand kit breaks at 1024 px | Two columns with four color fields side by side | One column of colors, preview below the form under 1200 px | Fixed | Q at four widths |
| 8 | Email cut off at 1385 and 1024 px | Fixed zoom, and both panels open on narrow screens | Fits when opened. Below 1200 px one panel is open at a time | Fixed | Q at four widths |
| 9 | Integrations wider than a phone | Rows that could not wrap | New Connections page that wraps. Every button of all pages can be reached | Fixed | `tests/e2e/responsive.e2e.ts`: 15 addresses, four widths, signed in and out |
| 10 | "96" at the top of the Outlook simulation | A setting for Outlook was shown as text | The simulation leaves out what Outlook reads and does not show | Fixed | Q |
| 11 | Checklist misses problems | It only knew subject, links and alt text | Size over 102 KB, sample numbers, placeholders, front pages of social networks, empty columns, foreign alt text, private image addresses, button contrast. Every line leads to its place | Fixed | Q, U |
| 12 | Alt and arrow after Duplicate moves the wrong layer | The keyboard focus stayed on the original | Focus follows the selection | Fixed | Q |
| 13 | White on #FE370B is hard to read | 3.6 to 1, and 4.5 is needed | Buttons use #D92D06 (4.8 to 1), the brand color stays everywhere else. Three templates corrected | Fixed | Q, U, axe without exceptions |
| **P2** | | | | | |
| 14 | Tab text touches the edges | Equal widths whatever the text | Width follows the text, 12 px on both sides | Fixed | Q |
| 15 | Locks flash while the page loads | Drawn before the account was known | They wait for the account | Fixed | Q |
| 16 | Empty "Untitled email" entries | An email was stored when the editor opened | It is stored with the first real change | Fixed | P |
| 17 | Two different color pickers | The brand page used the one of the browser | The same picker and the same eight colors | Fixed | Q |
| 18 | Titles cut at 90 characters, two names for one page | No counter. The page was called Marketing | Counters with a message at the limit. The page is Social graphics at `/graphics` | Fixed | Q |
| 19 | Comments on deleted elements | They kept counting | Shown as "Removed element" and not counted | Fixed | Q |
| 20 | Different names for one email | Three places kept their own copy | One name in the bar, on the canvas and in the file name | Fixed | Q |
| 21 | Endless "Loading" | Errors were not caught there | Reason and Try again, on every list page too | Fixed | P, N |
| 22 | The same notice many times | Each failure added one | One notice for one message | Fixed | Q |
| 23 | Social links, countdown and icon ignore a dark theme | Fixed colors | They take the colors of the email, on the canvas and in the HTML | Fixed | Q |
| 24 | Button text cannot be edited on the canvas | Only headings and text could be edited there | Double click and type | Fixed | Q |
| 25 | Shortcuts: Enter in Layers, Mac keys | Not handled, always Ctrl | Enter edits, F2 renames, a Mac shows its own keys | Fixed | Q |
| 26 | Controls move | Width followed the text | Fixed widths | Fixed | Q |
| 27 | Video thumbnail looks like a picture | No play mark | It has one, and any picture can get one | Fixed | Q |
| **P3** | | | | | |
| 28 | Small things | Several | Rename in the Layers menu, no stray scrollbar, "Top, bottom" in place of "Height", limits are said, background color visible on an empty page, one warning count, clear product names | Fixed | Q |

## Found on the way

These were not in the report. The new tests found them, and they are fixed.

| Problem | Where |
| --- | --- |
| A late answer to the platform choice removed the email chosen after it, so Review stayed off | Campaign |
| Opening Assets directly said "Nothing uploaded yet" to someone with images. The list was read before the account was known | Shared list loader |
| At 768 px the top bar of the editor pushed Save and the menu off the screen | Editor |
| Plain text exports printed raw tags such as `{{view_url}}` | Export |
| Plain HTML exports contained an unsubscribe tag that nobody fills | Export |
| The Mac check never matched Chrome, which reports "macOS" | Shortcuts |
| Typing `>` in a button label moved the cursor to the start | Canvas |
| Code samples on the Claude page ran far past the edge | AI Studio |
| The open Send test button had white text on pale grey | Preview |

## Changes to names and addresses

The menu has nine pages: Overview, Emails, Templates, Collections, Brand kit, Saved blocks, Assets, Campaigns and Connections. AI Studio appears once an AI is connected. `/marketing/designs`, `recent`, `drafts`, `setup`, `integrations` and `graphics` redirect to the new addresses.
