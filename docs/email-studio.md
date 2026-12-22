# Email Studio

Email Studio lives inside Marketing. It designs emails, checks them, exports them, and hands them to a sending platform that the person has connected. It never delivers email itself.

## Map

| Part | Where |
| --- | --- |
| Pages | `app/(shell)/marketing/*`, screens in `components/email/pages` |
| Editor | `components/email/editor.tsx`, `canvas.tsx`, `inspector.tsx`, `panels.tsx`, `images.tsx`, `dialogs.tsx`, `ai.tsx` |
| Editor state | `lib/client/email.ts` (document, history, autosave, dragging), `lib/client/email-data.ts` (lists), `lib/client/ai.ts` (chat) |
| Document | `lib/email/schema.ts` (Zod), `ops.ts` (every change), `look.ts` (defaults, measurements, dark mode) |
| Output | `mjml.ts` to `render.ts` to HTML, `text.ts`, `export.ts`, `handoff.ts` (Figma, tokens, Framer), `countdown.ts` |
| Merge tags | `tags.ts`, one dialect per platform |
| Checks | `validate.ts` |
| Templates | `lib/email/templates/a.ts` to `e.ts`, catalog in `meta.ts` |
| Server | `lib/server/email.ts`, `connections.ts`, `campaigns.ts`, `send/`, `ai/`, `mcp/email.ts`, `mcp-client.ts`, `oauth.ts`, `secrets.ts`, `net.ts` |
| Tables | The second half of `db/schema.sql` |

## The document

An email is JSON: a theme and a list of sections. A section has one to four columns, and a column has blocks. Every item has an id. HTML is an output and is never stored as the source.

Colors are eight theme tokens (`canvas`, `paper`, `ink`, `muted`, `accent`, `onaccent`, `tint`, `line`) or a fixed hex. Tokens let a brand kit restyle a whole email, and they drive dark mode. In dark mode light grounds turn dark, bands in a fixed color stay as designed, and text is lifted until it can be read. The canvas and the exporter call the same function, `shades()`.

The editor, the AI assistant and the MCP server all change documents through `lib/email/ops.ts`. A change that does not fit the schema is refused, so nothing can write a broken email. Text is sanitized on the way in and again on the way out.

## Saving

The editor saves 1.2 seconds after the last change and sends the revision it started from. If someone else saved in between, the server answers 409 and offers a copy. When a save fails, the document is kept in the browser and offered again on the next visit. Versions are kept about every ten minutes, before AI and MCP deletions, before a restore, and whenever a person names one. The latest 60 stay. Signed out visitors get drafts in the browser that move into the account after sign in.

## Rendering

`toMjml()` writes MJML and the `mjml` package turns it into table HTML with inline styles, Outlook ghost tables and media queries. Animated GIFs are paired with a still image for Outlook on Windows. The preview shows this compiled file, not the canvas.

A preview in a browser does not prove how Outlook or Gmail draw an email. Use test sends, or a service such as Litmus, before relying on a design in those clients.

## Templates

50 templates, 5 in each of 10 categories, 30 free and 20 premium. Premium documents are imported only on the server. The browser gets names and preview pictures, and `GET /api/email/templates/:id` checks the plan.

After changing a template, rebuild its previews:

```bash
npx tsx scripts/build-email-previews.ts weekly-digest
```

The photographs are original renders made for this project. `scripts/build-email-art.ts` draws the icons, mock-ups and countdown digits. None of the artwork shows a person.

## AI

People connect their own key. Supported are OpenAI (Responses API), Anthropic (official SDK), Gemini (`streamGenerateContent`) and any endpoint with the chat completions format. Model lists come from the provider when the list is opened.

`lib/server/ai/agent.ts` runs a loop of up to 16 rounds. The model gets nine document tools and any outside MCP tools that are switched on. `POST /api/email/ai` streams progress as JSON lines and ends with a proposed document. Nothing is saved until the person applies it, and applying is one undo step.

## MCP, both directions

**Our server** is `/api/mcp/email`, Streamable HTTP, 19 tools. It accepts an API key or OAuth 2.1 with PKCE and dynamic client registration, which Claude and ChatGPT on the web use. It needs Pro. No tool can send email. Campaigns can only be read.

**Outside servers** are added under Integrations with no sign in, a token, a header or OAuth. Tools are discovered on connect. Read only tools start switched on, others off. A tool that can change something asks for permission on every call, and the answer is only accepted from the signed in owner.

## Sending platforms

| Platform | Template | Test | Draft | Schedule | Send | Note |
| --- | --- | --- | --- | --- | --- | --- |
| Mailchimp | Yes | Yes | Yes | Yes | Yes | Times round up to a quarter of an hour |
| Klaviyo | Yes | Yes | Yes | Yes | Yes | |
| HubSpot | Yes | No | Yes | No | No | Its API publishes email on Marketing Hub Enterprise only |
| Brevo | Yes | Yes | Yes | Yes | Yes | |
| Instantly | No | Yes | Yes | Day | Yes | Sends inside a daily window, has no HTML templates |
| Resend | Yes | Yes | Yes | Yes | Yes | |
| SendGrid | Yes | Yes | Yes | Yes | Yes | Needs a verified sender and an unsubscribe group |
| Customer.io | Yes | Yes | Yes | Yes | Yes | Reply address has to be a sender identity |
| Mailgun | Yes | Yes | No | 3 days | Yes | Drafts stay in Email Studio |

The adapters in `lib/server/send/index.ts` follow the vendor documentation as of December 2026 and are tested against local stand-ins. They have not been run against live accounts. Send a test through each platform you plan to use before the first campaign.

## How a campaign goes out

1. `POST /campaigns/:id/review` builds the exact email, runs every check and lists what is wrong.
2. Without errors it returns an approval that is valid for 15 minutes and tied to a hash of the email, audience, sender and time.
3. The person ticks a box and approves. `POST /campaigns/:id/send` accepts the approval once. Any change to the design or settings makes it void.
4. A row lock lets one request through, so a double click cannot send twice. If a platform fails after a draft was made, the message says to check there first.

Only a signed in browser session can reach these routes. API keys, MCP clients and the assistant cannot.

## Security

* Keys are sealed with AES-256-GCM and bound to their owner. They are never returned, and they are removed from error messages before those are stored or shown.
* Addresses that people type in must be https and public. The check runs again at connection time, and redirects are refused.
* Uploads are identified by their content. SVG is refused. Files are served with a policy that lets nothing run.
* Shared emails open on a page where scripts are blocked and search engines are told to stay away.
* Every route checks ownership on the server. Someone else's id reads as not found.

## Settings

| Variable | Needed | Purpose |
| --- | --- | --- |
| `CREDENTIALS_KEY` | In production | Seals connection keys. Without it connections are off. Keep it safe: if it changes, everyone has to connect again |
| `APP_URL` | In production | Image addresses in sent emails, OAuth and share links |
| `DATABASE_URL` | In production | PostgreSQL |
| `ALLOW_PRIVATE_HOSTS` | Never in production | Lets tests reach local stand-ins |

Create a key:

```bash
openssl rand -base64 32
```

## Figma and Framer

The Figma export is a layout tree with images. The plugin in `plugins/figma-email` builds it with auto layout frames, live text, image fills and color variables. Import it in the Figma desktop app through Plugins, Development. It has been checked against a stand-in for the plugin API, not published or run in Figma. HTML does not turn into editable Figma layers by itself, and changes in Figma do not come back.

The Framer export writes one section as a code component with property controls.

## Tests

`tests/email.test.ts` covers documents, templates, rendering, tags, dark mode, exports and security helpers. `tests/e2e/email-api.e2e.ts` runs the API, all providers, all platforms, both MCP directions and OAuth against `tests/fakes.ts`. `tests/e2e/email-ui.e2e.ts` drives the editor and the campaign flow in Chromium and scans them with axe.

## Limits to know

* Rate limits are counted per process. Use a shared store when running several.
* Images are stored in the database. Move them to object storage when they grow past a few gigabytes.
* Web fonts show in Apple Mail and some others. Gmail and Outlook use the fallback in each font stack.
* The countdown GIF covers the first minute after opening, then stops at its last frame.
