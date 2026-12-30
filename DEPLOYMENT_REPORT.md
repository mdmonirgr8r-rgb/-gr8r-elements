# Deployment report

Status on 30 December 2026: **production is live with its database. Accounts and saving work.**

| | |
| --- | --- |
| Production | https://gr8r-elements1-gr8r2.vercel.app |
| Preview | https://gr8r-elements1-git-preview-gr8r2.vercel.app |
| Commit in production | `8f88faa`, branch `main` |
| Vercel project | `-gr8r-elements1`, no custom firewall rule, open to everyone with the address |
| Database | MongoDB Atlas, project Gr8r Elements, free cluster `gr8r-elements`, AWS us-east-1, next to the Vercel functions |

## Accounts and saving, tested on production and on preview

`npx tsx scripts/check-live-storage.ts https://the-address` gave 19 of 19 on both. It makes a throwaway account and deletes it at the end.

- Sign up, a wrong password is refused, the same address cannot sign up twice.
- A favorite, a collection, a preset, an email with a version, an image, a brand kit and a block are saved. A second login finds all of them.
- Six saves of one email at the same moment: one accepted, five refused.
- Somebody without an account sees none of it. The trash gives an email back. After deleting the account nobody can log in with it.
- Reading everything of an account takes about 75 ms.

## The interface, tested in a browser

`npx tsx scripts/check-live.ts https://the-address` gave 34 of 34 on production for commit `538a08a`: 13 styles, motion on hover, focus and tap, reduced motion, sound only on a press, all 656 sound files, search, copy, SVG, PNG and WEBP downloads, phone and tablet, eight main pages, no console error and no missing file. No component changed between that commit and the one with the database.

The owner released before listening to the sounds. 0 of 321 are approved. `SOUNDS.md` says which to hear first. A sound that is rejected in `docs/sound-approvals.json` stops the next build.

## How the database is protected

- Preview and Production have a database and a user of their own. Each user can read and write its own database and nothing else. The addresses are secret variables in Vercel.
- The app refuses a database that belongs to the other stage.
- The cluster accepts connections from every address, because Vercel has no fixed ones on this plan. MongoDB documents this setting for Vercel. The password and TLS protect the data.
- The older Atlas project with `Cluster0` is not touched.

## Also open

- The free Atlas plan holds 512 MB and makes no backups.
- The Vercel account is on the Hobby plan. Check its terms before selling Pro from the site.
- `packages/icons/LICENSE.md` is a placeholder. The owner decides the licence of the icons and sounds.
