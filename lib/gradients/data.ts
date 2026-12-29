import type { SceneId } from './shader';
export interface Look { colors: string[]; /** Seconds for one loop. */ time: number; scale: number; warp: number; /** Degrees. */ angle: number; light: number; grain: number; seed: number; v: [number, number, number, number] }
export interface Gradient { id: string; name: string; set: SceneId; look: Look }
export const SETS: Record<SceneId, { name: string; note: string }> = {
  satin: { name: 'Satin', note: 'Cloth that folds over itself in slow light.' }, drape: { name: 'Drape', note: 'Tall curtains with a glow behind the hem.' }, daybreak: { name: 'Daybreak', note: 'The edge of a planet just before the sun.' },
  shaft: { name: 'Shaft', note: 'Beams that cut through a dusty room.' }, reeded: { name: 'Reeded', note: 'Color behind ribbed glass.' }, drift: { name: 'Drift', note: 'Soft fields of color without an edge.' },
  quicksilver: { name: 'Quicksilver', note: 'Poured metal that never sets.' }, incense: { name: 'Incense', note: 'Smoke, lit from inside.' }, flare: { name: 'Flare', note: 'Rays from a single point.' },
  isoline: { name: 'Isoline', note: 'Paper layers cut like a map.' }, screenprint: { name: 'Screenprint', note: 'Three inks, three screens, one press.' }, typeset: { name: 'Typeset', note: 'Light written in characters.' },
  oilslick: { name: 'Oilslick', note: 'Thin film on dark water.' }, undertow: { name: 'Undertow', note: 'Waves stacked to the horizon.' }, ripple: { name: 'Ripple', note: 'Rings that travel outward.' },
  tessera: { name: 'Tessera', note: 'Small tiles, each with its own pulse.' }, droplet: { name: 'Droplet', note: 'Glass beads that meet and part.' },
};
/* name | five colors, from the ground to the light | seed | scale | warp | angle | light | grain | seconds | four numbers of the scene */
const T: Record<SceneId, string> = {
  satin: `Rosewater|2a0614 8c1238 e8456b ffa3a8 fff0ea|1|1|1|20|1.05|.12|14|2.6 .34 1 0
Bottle Green|01110d 05382c 0f7a5c 6fd0a0 effff0|4|1.15|1.1|-30|1.1|.12|16|2.2 .4 1.2 0
Cobalt Sheet|020620 0a1f7a 2456f0 86b4ff f2f8ff|7|.95|.9|55|1.1|.1|14|2.8 .3 .9 0
Buttercream|6b3f16 c98a3a f3c777 ffe9bd fffaf0|2|1|1.2|-12|1.02|.08|18|2 .36 1.1 0
Black Tie|030304 141418 3b3b45 9a9aa8 ffffff|9|1.1|1|38|1.2|.18|16|3.1 .38 1.5 0
Ultraviolet|0b0322 3a0a86 8a2be2 e58bff fff0ff|12|.9|1.15|-48|1.1|.12|14|2.4 .33 1 0`,
  drape: `Stage Door|090004 5a0520 d81f3f ff9a6b fff1d6|3|1|1|0|1.15|.16|16|1.3 .3 .7 0
Late Show|04021a 2a1180 6f3cf5 f08bd8 fff3f0|6|1.1|.8|0|1.15|.16|14|1.7 .24 .85 0
Green Room|010d08 04442f 12a36c b5f26a fbffe0|8|.9|1.1|0|1.1|.14|16|1.15 .36 .7 0
Matinee|1d0a02 8a3006 ff7a1a ffc861 fffbe6|2|1|.9|0|1.1|.14|15|1.5 .4 .9 0
Cold Open|010914 073b66 1d8fd6 9be3ff ffffff|5|1.2|1|0|1.15|.14|16|1.6 .28 .75 0
Encore|0e0312 6b0f63 f0388f ffb08a fff7e0|11|.95|1.2|0|1.15|.16|14|1.25 .3 .8 0`,
  daybreak: `First Light|010208 0b1d5c 2f6bff ffb37a fff8ec|1|1|1|0|1.2|.1|18|2.2 .1 .08 1.4
Low Orbit|000306 03343f 0fa3b1 9df5e0 ffffff|5|1|1|14|1.2|.1|20|1.7 -.2 .14 1.1
Red Planet|070101 4d0b05 e0431a ffae63 fff3da|8|1|1|-18|1.25|.12|18|1.5 .25 .1 1.6
Eclipse|020203 1d1d26 5e5e72 d9d4e8 ffffff|3|1.1|1|180|1.3|.12|20|.62 0 .62 1
Violet Hour|040110 32106e 8f45ff ff9fd6 fff4fa|10|1|1|28|1.2|.12|16|1.9 -.1 .04 1.3
Polar Morning|010a0c 0b4a3a 38c98a d8ff9e fdfff2|13|1|1|-30|1.2|.1|18|2.6 .2 .12 1.5`,
  shaft: `Projector|050308 2c1a4f 7f5cff f6b8ff ffffff|2|1|1|0|1.2|.2|14|-1.0 .62 -.55 .62
Attic|080502 4a2a0b c9771f ffd587 fffaea|5|1|1.2|0|1.15|.24|16|.95 .65 -2.45 .62
Cathedral|02060f 0f2f63 3b82d9 b7e4ff ffffff|7|1|1.1|0|1.2|.2|18|.1 .85 -1.55 .55
Dive Torch|000a0b 04474b 12b5a6 b9ffe2 ffffff|11|1|1.3|0|1.2|.2|16|-.7 .8 -1.1 .6
Red Room|0a0103 5e0716 f02846 ff9d86 fff2e8|4|1|1|0|1.2|.22|14|-1.05 -.55 .5 .6
Greenhouse|030a03 1c4a14 6cba2a e3ff8a ffffee|9|1|1.4|0|1.15|.22|16|.9 -.6 2.5 .58`,
  reeded: `Sherbet|3a0b2e d63a6a ff8a4c ffd27a fff6e0|1|1|1|0|1.1|.08|14|17 .42 0 0
Deep End|01081c 06327a 0f7de0 5fe0f0 f0ffff|4|1|1.1|0|1.15|.1|16|22 .5 0 0
Night Bus|050310 2a0f5e 7b2ff0 ff5fa2 ffd9c2|7|1|1|18|1.15|.12|14|14 .6 0 0
Pistachio|16240f 4d7a2c a6d15a e9f5a6 fffff2|2|1|1|0|1.05|.08|16|26 .4 0 0
Ember Glass|0c0201 6b1403 f04a12 ffb23e fff4cf|9|1|1.2|-24|1.15|.12|14|18 .55 0 0
Frosted Slate|0a0c10 2f3a4a 7488a0 c6d4e2 ffffff|12|1|1|90|1.1|.1|18|20 .46 0 0`,
  drift: `Peach Fuzz|c4356b ff7a6b ffb38a ffdcb8 fff8ee|3|1|1|0|1|.1|16|.95 .5 .35 0
Lagoon|04285c 0a6fb8 22b8cf 8fe8c8 f4fff0|6|1|1.1|0|1|.1|16|.9 .5 .5 0
Lilac Rain|3b2a9c 7c5cff c08bff ffc0e6 fff6fb|1|1|1|0|1|.1|18|1 .6 .3 0
Citrus Field|1f6b3a 7fb52a f2d43a ffe98a fffdee|10|1|1.2|0|1|.1|16|.85 .4 .4 0
Afterglow|10082e 5a1a86 e0357f ff8a4a ffe0a0|14|1|1.1|0|1.02|.14|15|.9 .4 .75 0
Fog Bank|4d6478 8fa6b8 c0ced8 e2e8ea fbfaf5|5|1|1|0|1|.12|20|1.05 .6 .3 0`,
  quicksilver: `Thermometer|020204 1b1e26 5d6676 b8c4d4 ffffff|2|1|1|0|1.15|.05|16|.75 .5 .35 0
Molten Gold|0c0400 4a2303 c4801a ffd36a fffbe8|5|1|1|20|1.15|.05|16|.7 .5 .3 0
Rose Copper|100405 5c1f22 d06a5a ffc1a6 fff6f0|8|1.1|1.1|-25|1.12|.05|15|.8 .46 .4 0
Blue Steel|01040c 0d2a5a 3a78d0 a6d4ff ffffff|11|.95|1|40|1.15|.05|16|.72 .52 .45 0
Beetle|020806 0b4038 1fa37a b8a0ff fff4ff|3|1|1.2|-10|1.12|.05|16|.85 .5 .7 0
Pink Mercury|0e0210 5a0f5e e0509a ffb6d8 ffffff|14|1|1|10|1.15|.05|14|.78 .48 .5 0`,
  incense: `Sandalwood|0a0503 4a200c b85a22 ffbb77 fff3dc|1|1|1|0|1.15|.18|18|1 .95 .5 0
Myrrh|07020d 3a0f56 a030a8 ff90b8 fff0ea|4|1|1.1|0|1.15|.18|18|1.1 .95 .45 0
Cedar|020806 0d3a2c 2f8f6a b2e6b0 fbffee|7|1|1|0|1.15|.18|20|.9 1 .55 0
Blue Lotus|01040f 0b2570 2f6cf0 9fd0ff ffffff|10|1|1.1|0|1.15|.18|18|1 .95 .4 0
White Sage|060708 2a2e33 747d86 d0d6da ffffff|2|1|1|0|1.2|.2|20|1.15 1 .5 0
Dragon's Blood|0a0002 5c0410 e01b30 ff8f5a fff0c8|13|1|1.2|0|1.15|.2|16|1.05 .95 .5 0`,
  flare: `Solar Noon|0c0300 7a2400 ff6a00 ffc34a fffbe0|1|1|1|0|1.15|.14|14|0 0 18 1.7
Pulsar|01030f 0b2a8c 3b7bff a4e2ff ffffff|5|1|1|0|1.2|.14|14|.55 .2 26 1.6
Magenta Star|0a0010 5a0a78 f028b0 ffa0c8 fff6ee|8|1|1|0|1.2|.14|14|-.6 -.45 22 1.5
Green Flash|000a06 04553a 14d08a c8ff8a ffffee|3|1|1|0|1.15|.14|15|0 -.6 20 1.45
Headlight|040405 26262e 78788a d8d8e2 ffffff|11|1|1|0|1.25|.18|16|.7 .4 30 1.4
Sunday Best|1a0622 8a1f6a ff5a5a ffb45a fff3c0|7|1|1|0|1.15|.12|14|0 .65 14 1.35`,
  isoline: `Contour Clay|4a1a10 a8452a e8895a f8c79a fff2e2|1|1|1|0|1.02|.1|18|.72 9 .7 0
Reef Map|04243c 0a5f7a 1fa6a0 8be0c0 f6fff0|4|1|1|0|1.02|.08|18|.7 10 .75 0
Night Survey|05060f 14204a 2f4a9c 7fa0f0 eaf2ff|7|1|1.1|0|1.1|.1|18|.8 12 .8 0
Paper Garden|1d3a24 4c7a3e 98b85a e2dc8c fffdf0|2|1|1|0|1.02|.1|20|.65 8 .7 0
Plum Terrace|22081f 6a1f52 c04a80 f59ab0 ffeff0|11|1|1.1|0|1.05|.1|18|.75 11 .75 0
Whiteout|8a94a6 b4bdca d5dbe3 edf0f4 ffffff|9|1|1|0|1|.05|20|.7 9 .5 0`,
  screenprint: `Gig Poster|14102e 2a2470 f0384a ffb52e fff6dc|2|1|1|0|1.05|.12|14|1 30 .75 0
Corner Shop|0a3a36 0f6f5f ff6a4a ffd34a fffbe8|5|1|1|0|1.02|.12|14|.9 24 .85 0
Newsprint|1a1a1c 3a3a3e 77777c c9c6bd faf6ea|8|1|1.1|0|1.05|.16|16|1.1 38 .8 0
Candy Stripe|7a1450 d83a86 3ab8e0 ffe04a fffdf0|1|1|1|0|1.02|.1|14|.95 27 .85 0
Blueprint|06124a 1230a0 3f7bff 9fd8ff ffffff|11|1|1|0|1.05|.12|16|1 34 .8 0
Tiger Print|120500 4a1a00 e86a10 ffb040 fff0c8|13|1|1.2|0|1.05|.14|15|1.2 21 .85 0`,
  typeset: `Green Screen|010603 05381c 0fa050 6fff9a f0fff2|1|1|1|0|1.15|.05|16|44 1 .6 0
Amber Terminal|080300 4a2200 d07a00 ffc040 fff4d0|4|1|1|0|1.15|.05|16|38 .9 .7 0
Ice Log|01050c 0a2a5c 2a78e0 8fd8ff ffffff|7|1|1.1|0|1.15|.05|18|52 1.1 .5 0
Pink Slip|0c0210 4a0f56 d83aa0 ffa0c0 fff4f0|10|1|1|0|1.15|.05|16|34 .85 .7 0
Carbon Copy|050506 242428 70707a c8c8d2 ffffff|2|1|1.2|0|1.2|.06|18|60 1 .5 0
Mixed Signal|040414 2020a0 e03a7a ff9a3a f8ffb0|12|1|1.1|0|1.12|.05|15|40 .95 .4 0`,
  oilslick: `Petrol|020612 143a8c 18a8a0 f0b040 ff5a90|1|1|1|0|1.1|.08|18|.5 2.4 .2 1
Abalone|1a3a4a 3a9a9a b0e0c0 f0b0d0 fff4e8|5|1|1|0|1.05|.06|18|.45 2 .3 1
Soap Film|3a2a8a 5a8af0 a0f0e0 ffd0e8 ffffff|8|1|1.1|0|1.02|.05|16|.5 2.2 .3 1
Black Opal|03040a 0a2a4a 10706a 8a3ad0 ff7a5a|3|1|1.2|0|1.15|.1|18|.6 2.6 .2 1
Peacock|020c18 043a6a 0a9a90 9ad03a f0f090|11|1|1|0|1.1|.08|18|.52 2.3 .2 1
Magpie|040208 2a0f5a 1f5ae0 40d0e0 f0e8ff|14|1|1.1|0|1.12|.08|17|.55 2.5 .3 1`,
  undertow: `Pacific|021026 07396a 1187b8 6cd8dc f6fffa|1|1|1|0|1.05|.08|14|2.4 3.2 1 0
Dune Sea|2a0e06 8a3a14 e0853a f8c884 fff4e0|4|1|.9|0|1.02|.12|18|1.9 2.8 1 0
Rose Tide|22061e 86205a ea5a86 ffb0a0 fff2e6|7|1|1|0|1.04|.1|15|2.2 3 1 0
Moon Swell|05060e 1c2444 4a5a94 a8b8e8 fafcff|10|1|1.1|0|1.1|.1|17|2.6 3.4 1 0
Kelp|02120e 0a4434 2a8a58 a8d070 fdffe6|2|1|1|0|1.05|.1|16|2.1 3 1 0
Grape Surf|0e0530 401a9c 8a4af0 e09aff fff4ff|13|1|1.2|0|1.05|.08|14|2.3 3.1 1 0`,
  ripple: `Sonar|000a0c 02444c 0ab0a0 a0ffd8 ffffff|1|1|1|0|1.2|.1|6|0 0 4.5 .8
Vinyl|050505 201c1c 5c5250 c8b8a8 fff8f0|4|1|.6|0|1.25|.14|8|.5 -.3 8 .55
Koi Pond|0c0402 6a1c08 f0601a ffc070 fff6e6|7|1|1.3|0|1.15|.12|7|-.5 .25 5 .7
Echo|04031a 1c1a86 5a5aff b8b0ff ffffff|2|1|1|0|1.2|.1|6|0 -.75 6 .55
Heartbeat|0c0008 6a0840 f02a78 ffa0a8 fff4ee|9|1|.9|0|1.2|.12|5|0 0 3.4 .75
Tree Ring|140a04 5a3414 b87a3a ecc88a fffaec|12|1|1.8|0|1.1|.14|9|.75 .5 7 .5`,
  tessera: `Sunrise Tiles|1a0a3a 7a1f7a f0506a ffa850 fff0b0|1|1|1|0|1.02|.05|12|22 1 -.55 .3
Pool Tiles|05305a 0a78b0 28b8d8 90ecec ffffff|4|1|1|0|1.02|.05|12|18 1.1 .3 .35
Moss Wall|0a1c0c 24561e 5a9a30 b4d85a fafee0|7|1|1|0|1.02|.06|14|28 1.2 .2 .3
Dance Floor|0a0420 4a10b0 e030c0 ff8a50 fff6a0|10|1|1.2|0|1.1|.05|8|12 1.3 0 .35
Mainframe|04060a 122440 2a5a9a 80b8e8 ffffff|2|1|1|0|1.1|.05|10|34 1.1 .35 .25
Terrazzo|6a4a3e b08a72 d8bca0 efe0cc fffaf2|13|1|1|0|1|.08|16|24 1.3 .1 .25`,
  droplet: `Morning Dew|06301e 1a7a4a 5ac87a c8f2a8 ffffff|1|1|1|0|1.08|.05|16|.23 1.2 .5 0
Gummy|4a0a3a d02a6a ff6a5a ffb870 fff6e6|4|1|1|0|1.05|.05|15|.25 1.4 .5 0
Ink Beads|02040e 0c1f5c 2a58e0 88b8ff ffffff|7|1|1.1|0|1.15|.06|16|.24 1.2 .6 0
Honey|2a1002 8a4406 e8961a ffd66a fffbe6|2|1|1|0|1.08|.05|18|.26 1.1 .45 0
Obsidian|020203 141418 44445a a8a0d8 ffffff|11|1|1|0|1.25|.06|17|.24 1.3 .8 0
Bubble Tea|3a1c5a 8a5ad8 d898f0 ffd0e0 ffffff|9|1|1.2|0|1.04|.05|15|.22 1.5 .5 0`,
};
export const slugOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-s-/g, 's-');
export const GRADIENTS: Gradient[] = (Object.entries(T) as [SceneId, string][]).flatMap(([set, rows]) => rows.split('\n').map((r) => {
  const [name, colors, seed, scale, warp, angle, light, grain, time, v] = r.split('|');
  return { id: slugOf(name), name, set, look: { colors: colors.split(' ').map((c) => `#${c}`), seed: +seed, scale: +scale, warp: +warp, angle: +angle, light: +light, grain: +grain, time: +time, v: v.split(' ').map(Number) as Look['v'] } };
}));
export const GRADIENT_MAP = new Map(GRADIENTS.map((g) => [g.id, g]));
