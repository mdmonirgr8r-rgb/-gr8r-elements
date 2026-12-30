# Regression test report

Everything here ran on the final production build, on one computer. Nothing is listed that did not run.

## Results

| Suite | What it covers | Passed | Failed |
| --- | --- | --- | --- |
| Unit | Document, templates, rendering, tags, dark mode, sanitizer, exports, domain check, AI numbers, icons | 60 | 0 |
| `persistence` | Real MongoDB 8.0.40, two instances, faults, deleted accounts, limits, restart, recovery, backup (30 December 2026) | 11 | 0 |
| `qa-report` | The report issues, by number | 22 | 0 |
| `responsive` | Every page at four widths | 5 | 0 |
| `nine-pages` | What a person does on each page, all 50 templates in the editor, ownership | 17 | 0 |
| `email-ui` | Pages, editor and campaign flow | 16 | 0 |
| `email-editor` | Editor tools, colors, layers, history, keyboard | 17 | 0 |
| `email-api` | API, AI providers, nine platforms, MCP, OAuth | 20 | 0 |
| `free-ai` | Gemini, Ollama, Claude in Chrome, Brevo setup | 4 | 0 |
| `a11y` | axe on every page, keyboard | 5 | 0 |
| `testing-access` | Pro for testing, locked in production | 5 | 0 |
| `api` | API of the rest of the site | 10 | 0 |
| `browse` | Icon library | 10 | 0 |
| `pages` | Other pages | 11 | 0 |
| `studio` | Icon studio | 8 | 0 |
| `motion-1` | Motion, first half | 2 | 0 |
| `motion-2` | Motion, second half | 2 | 0 |
| `qa` | Whole site smoke test | 3 | 0 |
| **All browser and API suites** | | **165** | **0** |
| Ten minutes and a new deployment | `npm run test:persistence` | Passed | 0 |

Type check and production build: no errors. The project has no linter configured, so none ran.

## Sizes

15 addresses, signed in and out, at 390, 768, 1024 and 1385 px. No page scrolls sideways and no control lies outside the screen. The editor opens with the whole email visible at all four sizes, with a template and empty.

## Templates

All 50 open in the editor with every section and inside their page width. All 50 were exported as HTML, MJML, text, JSON, ZIP, Figma, tokens and Framer. In each one the words of the document are in the HTML and the text, the JSON is the document, every image in the ZIP exists, there is no dead unsubscribe tag and no local image address, and nothing uses a layout that Outlook cannot show. All are under the 102 KB of Gmail.

## Accessibility

axe with WCAG 2.2 AA on every page, at desktop and phone size, in dialogs and in the editor. The former exception for white on orange was removed.

## Security

Another account cannot read or change emails, versions, images, blocks or collections. Provider keys never come back from the API. Private network addresses are refused. API keys and MCP clients cannot send a campaign. No secrets in the repository or its recent history.

## What stand-ins cannot show

These parts ran against local copies of the services and not against the services: Gemini, OpenAI, Anthropic, Ollama, Resend, Brevo, Mailchimp, Klaviyo, HubSpot, SendGrid, Customer.io, Mailgun, Instantly, S3, Vercel Blob and Stripe. How Gmail, Outlook and Apple Mail draw an email was not tested. The Outlook preview in the editor is a simulation.

## Run it again

```bash
npm test
```

```bash
npm run build && npm run test:e2e
```

```bash
npm run test:persistence
```
