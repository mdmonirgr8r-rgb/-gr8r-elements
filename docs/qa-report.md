# Icon library QA report

Scope: the 917 icons in the library. No icons were added. Counts are in `icon-audit.md`.

## Fixed

| Finding | How it was found | Fix |
| --- | --- | --- |
| Glass hid strokes behind its colored disc, such as the plus of User Plus | Pixel check of every motion, then by eye | Disc now sits at the back in every Glass icon |
| Glass details were white on a pale plate | Same | Marks turn dark where the plate is pale |
| Four icons rotated a plain circle, so nothing appeared to move | Pixel check in Chromium | New motion for Voicemail, Tractor, Turntable and Pulley |
| Seven more icons moved too little to notice, or did not end where they began | Same | Motion replaced |
| 32 animations were cut at the edge in exported files | Render outside the frame | Animated SVGs now allow overflow |
| 11 drawings sat more than 1.3 units off center | Ink measurement | Recentered |
| Binder matched Notebook, and Robot Vacuum looked like User Circle | Comparison of all 294,528 pairs, then by eye | Both redrawn |
| 49 icons had a generic or mismatched sound | Review of every icon and sound pairing | Reassigned |
| 19 icons shared one data sound | Same | Split into bars, plots and data |
| 13 sounds were mostly below 110 Hz and close to silent on laptops | Spectrum measurement | Harmonics added. The build now refuses such sounds |
| 13 sounds ended abruptly | Same | Tails cleaned |
| 13 sounds were hard to tell from another | Fingerprint comparison, then by review of the models | Remodeled |

## Not verified

- No person has listened to the sounds. Meaning was reviewed from the name of the icon and how the sound is built, and quality was measured. Use `npm run qa`.
- Layer names describe the role of a part, such as Main-Shape or Highlight, and not the object, such as Bell-Body.
- Figma import and Framer were tested with stand-ins, not in the real apps.
