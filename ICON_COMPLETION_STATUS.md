# Icon completion status

Updated 29 December 2026. The matrix of every icon and every style is in `PROGRESS.md`.

| Phase | Status |
| --- | --- |
| 1. Inventory | Done. 10,451 icons: 943 base drawings, 5,461 with a symbol in an object, 4,047 with a badge |
| 2. Styles | Done. 13 styles, 135,863 of 135,863 pictures pass. Rules in `docs/style-rules.md` |
| 3. Sizes | Done. Checked at 24, 48 and 500 px on white and on `#141414` |
| 4. Look-alikes | Done. 54.6 million pairs compared at 24 px, none too close. 18 pairs are similar and listed in `scripts/icon-pairs/near-duplicates.json` |
| 5. Motion | Done. 10,451 of 10,451 pass the rules, and 135,863 animations were played frame by frame against the still picture |
| 6. Sound, measured | Done. 321 of 321 sounds pass. Source and rights in `SOUNDS.md` |
| 6. Sound, heard by a person | **Waiting. 0 of 321 approved** |
| 7. Site | Done. Search, styles, motion, sound, copy and download tested on desktop, tablet and phone |
| 8. Plugins | Built. Figma and Framer were not tried in the real apps |
| 9. Production | **Waiting.** See `DEPLOYMENT_REPORT.md` |

## Next task

1. A person hears the sounds. Start with the list at the top of `SOUNDS.md`. `npm run build:sound-review` builds the page for it.
2. Save the results as `docs/sound-approvals.json` and run `npm run validate:sounds`. Redo every rejected sound in `scripts/build-sounds.ts`, then have it heard again.
3. Follow `DEPLOYMENT_REPORT.md`.

## To resume the library work

After changing a drawing, run in this order: `npx tsx scripts/icon-pairs/sizes.ts`, `npm run near-duplicates`, `npm run check:shapes`, `npm run check:sizes`, `npm run validate:motion`, `npm run check:motion`, `npm run batches`, `npm run audit`, `npm run build:packages`, `npm run progress`, `npm run build`. The two long checks take a part of the library, see the notes at the top of `scripts/check-sizes.ts` and `scripts/check-motion.ts`.
