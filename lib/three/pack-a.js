import { sin, cos, exp, PI, TAU, clamp, ease, range, at, join, warp, soften, rrect, star, plate, strip, turn, cyl, ball, box, soft, puck, lens, tube, ring, rod, stitch, lift } from './pack-core.js';

/* Objects 1 to 10: money and work. */
export const a = {
  wallet: (k) => {
    const w = k.group('Wallet', { r: [-6, 4, 3] }), W = 2.6, H = 1.8, hinge = -W / 2, panel = rrect(W, H, .3), seam = lift(rrect(W - .26, H - .26, .2), 0);
    const back = w.group('Back half', { p: [0, 0, -.3] }); back.add('Back leather', plate(panel, .2, .09), 'clay:brown').add('Back lining', plate(rrect(W - .3, H - .22, .2), .12, .05), 'clay:brown', { p: [-.04, -.05, .12] });
    w.add('Spine', turn([[0, -H / 2 + .02], [.36, -H / 2 + .02, .16], [.36, H / 2 - .02, .16], [0, H / 2 - .02]]), 'clay:brown', { p: [hinge + .3, 0, -.05], s: [1, 1, .98] });
    const inner = w.group('Contents', { p: [0, 0, -.1], r: [0, -3, 0] }), note = (g, name, y, r, z) => { const n = g.group(name, { p: [.02, y, z], r: [0, 0, r] }); n.add('Note paper', plate(rrect(2.1, 1.2, .08), .06, .025), 'green').add('Note frame', tube(lift(rrect(1.86, .96, .06), .03), .02, { closed: true, sides: 16, seg: 160 }), 'green').add('Note medallion', cyl(.27, .05, .02), 'white', { p: [0, .12, .03], r: [90, 0, 0], s: [1.15, 1, 1] }); };
    note(inner, 'Banknote back', .63, 4, -.04); note(inner, 'Banknote front', .47, -3, .04);
    inner.group('Card', { p: [.28, .42, .13], r: [0, 0, -7] }).add('Blue card', plate(rrect(1.5, 1, .13), .07, .03), 'blue').add('Card stripe', plate(rrect(1.02, .09, .04), .03, .012), 'white', { p: [0, .33, .035] });
    const front = w.group('Front half', { p: [hinge, 0, .16], r: [0, -8, 0] }); front.add('Front leather', plate(panel, .22, .1), 'clay:brown', { p: [W / 2, 0, 0] }).add('Front stitching', stitch(seam, 54, .085, .021), 'clay:white', { p: [W / 2, 0, .112] });
    const strap = front.group('Strap', { p: [W, -.02, 0] }); strap.add('Strap leather', at(strip([[.02, -.42], [.13, -.34], [.17, -.12], [.13, .1], [0, .18], [-.3, .185], [-.72, .185]], .13, .62, .05), { r: [90, 0, 0] }), 'clay:brown').add('Snap rim', cyl(.2, .1, .045), 'metal:gold', { p: [-.5, 0, .26], r: [90, 0, 0] }).add('Snap button', ball(.13, .13, .07), 'metal:gold', { p: [-.5, 0, .31] });
  },
  'credit-cards': (k) => {
    const card = (g, name, color, w) => { const c = g.group(name, w); c.add(`${name} body`, plate(rrect(2.7, 1.72, .24), .17, .07, [], 10), color); return c; }, w = k.group('Credit cards', { r: [-8, 0, 0] });
    const b = card(w, 'Back card', 'purple', { p: [.14, .3, -.17], r: [0, 0, 11] }); b.add('Back stripe', plate(rrect(2.2, .2, .08), .05, .02), 'white', { p: [0, .5, .08] });
    const f = card(w, 'Front card', 'blue', { p: [0, -.1, 0], r: [0, 0, -4] }), chip = f.group('Chip', { p: [-.82, .22, .09] }); chip.add('Chip plate', plate(rrect(.52, .42, .1), .09, .035), 'metal:gold');
    chip.add('Chip contacts', join([tube(lift(rrect(.2, .2, .05), .045), .014, { closed: true, sides: 16, seg: 64 }), ...[[-.25, .1, 0], [.1, .25, 0], [0, 0, 1]].flatMap(([p, q, v]) => v ? [rod([0, .1, .045], [0, .2, .045], .014), rod([0, -.1, .045], [0, -.2, .045], .014)] : [rod([p, .06, .045], [q, .06, .045], .014), rod([p, -.06, .045], [q, -.06, .045], .014)])]), 'metal:gold');
    f.add('Contactless waves', join([.13, .25, .37].map((r) => ring(r, .032, { from: -42, arc: 84, sides: 24, seg: 64 }))), 'white', { p: [.62, .26, .085] });
    f.add('Number bars', join(range(4, (i) => at(plate(rrect(.44, .13, .06), .07, .028), { p: [-.84 + i * .56, -.22, 0] }))), 'white', { p: [0, 0, .09] }).add('Name bar', plate(rrect(.95, .1, .048), .07, .028), 'white', { p: [-.585, -.56, .09] });
    f.add('Date bar', plate(rrect(.44, .1, .048), .07, .028), 'white', { p: [.84, -.56, .09] });
  },
  'piggy-bank': (k) => {
    const g = k.group('Pig', { r: [0, -24, 0] }), skin = 'pink'; g.add('Body', ball(1.3, 1.1, 1.08), skin);
    g.add('Snout', cyl(.4, .42, .13), skin, { p: [1.3, -.08, 0], r: [0, 0, -90] }).add('Nostrils', join([-.13, .13].map((z) => at(ball(.04, .1, .062), { p: [1.505, -.07, z] }))), 'charcoal');
    g.add('Eyes', join([-1, 1].map((s) => at(ball(.095, .12, .095), { p: [1.02, .4, s * .52] }))), 'charcoal').add('Eye lights', join([-1, 1].map((s) => at(ball(.03), { p: [1.095, .45, s * .53 + .03] }))), 'white');
    const ear = warp(puck((t) => .36 * (1 + .42 * exp(-(((t - PI / 2) / .55) ** 2))), .13, { edge: .3 }), (x, y, z) => [x * (1 - .25 * ease(0, .5, y)), y, z + .35 * y * y - .3 * x * x]); for (const s of [-1, 1]) g.add(s < 0 ? 'Right ear' : 'Left ear', ear.clone(), skin, { p: [.6, .92, s * .56], r: [s * 24, 62, s * -6] });
    g.add('Legs', join([[.68, .5], [.68, -.5], [-.66, .5], [-.66, -.5]].map(([x, z]) => at(turn([[0, -.32], [.27, -.32, .09], [.3, .3], [0, .3]]), { p: [x, -.95, z] }))), skin);
    g.add('Curly tail', tube((t) => { const q = t * TAU * 1.6; return [-1.22 - t * .42, .16 + sin(q) * .15 * (1 - t * .25) + t * .12, cos(q) * .15 * (1 - t * .25) - .06]; }, .062, { seg: 128, taper: (t) => 1 - t * .35 }), skin);
    g.add('Slot rim', plate(rrect(1.02, .34, .16), .13, .055), skin, { p: [-.05, 1.08, 0], r: [-90, 0, 0] }).add('Slot', plate(rrect(.82, .15, .07), .1, .03), 'charcoal', { p: [-.05, 1.11, 0], r: [-90, 0, 0] });
    const coin = g.group('Coin', { p: [-.05, 1.33, 0], r: [0, 0, 12] }); coin.add('Coin disc', turn([[0, -.05], [.3, -.05, .02], [.32, -.075, .02], [.4, -.075, .03], [.4, .075, .03], [.32, .075, .02], [.3, .05, .02], [0, .05]]), 'metal:gold', { r: [90, 0, 0] }).add('Coin star', plate(star(5, .19, .09, .025), .15, .03), 'metal:gold');
  },
  briefcase: (k) => {
    const g = k.group('Briefcase', { r: [0, 0, 0] }), W = 2.9, H = 1.95, D = .95; g.add('Case', box(W, H, D, .24), 'charcoal').add('Lid seam', tube(lift(rrect(W + .015, H + .015, .24), 0), .035, { closed: true, seg: 200 }), 'metal:gold');
    for (const s of [1, -1]) g.add(s > 0 ? 'Front stitching' : 'Back stitching', stitch(lift(rrect(W - .38, H - .38, .16), 0), 66, .08, .019), 'clay:white', { p: [0, 0, s * (D / 2 + .002)] });
    const wrap = strip([[-D / 2 - .035, -.42], [-D / 2 - .035, 0], [-D / 2 - .03, H / 2 - .24], [-D / 2 + .1, H / 2 - .02], [-D / 2 + .3, H / 2 + .04], [0, H / 2 + .04], [D / 2 - .3, H / 2 + .04], [D / 2 - .1, H / 2 - .02], [D / 2 + .03, H / 2 - .24], [D / 2 + .035, 0], [D / 2 + .035, -.42]], .1, .36, .04);
    for (const s of [-1, 1]) {
      const p = g.group(s < 0 ? 'Left strap' : 'Right strap', { p: [s * .85, 0, 0] }); p.add('Leather strap', wrap.clone(), 'clay:brown', { r: [0, -90, 0] }).add('Strap stitching', join([-.125, .125].map((x) => at(stitch([[0, .62, 0], [0, -.4, 0]], 9, .07, .016, false), { p: [x, 0, D / 2 + .088] }))), 'clay:white');
      const b = p.group('Clasp', { p: [0, -.12, D / 2 + .1] }); b.add('Clasp frame', plate(rrect(.52, .4, .1), .11, .045, [rrect(.3, .2, .05).reverse()]), 'metal:gold').add('Clasp pin', rod([0, -.14, .05], [0, .15, .05], .035), 'metal:gold');
    }
    const lock = g.group('Lock', { p: [0, .42, D / 2 + .02] }); lock.add('Lock plate', plate(rrect(.46, .34, .1), .12, .045), 'metal:gold').add('Lock button', cyl(.085, .08, .03), 'metal:gold', { p: [0, 0, .08], r: [90, 0, 0] });
    const h = g.group('Handle', { p: [0, H / 2, 0] }); h.add('Handle grip', tube([[-.52, .06, 0], [-.5, .3, 0], [-.34, .46, 0], [0, .5, 0], [.34, .46, 0], [.5, .3, 0], [.52, .06, 0]], .115, { taper: (t) => .82 + .32 * sin(PI * t) }), 'clay:brown').add('Handle mounts', join([-.52, .52].map((x) => at(cyl(.19, .16, .05), { p: [x, .05, 0] }))), 'metal:gold');
  },
  'growth-chart': (k) => {
    const g = k.group('Growth chart'), top = (x) => .62 + .19 * (x + 1.2) + .235 * (x + 1.2) ** 2, X = [-1.14, -.38, .38, 1.14], C = ['blue', 'green', 'yellow', 'red']; g.add('Base', box(3.35, .3, 1.25, .13), 'white', { p: [0, -.15, 0] });
    X.forEach((x, i) => { const h = top(x) + .02; g.add(`Bar ${i + 1}`, box(.58, h + .1, .72, .13), C[i], { p: [x, h / 2 - .05, 0] }); });
    // The arrow rests on the bars, so nothing hangs in the air.
    const line = range(60, (i) => { const x = -1.5 + i / 59 * 2.92; return [x, top(x) + .16 + .1 * ease(.9, 1.42, x)]; }), e = line[59], d = line[56], t = Math.atan2(e[1] - d[1], e[0] - d[0]); const w = g.group('Arrow', { p: [0, 0, 0] }); w.add('Arrow shaft', strip(line, .24, .34, .09), 'green').add('Arrow head', plate(soften([[-.12, -.4], [.56, 0], [-.12, .4]], .11), .42, .12), 'green', { p: [e[0], e[1], 0], r: [0, 0, t * 180 / PI] });
  },
  safe: (k) => {
    const g = k.group('Safe', { r: [0, -4, 0] }), S = 2.4, D = 1.9; g.add('Shell', plate(rrect(S, S, .26), D, .09, [rrect(S - .5, S - .5, .12).reverse()]), 'grey').add('Back wall', plate(rrect(S - .3, S - .3, .15), .16, .04), 'charcoal', { p: [0, 0, -D / 2 + .14] }).add('Lining', plate(rrect(S - .44, S - .44, .13), D - .3, .03, [rrect(S - .56, S - .56, .1).reverse()]), 'charcoal', { p: [0, 0, 0] });
    g.add('Front frame', plate(rrect(S - .34, S - .34, .17), .08, .03, [rrect(S - .52, S - .52, .11).reverse()]), 'metal:grey', { p: [0, 0, D / 2 + .01] }).add('Feet', join([[-.85, .6], [.85, .6], [-.85, -.6], [.85, -.6]].map(([x, z]) => at(cyl(.2, .2, .06, .24), { p: [x, -S / 2 - .06, z] }))), 'charcoal');
    const bar = warp(soft(.66, .24, .98, .05, 4, 4, 4), (x, y, z) => [x * (1 - .55 * y), y, z * (1 - .22 * y)]); g.add('Gold bars', join([[-.63, 0], [.02, 0], [-.3, 1]].map(([x, r]) => at(bar, { p: [x, -S / 2 + .39 + r * .235, .4], r: [0, r * 4, 0] }))), 'metal:gold');
    g.add('Hinges', join([-.62, .62].flatMap((y) => [at(cyl(.13, .5, .05), { p: [S / 2 + .06, y, D / 2 + .09] }), at(cyl(.15, .1, .04), { p: [S / 2 + .06, y, D / 2 + .09] })])), 'metal:grey');
    const d = g.group('Door', { p: [S / 2 + .06, 0, D / 2 + .09], r: [0, 107, 0] }), c = -S / 2 + .02; d.add('Door slab', plate(rrect(S - .16, S - .1, .22), .3, .09), 'grey', { p: [c, 0, .03] }).add('Door panel', plate(rrect(S - .62, S - .58, .14), .08, .03), 'grey', { p: [c, 0, .2] }).add('Door plug', plate(rrect(S - .6, S - .6, .12), .16, .05), 'charcoal', { p: [c, 0, -.16] });
    d.add('Bolts', join([-.5, 0, .5].map((y) => at(cyl(.085, .3, .03), { p: [c - 1.06, y, 0], r: [0, 0, 90] }))), 'metal:grey');
    const w = d.group('Dial', { p: [c, 0, .24] }); w.add('Dial plate', cyl(.62, .1, .04), 'charcoal', { r: [90, 0, 0] }).add('Dial ring', ring(.46, .07), 'metal:gold', { p: [0, 0, .24] }).add('Dial spokes', join(range(5, (i) => { const t = PI / 2 + i / 5 * TAU; return rod([0, 0, .22], [cos(t) * .46, sin(t) * .46, .24], .055, .02); })), 'metal:gold').add('Dial hub', turn([[0, 0], [.17, 0], [.17, .3, .06], [0, .34]]), 'metal:gold', { r: [90, 0, 0] });
  },
  target: (k) => {
    const g = k.group('Target', { r: [-9, 0, 0] }), R = [1.35, 1.08, .81, .54, .27]; g.add('Backing', cyl(R[0], .24, .09, R[0], 128), 'red', { r: [90, 0, 0] });
    R.slice(1).forEach((r, i) => g.add(i === 3 ? 'Bullseye' : `Ring ${i + 1}`, turn([[0, 0], [r, 0], [r, .17 + i * .055, .045], [0, .17 + i * .055]], { seg: 128 }), i % 2 ? 'red' : 'white', { r: [90, 0, 0] })); g.add('Rim', ring(R[0] - .07, .075), 'red', { p: [0, 0, .11] });
    const s = g.group('Wooden stand'); s.add('Front legs', join([-1, 1].map((q) => rod([q * .5, -.95, -.12], [q * .92, -1.72, .2], .12, .06))), 'clay:sand').add('Back leg', rod([0, -.5, -.16], [0, -1.68, -.85], .12, .06), 'clay:sand').add('Stand bar', rod([-.86, -1.42, .06], [.86, -1.42, .06], .09, .05), 'clay:sand').add('Stand brace', rod([0, -1.42, .06], [0, -1.36, -.66], .07, .04), 'clay:sand');
    const d = g.group('Dart', { p: [0, 0, .33], r: [-20, -32, 0], s: 1.15 }); d.add('Dart point', turn([[0, -.06], [.03, .04], [.055, .3], [0, .3]]), 'metal:white', { r: [90, 0, 0] }).add('Dart barrel', turn([[0, .26], [.075, .28, .02], [.1, .42, .05], [.1, .8, .05], [.06, .92, .02], [0, .92]]), 'metal:white', { r: [90, 0, 0] }).add('Barrel grips', join(range(4, (i) => at(ring(.1, .018, { sides: 16 }), { p: [0, 0, .46 + i * .09] }))), 'metal:white').add('Dart shaft', rod([0, 0, .9], [0, 0, 1.5], .045), 'blue');
    const fin = plate(soften([[.02, 0], [.36, .2], [.38, .6], [.02, .48]], .07), .06, .026); d.add('Feathers', join(range(4, (i) => at(at(fin, { r: [90, 0, 0] }), { p: [0, 0, 1.16], r: [0, 0, 45 + i * 90] }))), 'blue').add('Dart tail', ball(.06), 'blue', { p: [0, 0, 1.52] });
  },
  'shopping-bag': (k) => {
    const g = k.group('Shopping bag'), W = 1.95, D = .95, H = 2.2, wall = (w, d, i) => soften([[-w / 2, d / 2, .05], [w / 2, d / 2, .05], [w / 2 - .02, d / 4], [w / 2 - .2 + i, 0, .05], [w / 2 - .02, -d / 4], [w / 2, -d / 2, .05], [-w / 2, -d / 2, .05], [-w / 2 + .02, -d / 4], [-w / 2 + .2 - i, 0, .05], [-w / 2 + .02, d / 4]].reverse());
    const flare = (q) => warp(q, (x, y, z) => { const t = clamp(y / H + .5); return [x * (1 - .05 * (1 - t)), y, z * (1 + .1 * (1 - t))]; }), body = at(plate(wall(W, D, .01), H, .03, [wall(W - .1, D - .1, .02).reverse()]), { r: [-90, 0, 0] });
    g.add('Paper bag', flare(body), 'clay:green').add('Bag lining', flare(at(plate(wall(W - .09, D - .09, .02), H - .12, .02, [wall(W - .15, D - .15, .03)]), { p: [0, .03, 0], r: [-90, 0, 0] })), 'clay:lime').add('Bag floor', flare(at(plate(wall(W - .04, D - .04, .01), .1, .03), { p: [0, -H / 2 + .06, 0], r: [-90, 0, 0] })), 'clay:green').add('Top fold', at(plate(wall(W + .05, D + .05, .01), .3, .03, [wall(W - .06, D - .06, .02).reverse()]), { p: [0, H / 2 - .16, 0], r: [-90, 0, 0] }), 'clay:green');
    for (const s of [1, -1]) { const h = g.group(s > 0 ? 'Front handle' : 'Back handle', { p: [0, H / 2 - .17, s * (D / 2 + .025)] }); h.add('Rope', tube([[-.42, -.03, s * -.02], [-.42, .02, s * .07], [-.4, .3, s * .04], [-.27, .64, 0], [0, .78, 0], [.27, .64, 0], [.4, .3, s * .04], [.42, .02, s * .07], [.42, -.03, s * -.02]], .06), 'clay:white').add('Eyelets', join([-.42, .42].map((x) => at(ring(.105, .04), { p: [x, 0, s * .015] }))), 'metal:grey'); }
    const l = g.group('Leaf', { p: [0, -.3, D / 2 + .045], r: [3, 0, -34] }); l.add('Leaf blade', warp(puck(lens(.68, .34), .16, { edge: .22, dome: .5 }), (x, y, z) => [x, y + .1 * x * x, z]), 'lime').add('Leaf rib', tube([[-.8, .02, .02], [-.55, .02, .075], [0, 0, .145], [.45, .02, .08]], .026, { taper: (t) => 1.25 - t * .8, sides: 24 }), 'green').add('Leaf veins', join([-.24, 0, .22].flatMap((x) => [-1, 1].map((s) => tube([[x, .01, .125], [x + .1, s * .1, .115], [x + .17, s * .18, .075]], .015, { sides: 16 })))), 'green');
  },
  trophy: (k) => {
    const g = k.group('Trophy'); g.add('Cup', turn([[0, -.1], [.2, -.1, .05], [.17, .22, .1], [.3, .42, .2], [.72, .72, .3], [.92, 1.3, .3], [.98, 1.78], [1.08, 1.8, .035], [1.08, 1.94, .05], [.93, 1.94, .035], [.86, 1.3, .3], [.62, .82, .3], [0, .62]], { seg: 128 }), 'metal:gold').add('Stem collar', turn([[0, -.42], [.56, -.42, .05], [.52, -.3, .06], [.24, -.1, .12], [.24, .02, .05], [0, .02]]), 'metal:gold').add('Knop', ball(.26, .13, .26), 'metal:gold', { p: [0, .1, 0] });
    for (const s of [-1, 1]) g.add(s < 0 ? 'Left handle' : 'Right handle', tube([[s * .9, 1.6, 0], [s * 1.22, 1.72, 0], [s * 1.52, 1.52, 0], [s * 1.5, 1.14, 0], [s * 1.2, .84, 0], [s * .72, .78, 0]], .1, { taper: (t) => 1.05 - .3 * t }), 'metal:gold');
    g.add('Star', plate(star(5, .42, .2, .05), .2, .07), 'yellow', { p: [0, 1.28, .93], r: [-11, 0, 0] }); g.add('Base top', box(1.3, .22, 1.3, .08), 'charcoal', { p: [0, -.5, 0] }).add('Base', box(1.62, .52, 1.62, .12), 'charcoal', { p: [0, -.84, 0] }).add('Base foot', box(1.84, .2, 1.84, .08), 'charcoal', { p: [0, -1.14, 0] }).add('Plate', plate(rrect(.96, .3, .07), .07, .028), 'metal:gold', { p: [0, -.84, .82] });
  },
  calculator: (k) => {
    const g = k.group('Calculator', { r: [-16, 0, 0] }); g.add('Body', box(2.15, 2.95, .5, .2), 'blue').add('Face', plate(rrect(1.93, 2.72, .2), .1, .04), 'blue', { p: [0, 0, .24] });
    const s = g.group('Screen', { p: [0, 1.0, .32], r: [15, 0, 0] }); s.add('Screen housing', box(1.8, .64, .34, .11), 'blue').add('Screen glass', plate(rrect(1.6, .46, .08), .08, .03), 'charcoal', { p: [0, 0, .16] }).add('Screen bar', plate(rrect(.42, .1, .045), .03, .012), 'white', { p: [.5, -.06, .2] });
    const key = warp(soft(.38, .36, .24, .1, 6, 6, 4), (x, y, z) => [x, y, z + (z > 0 ? .05 * (1 - (x * x + y * y) * 8) : 0)]), at4 = (c, r) => [-.66 + c * .44, .46 - r * .43, .34]; g.add('Keys', join(range(16, (i) => i).filter((i) => i !== 11 && i !== 15).map((i) => at(key, { p: at4(i % 4, i / 4 | 0) }))), 'white').add('Tall key', warp(soft(.38, .79, .24, .1, 6, 12, 4), (x, y, z) => [x, y, z + (z > 0 ? .05 * (1 - x * x * 8 - y * y * 1.8) : 0)]), 'orange', { p: [.66, -.615, .34] });
  },
};
