# Gr8r Elements

**Everything You Need to Create.** A product of Gr8r Studio.

An icon library, editor and set of creative assets in one workspace. Next.js, React, TypeScript, Tailwind and MongoDB.

## What is in it

| Area | What works |
| --- | --- |
| Icons | 10,451 icons in 77 categories and 13 styles, 135,863 SVG assets. 943 are original drawings, 5,461 set a symbol inside an object, such as a tooth in a calendar, and 4,047 add a status to a drawing, such as a locked folder. |
| Search | Names, meanings, typos and a sketch pad |
| Studio | Layers, color, gradient, stroke, effects, presets, undo and redo |
| Motion | Every icon has its own motion. It plays on hover, on keyboard focus and on a tap. 26 presets, keyframe timeline, morphing, export to SVG, CSS, React, Lottie and GIF |
| Sound | 321 icon sounds and five interface packs, all synthesized by `scripts/build-sounds.ts`. An icon sounds when it is pressed, never by itself. A switch in the bar turns it off and remembers the choice. Sources and rights: `SOUNDS.md` |
| Libraries | Animated gradients, avatars, 3D models with GLB export, components, palettes, marketing templates |
| Email Studio | 50 templates, a drag and drop editor, brand kits, AI with your own key, an MCP server, export to HTML, MJML, ZIP, Figma and Framer, and campaigns through nine sending platforms. See `docs/email-studio.md` |
| Accounts | Sign in, saved assets, collections, share links, API keys, plan limits enforced on the server |
| Integrations | React package, REST API, MCP server, Figma plugin, Framer component, Webflow embeds |

Every icon and style is drawn by one engine in `packages/core`. The site, the package, the plugins, the API and the MCP server all use it, so an icon looks the same everywhere.

## Run it

Needs Node 20 or newer.

```bash
npm install
npm run dev
```

To test every Pro feature on your computer, run `npm run setup:testing -- you@example.com`, or sign in and choose Test as Pro on the account page. Production ignores both. See `docs/email-studio.md`.

Open http://localhost:3000. Without `MONGODB_URI` the app starts a MongoDB of its own and keeps its files in `.data`. The first start downloads it once, about 100 MB. Copy `.env.example` to `.env.local` to change settings.

To try Pro features locally, create an account in the app, stop the server and run:

```bash
npm run plan -- you@example.com pro
```

## Review the icons

```bash
npm run qa
```

This starts the app and opens `/qa`, a review page for every icon. Each one shows the artwork at rest and in motion, four sizes, all 13 styles, its sound, its layers and its SVG checks. Space plays, arrows move, P passes, 1 to 3 flag artwork, sound or motion. "One icon per sound" shortens the listening pass to about 320 steps. Export saves the results as JSON. The page is not served by `npm run dev`, `npm start` or a deployment.

`npm run batches` validates the library in batches of 250 and saves `ICON_BUILD_MANIFEST.json` after each one, so it resumes if stopped. `npm run near-duplicates` compares every icon with every other. `npm run audit` writes the counts to `ICON_AUDIT_REPORT.md`. Earlier findings are in `docs/qa-report.md`.

`PROGRESS.md` shows every icon in every style with the result of the checks. `npm run check:shapes`, `check:sizes` and `check:motion` draw all 135,863 pictures and take several minutes each, `npm run progress` writes the file.

`npm run validate:sounds` measures every sound file and `npm run validate:motion` checks every animation. Both write a JSON report beside this file. `npm run build:sound-review` builds a page where a person hears each sound and approves or rejects it. Save its results as `docs/sound-approvals.json` and run `npm run validate:sounds` again to record them.

## Deployment

Pushing deploys nothing. `vercel.json` turns off automatic deployments, so a preview is started by hand from the branch `preview`. The Vercel build runs `npm run release:check` first: it warns when nobody has heard the sounds yet or when no database is set, and stops when a listener rejected a sound, a sound file is missing, or Production has a database but no `CREDENTIALS_KEY`. After a deployment, `npx tsx scripts/check-live-storage.ts https://the-address` tests accounts and saving, and `npx tsx scripts/check-live.ts https://the-address` opens the site in a browser and tests an account, styles, motion, sound, search, copy, download, phone and tablet. GitHub runs the checks in `.github/workflows/ci.yml` on each push to `main`. The steps to go live are in `DEPLOYMENT_REPORT.md`.

## Go live

These steps need accounts or keys that belong to you.

1. **Database.** MongoDB Atlas. Set `MONGODB_URI` with the name of the database in it, one database for Preview and another for Production. The app creates its collections and indexes at the first start. The icons are served from the code and need no database. `npm run ingest` checks every icon and prepares the database from your computer.
2. **Address.** Set `APP_URL` to the public address. Share links, docs and Stripe redirects use it.
3. **Payments.** Create a monthly price in Stripe and set `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID` and `STRIPE_WEBHOOK_SECRET`. Point a webhook at `/api/billing/webhook` with `checkout.session.completed`, `customer.subscription.updated` and `customer.subscription.deleted`. Until all three are set, checkout says payments are not connected. The price shown in the app is in `lib/plans.ts`.
4. **npm.** `packages/icons` is ready to publish. You need to own the `@gr8rstudio` scope, or change the name.
5. **Figma Community.** Replace the `id` in `plugins/figma/manifest.json` with the one Figma gives you, then publish from the desktop app.
6. **Password reset and inquiry email.** Neither sends email. Inquiries are stored in the `inquiries` collection. Connect a mail provider before launch.
7. **More than one server.** Rate limits are counted in memory per process. Move them to a shared store if you run several.
8. **Email Studio.** Storage for images, test emails and backups: see Settings and Backup in `docs/email-studio.md`. What is left before launch: `DEPLOYMENT_READINESS.md`. Free AI and Claude in Chrome: see `docs/free-ai-and-claude.md`. Set `CREDENTIALS_KEY` (create one with `openssl rand -base64 32`), or connections stay off. Send a test through every platform you plan to use, because the adapters have only run against local stand-ins.
9. **License.** `packages/icons/LICENSE.md` is a placeholder. Decide the terms before you publish or sell.

## Test

```bash
npm run lint && npm run typecheck && npm test
```

```bash
npm run build && npm run test:e2e
```

The end-to-end tests start the production build with a throwaway database. They need Playwright with Chromium: `npm i -D playwright && npx playwright install chromium`.

## Layout

```
app/                  Pages and API routes
components/           UI by area: gallery, studio, motion, export, sound, pages
lib/                  Client state, audio, export, server code, content
packages/core         Icon data, renderer, motion, search, code generation
packages/icons        @gr8rstudio/icons, built by npm run build:icons
packages/mcp-server   MCP tools and the local stdio server
plugins/figma         Figma plugin
integrations/framer   Framer code component
lib/server/tables.ts  Every collection and index of the database
scripts/              Builds and data loading
docs/                 API, integrations and contributor notes
```
