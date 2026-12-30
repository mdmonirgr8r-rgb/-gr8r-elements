# Deployment report

Status on 30 December 2026: **production is live and tested. The database is not connected yet, so accounts and saving are off.**

| | |
| --- | --- |
| Production | https://gr8r-elements1-gr8r2.vercel.app |
| Preview | https://gr8r-elements1-git-preview-gr8r2.vercel.app |
| Commit in production | `538a08a`, branch `main` |
| Vercel project | `-gr8r-elements1`, no custom firewall rule, open to everyone with the address |

## Tested on the production address, in a browser

`npx tsx scripts/check-live.ts https://gr8r-elements1-gr8r2.vercel.app` gave 34 of 34:

- 10,451 icons listed. A base icon, a symbol icon and a badge icon show 13 different styles, move on hover in each of them and end on the still picture.
- Motion on keyboard focus and on tap. Reduced motion is respected.
- Silent until a press. A press plays the object and then its status. Sound off is remembered.
- All 656 files of the 328 icon and interface sounds are served whole.
- Search, search with a typo, an empty result, copy, and download as SVG, PNG and WEBP.
- Phone and tablet: nothing runs off the side.
- Eight main pages answer. No console error and no missing file.

The owner released before listening to the sounds. 0 of 321 are approved. `SOUNDS.md` says which to hear first. A sound that is rejected in `docs/sound-approvals.json` stops the next build.

## The database

The code runs on MongoDB. In MongoDB Atlas the project **Gr8r Elements** has a free cluster, `gr8r-elements`, in the region next to the Vercel functions. Two things are missing, and Atlas asks the owner to confirm them:

1. Two users, each with access to one database only: `gr8r_elements_preview` and `gr8r_elements`.
2. Network access from every address (`0.0.0.0/0`). Vercel has no fixed addresses on this plan, and MongoDB documents this setting for Vercel. The password and TLS still protect the database. The older project with `Cluster0` is not touched.

Then `MONGODB_URI` goes into Vercel for Preview and for Production, Production gets its own `CREDENTIALS_KEY`, and both are deployed and tested again.

## Also open

- The free Atlas plan holds 512 MB and makes no backups.
- The Vercel account is on the Hobby plan. Check its terms before selling Pro from the site.
- `packages/icons/LICENSE.md` is a placeholder. The owner decides the licence of the icons and sounds.
