import { writeFileSync } from 'node:fs';
import { BADGES, build, fillSvg, lineSvg } from './kit';
import { SET } from './set';
/** Writes the fill and outline files of the pilot set from one skeleton each. */
for (const [id, q, b] of SET) { const r = build(q, b ? BADGES[b] : undefined); writeFileSync(`scripts/icon-pilot/svg/${id}-fill.svg`, fillSvg(r) + '\n'); writeFileSync(`scripts/icon-pilot/svg/${id}-line.svg`, lineSvg(r) + '\n'); }
