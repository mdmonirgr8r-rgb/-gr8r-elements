# Deployment report

Status on 30 December 2026: **the preview is live and tested. Production is not released.**

| | |
| --- | --- |
| Preview | https://gr8r-elements1-git-preview-gr8r2.vercel.app |
| Commit on the preview | `21a2770`, branch `preview` |
| Vercel project | `-gr8r-elements1`, no custom firewall rule, open to everyone with the address |
| Production | No deployment yet |

## Tested on the preview, in a browser

`npx tsx scripts/check-live.ts https://gr8r-elements1-git-preview-gr8r2.vercel.app` gave 34 of 34:

- 10,451 icons listed. A base icon, a symbol icon and a badge icon show 13 different styles, move on hover in each of them and end on the still picture.
- Motion on keyboard focus and on tap. Reduced motion is respected.
- Silent until a press. A press plays the object and then its status. Sound off is remembered.
- All 656 files of the 328 icon and interface sounds are served whole.
- Search, search with a typo, an empty result, copy, and download as SVG, PNG and WEBP.
- Phone and tablet: nothing runs off the side.
- Eight main pages answer. No console error and no missing file.

An earlier run was interrupted because Vercel challenged the test machine for asking too much too fast. The check now keeps a visitor's pace.

## What stops production

`npm run release:check` runs before every Vercel build. It lets a preview through and stops production until:

1. **A person has approved the sounds.** 0 of 321 are approved. Results go into `docs/sound-approvals.json`.
2. **Production has `DATABASE_URL` and `CREDENTIALS_KEY`.** Without a database the app refuses accounts and saving, and says so. Browsing, sound, motion, copy and download work without it.

## Also open

- The Vercel account is on the Hobby plan. Check its terms before selling Pro from the site.
- `packages/icons/LICENSE.md` is a placeholder. The owner decides the licence of the icons and sounds.

## Steps to go live

1. Finish the sound review and run `npm run validate:sounds`, then `npm run release:check`.
2. Create a database for Production and set `DATABASE_URL`, `CREDENTIALS_KEY` and `APP_URL` there. Run `npm run ingest` once.
3. Deploy the branch `main` to production.
4. Run `scripts/check-live.ts` against the production address.
