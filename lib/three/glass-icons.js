/** Fifty objects of one family. Each entry only describes its forms; see glass-core.js for the look. */
import { abs, arc, bake2, ball, bend, both, box, circle, clamp, cord, cos, cut, cut2, cyl, disc, egg, grow, grow2, hoop, lathe, len, line, max, melt, min, or, or2, PI, poly, put, put2, rad, rect, rod, sin, slab, smin, smooth, sor2, spline, star, tube, turn, twin } from './glass-core.js';

/* ---------- emblems, about one unit high ---------- */
const W = .085;
const E = {
  dollar: bake2(or2(line(spline([[.25, .22], [.13, .33], [-.06, .345], [-.235, .25], [-.21, .075], [0, 0], [.22, -.085], [.245, -.26], [.06, -.35], [-.14, -.33], [-.26, -.21]]), W), line([[0, .36], [0, .5]], W * .92), line([[0, -.36], [0, -.5]], W * .92))),
  star: star(5, .56, .3, .1), spark: bake2(poly(Array.from({ length: 72 }, (_, i) => { const a = rad(i * 5), p = (v) => Math.sign(v) * abs(v) ** 3.6 * .5; return [p(cos(a)), p(sin(a))]; }), .045)),
  check: line([[-.34, -.02], [-.1, -.27], [.36, .24]], .115), plus: or2(line([[-.32, 0], [.32, 0]], .115), line([[0, -.32], [0, .32]], .115)), play: poly([[-.2, .27], [-.2, -.27], [.28, 0]], .13),
  heart: bake2(poly(spline([[0, -.36], [-.24, -.16], [-.4, .06], [-.36, .27], [-.17, .32], [0, .17], [.17, .32], [.36, .27], [.4, .06], [.24, -.16]], true), .05)),
  bolt: poly([[.1, .42], [-.27, -.07], [-.03, -.07], [-.1, -.42], [.27, .09], [.03, .09]], .06),
  A: or2(line([[-.3, -.38], [0, .38], [.3, -.38]], W), line([[-.19, -.13], [.19, -.13]], W * .95)),
  // The Bengali letter o (অ): top bar, stem, hook and the slanting join.
  O: bake2(or2(line([[-.5, .4], [.5, .4]], .066), line([[.38, .4], [.38, -.31]], .068), line(spline([[-.44, .2], [-.36, .0], [-.22, -.17], [-.03, -.225], [.13, -.165], [.19, -.02], [.13, .13], [0, .185], [-.12, .125], [-.13, .02]]), .066), line(spline([[-.17, .38], [-.1, .31], [-.07, .2]]), .055), line(spline([[.17, -.14], [.28, -.21], [.37, -.31]]), .06))),
  // A coin seen from the front: a rim, a face and a short bar.
  coin: circle(.5),
  percent: or2(line([[-.24, -.36], [.24, .36]], .075), cut2(circle(.19, -.29, .23), circle(.07, -.29, .23)), cut2(circle(.19, .29, -.23), circle(.07, .29, -.23))),
  bookmark: poly([[-.13, .5], [.13, .5], [.13, -.44], [0, -.3], [-.13, -.44]], .05), pin: cut2(bake2(poly([...arc(0, .13, .3, -28, 208, 26), [0, -.5]], .05)), circle(.135, 0, .13), .02),
  wave: or2(...[.13, .3, .44, .3, .13].map((h, i) => line([[(i - 2) * .185, -h], [(i - 2) * .185, h]], .062))),
  note: bake2(or2(put2({ d: (x, y) => len(x / 1.3, y) - .155, b: [-.21, -.16, .21, .16] }, -.13, -.32, 1, 24), line([[.05, -.28], [.05, .4]], .062), line(spline([[.05, .4], [.14, .22], [.32, .1], [.33, -.1]]), .066))),
  star4: star(4, .6, .25, .09), angle: or2(line([[-.2, .3], [-.5, 0], [-.2, -.3]], .1), line([[.2, .3], [.5, 0], [.2, -.3]], .1)),
  crown: or2(poly([[-.34, -.24], [-.4, .14], [-.18, -.02], [0, .24], [.18, -.02], [.4, .14], [.34, -.24]], .06), circle(.085, -.42, .2), circle(.085, 0, .33), circle(.085, .42, .2)),
  bull: or2(cut2(circle(.62), circle(.45), .02), circle(.23)), gem: poly([[0, .3], [.2, 0], [0, -.3], [-.2, 0]], .08), person: or2(circle(.235, 0, .2), poly([...arc(0, -.44, .37, 0, 180, 24)], .06)),
  keyhole: or2(circle(.16, 0, .12), poly([[-.05, .05], [.05, .05], [.11, -.28], [-.11, -.28]], .04)), smile: line(arc(0, .16, .36, 208, 332), .075),
};
/** A white coin with the same star face as the coins icon. */
const coin = (k, on, x, y, s) => { k.mark(E.coin, on, { x, y, s, t: .15 }); k.mark(ring2(.4, .06), on, { x, y, s, lift: .125, t: .08, e: .035, kind: 'trim', face: true }); k.mark(E.star, on, { x, y, s: s * .5, lift: .125, t: .08, e: .035, kind: 'trim', face: true }); };
const ring2 = (r, w) => cut2(circle(r + w / 2), circle(r - w / 2));
const dots = (gap, r) => or2(circle(r, -gap, 0), circle(r), circle(r, gap, 0));
const wedge = (r, a0, a1, e) => bake2(poly([[0, 0], ...arc(0, 0, r - e, a0, a1, 48)], e));

export const BUILD = {
  /* ---------- finance ---------- */
  'money-bag': (k) => {
    const sack = melt(.34, egg(.98, .84, .8, 0, -.42), egg(.6, .62, .54, 0, .1), rod([0, .3, 0], [0, .62, 0], .4, .27));
    const pleat = bend((x, y, z) => sack.d(x, y, z) + .022 * cos(Math.atan2(x, z) * 11) * smooth(-.25, .55, y), sack.b);
    k.body(pleat); const flare = (y) => .27 + .36 * smooth(.62, 1.2, y) + .05 * (y - .62), wave = (a) => .5 + .5 * cos(a * 8 + .4);
    // The ruffle: a thin skirt that opens upward and swings in and out.
    const lip = Array.from({ length: 160 }, (_, i) => { const q = (i / 160) * PI * 2, r = flare(1.18) + .075 * (wave(q) - .5); return [sin(q) * r, 1.17 + .07 * wave(q), cos(q) * r]; });
    k.body(bend((x, y, z) => { const a = Math.atan2(x, z), t = smooth(.66, 1.17, y), r = len(x, z) - flare(y) - .075 * (wave(a) - .5) * t, up = y - (1.17 + .07 * wave(a) * t); return max(abs(r) * .86 - .035, up * .9, .6 - y); }, [-.78, .58, -.78, .78, 1.27, .78]), { grain: .8 });
    k.trim(tube(lip, .055, true), { grain: .8 }); k.trim(hoop(.335, .1, 'y', 0, .67, 0)); k.mark(E.dollar, pleat, { y: -.32, s: .95 });
  },
  wallet: (k) => {
    k.body(slab(rect(2.02, 1.42, .3, 0, .08), .32, .15, -.14)); k.body(slab(rect(2.06, 1.26, .3, 0, -.08), .32, .15, .14, .06, .4)); k.trim(cord(rect(1.98, 1.38, .28, 0, .08), .05, -.02));
    const s = k.trim(box(1, .58, .3, .15, .7, -.06, .32)); k.mark(circle(.19), s, { x: .5, y: -.06, t: .18, e: .08 });
  },
  coins: (k) => {
    for (const [x, y, z] of [[-.2, -.72, -.25], [-.12, -.36, -.3], [-.26, 0, -.24]]) { k.body(cyl(.86, .33, .1, x, y, z), { span: [-1.35, .3] }); k.trim(hoop(.8, .05, 'y', x, y + .155, z)); k.trim(hoop(.8, .05, 'y', x, y - .155, z)); }
    const c = put(turn(disc(.62, .26, .1), -8), .5, -.27, .86); k.body(c, { span: [-1.05, .42] }); k.trim(put(turn(hoop(.56, .075, 'z', 0, 0, .09), -8), .5, -.27, .86)); k.mark(E.star, c, { x: .5, y: -.27, s: .62 });
  },
  'credit-card': (k) => {
    const q = (f) => turn(f, -4, -14, 11), c = rect(2.3, 1.5, .26), b = k.body(q(slab(c, .22, .1, 0, .03))); k.trim(q(cord(c, .06))); k.trim(q(slab(rect(2.24, .24, .03, 0, .4), .16, .035, .1)));
    const p = (x, y) => [x * cos(rad(11)) * .97 - y * sin(rad(11)), x * sin(rad(11)) + y * cos(rad(11))], at = (f, x, y, o) => { const [a, e] = p(x, y); return k.mark(f, b, { x: a, y: e, a: 11, ...o }); };
    at(rect(.48, .38, .12), -.68, -.03, { t: .2 }); at(line([[-.28, 0], [.28, 0]], .06), -.6, -.47, {}); at(line([[-.2, 0], [.2, 0]], .06), .16, -.47, {});
  },
  'piggy-bank': (k) => {
    const torso = egg(1, .78, .74), head = melt(.2, torso, egg(.46, .46, .46, -.74, .1, .14)), b = k.body(melt(.12, head, ...[[-.48, .34], [.5, .34], [-.4, -.34], [.44, -.34]].map(([x, z]) => rod([x, -.5, z], [x, -.88, z], .21, .2))));
    k.trim(egg(.16, .24, .24, -1.18, .05, .22)); k.body(or(put(turn(egg(.2, .26, .1), 10, 20, 24), -.72, .6, .42), put(turn(egg(.18, .24, .1), 0, 0, -14), -.36, .74, .02)), { tone: 1 }); k.trim(egg(.075, .1, .06, -.82, .27, .53));
    k.trim(tube(spline([[.96, .12, 0], [1.1, .16, .02], [1.23, .27, .04], [1.24, .41, .05], [1.13, .46, .06], [1.05, .38, .08], [1.09, .27, .1], [1.21, .24, .12]]), .045)); k.trim(box(.52, .1, .2, .05, .12, .77, 0));
    coin(k, b, .22, -.02, .84);
  },
  bank: (k) => {
    k.body(box(2.2, .2, 1.2, .08, 0, -1.02)); k.trim(box(1.98, .14, 1.04, .06, 0, -.86)); k.body(box(1.5, 1, .4, .05, 0, -.3, -.24), { tone: .7 });
    for (const x of [-.76, -.255, .255, .76]) { k.body(cyl(.155, .92, .03, x, -.3, .22)); k.trim(or(cyl(.205, .1, .045, x, -.74, .22), cyl(.205, .1, .045, x, .14, .22))); }
    k.trim(box(2.06, .18, 1.1, .08, 0, .29)); const t = poly([[-.88, .5], [.88, .5], [0, 1.1]], .1), p = k.body(slab(t, .86, .12)); k.trim(cord(t, .05, .34)); coin(k, p, 0, .7, .48);
  },
  receipt: (k) => {
    const n = 5, w = 1.5 / n, o = bake2(sor2(.03, rect(1.5, 1.86, .06, 0, .1), ...Array.from({ length: n }, (_, i) => circle(w / 2 + .012, (i - 2) * w, -.82)))), s = slab(o, .2, .09), b = k.body(bend((x, y, z) => s.d(x, y, z - .07 * sin(y * 2.4 + .6)), [s.b[0], s.b[1], -.2, s.b[3], s.b[4], .2]));
    k.trim(rod([-.76, 1.04, .02], [.76, 1.04, .02], .115)); k.mark(E.check, b, { y: .32, s: 1.1 }); k.mark(or2(line([[-.44, 0], [.44, 0]], .045), line([[-.44, -.22], [.12, -.22]], .045)), b, { y: -.32, kind: 'trim', lift: .02 });
  },
  safe: (k) => {
    k.trim(or(...[[-.62, .3], [.62, .3], [-.62, -.3], [.62, -.3]].map(([x, z]) => cyl(.17, .3, .08, x, -.92, z)))); k.body(box(1.96, 1.76, 1.1, .3)); k.body(slab(rect(1.46, 1.28, .24), .2, .08, .56), { span: [-1, .75] }); k.trim(cord(rect(1.5, 1.32, .26), .06, .57));
    k.trim(or(rod([-.8, .24, .62], [-.8, .42, .62], .075), rod([-.8, -.24, .62], [-.8, -.42, .62], .075))); k.white(disc(.4, .2, .08, .02, 0, .74)); k.trim(hoop(.27, .035, 'z', .02, 0, .84), { face: true }); k.trim(or(rod([.02, 0, .85], [.02, .17, .85], .045), disc(.09, .12, .05, .02, 0, .87)), { face: true });
  },
  'bar-chart': (k) => { k.trim(box(2.4, .18, .74, .08, 0, -1.08)); [.6, .98, 1.32, 2.06].forEach((h, i) => k.body(box(.5, h, .5, .15, -.9 + i * .6, -1.02 + h / 2))); k.mark(E.star, .25, { x: .9, y: .42, s: .7, t: .2, e: .07 }); },
  'pie-chart': (k) => { const m = k.body(slab(wedge(1, 90, 360, .1), .44, .15, 0, .04, .3)); k.trim(put(slab(wedge(.94, 0, 90, .1), .44, .15, 0, .04, .3), .14, .14, .06)); k.trim(cord(wedge(.985, 90, 360, .1), .05)); k.mark(E.percent, m, { x: -.24, y: -.24, s: .92 }); },

  /* ---------- language and learning ---------- */
  book: (k) => {
    const q = (f) => put(turn(f, -34), 0, 0, 0), c = (x) => .26 * sin(PI * clamp(abs(x) / 1.16, 0, 1) ** .8), leaf = (o, z0, t, m, e) => bend((x, y, z) => { const u = o.d(x, y) + e, v = abs(z - z0 - c(x) * m) - t + e; return (min(max(u, v), 0) + len(max(u, 0), max(v, 0)) - e) * .85; }, [o.b[0], o.b[1], z0 - t, o.b[2], o.b[3], z0 + t + .26 * m]);
    k.trim(q(leaf(rect(2.42, 1.72, .18), -.2, .07, .75, .06))); const p = k.body(q(leaf(rect(2.2, 1.52, .1), 0, .16, 1, .07))); 
    k.mark(E.bookmark, p, { x: .55, y: .12, s: 1, t: .12, e: .045 });
  },
  'speech-bubble': (k) => { const o = bake2(sor2(.12, rect(2.1, 1.46, .55, 0, .12), poly([[-.62, -.4], [-.16, -.5], [-.66, -.92]], .09))), b = k.body(slab(o, .5, .24, 0, .1, .45)); k.trim(cord(grow2(o, -.005), .06, 0)); k.mark(dots(.5, .165), b, { y: .13, t: .24, e: .11, lift: .06 }); },
  'chat-bubbles': (k) => {
    const a = bake2(sor2(.1, rect(1.5, 1.16, .44), poly([[-.42, -.4], [-.08, -.45], [-.5, -.78]], .07))), b = bake2(sor2(.1, rect(1.4, 1.08, .42), poly([[.4, -.36], [.08, -.42], [.5, -.72]], .07)));
    const p = k.body(put(slab(a, .4, .19, 0, .08, .4), -.38, .42, -.2)), q = k.body(put(slab(b, .4, .19, 0, .08, .4), .42, -.42, .32), { span: [-1.15, .3] }); k.trim(put(cord(a, .048), -.38, .42, -.2)); k.trim(put(cord(b, .048), .42, -.42, .32)); k.mark(E.A, p, { x: -.52, y: .5, s: .74 }); k.mark(E.O, q, { x: .42, y: -.42, s: .84, e: .04 });
  },
  globe: (k) => {
    const s = k.body(ball(.82, 0, .2, 0)), at = (a, e, r) => { const c = cos(rad(e)); return ball(r, sin(rad(a)) * c * .82, .2 + sin(rad(e)) * .82, cos(rad(a)) * c * .82); };
    k.body(both(ball(.86, 0, .2, 0), melt(.14, at(-46, 34, .26), at(-30, 48, .22), at(-58, 12, .2), at(-44, -14, .15), at(48, 40, .24), at(62, 18, .22), at(56, -20, .19), at(20, -52, .2), at(-10, -60, .14)), .05), { tone: .97 });
    k.trim(tube(arc(0, .2, 1.02, 78, -100, 40).map(([x, y]) => [x, y, 0]), .065)); k.trim(or(rod([.19, 1.06, 0], [.21, 1.2, 0], .1), rod([-.16, -.62, 0], [-.18, -.8, 0], .08), rod([0, -.82, 0], [0, -1.04, 0], .09))); k.trim(cyl(.56, .16, .07, 0, -1.1)); k.mark(E.pin, s, { y: .2, s: .98, t: .2, e: .07 });
  },
  'graduation-cap': (k) => {
    const h = k.body(lathe(poly([[0, .1], [.56, .1], [.66, -.84], [0, -.84]], .06))); k.trim(hoop(.67, .07, 'y', 0, -.86)); const q = (f) => put(turn(f, 9), 0, .2, 0); k.body(q(turn(box(1.72, .16, 1.72, .08), 0, 45)), { tone: .93 }); k.trim(q(turn(slabRing(), 0, 45))); k.trim(q(cyl(.12, .12, .05, 0, .12)));
    k.trim(tube(spline([[0, .36, 0], [.45, .34, .22], [.86, .26, .44], [1.02, .04, .52], [1.03, -.3, .5]]), .038)); k.trim(or(ball(.095, 1.02, -.32, .5), rod([1.02, -.42, .5], [1.02, -.8, .5], .085, .15))); k.mark(E.star, h, { y: -.44, s: .54 });
  },
  microphone: (k) => {
    const h = k.body(rod([0, .22, 0], [0, .72, 0], .52)); k.trim(tube(arc(0, .22, .76, 172, 368, 40).map(([x, y]) => [x, y, 0]), .07)); k.trim(or(ball(.105, -.755, .34, 0), ball(.105, .755, .34, 0), rod([0, -.55, 0], [0, -.95, 0], .085))); k.trim(cyl(.56, .16, .07, 0, -1.02)); k.trim(hoop(.52, .045, 'y', 0, -.02)); k.mark(E.wave, h, { y: .46, s: .82 });
  },
  headphones: (k) => {
    k.body(tube(arc(0, 0, .9, 4, 176, 48).map(([x, y]) => [x, y, 0]), .15), { span: [-1.1, .95] }); k.trim(tube(arc(0, 0, 1.03, 28, 152, 40).map(([x, y]) => [x, y, 0]), .055));
    for (const s of [-1, 1]) { const q = (f) => put(turn(f, 0, s * 32), s * .84, -.38, .1); k.trim(q(hoop(.44, .13, 'z', 0, 0, -.18))); const c = k.body(q(disc(.6, .36, .16))); k.trim(q(hoop(.52, .06, 'z', 0, 0, .15))); k.trim(rod([s * .9, .02, 0], [s * .9, .24, 0], .19)); if (s > 0) k.mark(E.note, c, { x: .88, y: -.36, s: .74 }); else k.mark(E.note, c, { x: -.88, y: -.36, s: .74 }); }
  },
  flashcards: (k) => {
    const c = rect(1.2, 1.64, .22); [[24, -.26], [3, 0], [-18, .26]].forEach(([a, z], i) => { const q = (f) => turn(put(f, 0, .95, z), 0, 0, a), b = k.body(q(slab(c, .2, .09, 0, .03))); k.trim(q(cord(c, .05))); if (i === 2) k.mark(E.check, b, { x: sin(rad(18)) * .98, y: cos(rad(18)) * .98, s: 1.16 }); });
  },
  pencil: (k) => {
    const q = (f) => turn(f, 0, 0, -40), b = k.body(q(cyl(.4, 1.5, .06, 0, .12))); k.body(q(rod([0, -.62, 0], [0, -1.02, 0], .385, .15)), { tone: .06 }); k.trim(q(rod([0, -.99, 0], [0, -1.22, 0], .195, .075))); k.trim(q(melt(.05, cyl(.43, .13, .05, 0, .86), cyl(.43, .13, .05, 0, 1.03), cyl(.4, .2, .05, 0, .95)))); k.body(q(cyl(.38, .42, .17, 0, 1.2)), { tone: .3 }); k.mark(E.spark, b, { x: .08, y: .1, s: .72, a: 0 });
  },
  certificate: (k) => {
    const s = k.body(slab(rect(1.8, 1.5, .05), .16, .06)); for (const y of [.82, -.82]) { k.body(turn(cyl(.19, 2, .08), 0, 0, 90) && put(turn(cyl(.19, 2, .08), 0, 0, 90), 0, y, .06)); k.trim(or(put(turn(cyl(.225, .15, .06), 0, 0, 90), -1.02, y, .06), put(turn(cyl(.225, .15, .06), 0, 0, 90), 1.02, y, .06))); }
    k.mark(or2(line([[-.42, 0], [.42, 0]], .045), line([[-.26, -.2], [.26, -.2]], .045)), s, { y: .46, kind: 'trim', lift: .02 }); const petals = bake2(sor2(.03, circle(.31), ...Array.from({ length: 10 }, (_, i) => circle(.09, cos(rad(i * 36)) * .3, sin(rad(i * 36)) * .3))));
    k.mark(or2(poly([[-.22, 0], [-.02, 0], [-.08, -.5], [-.2, -.4], [-.32, -.46]], .03), poly([[.22, 0], [.02, 0], [.08, -.5], [.2, -.4], [.32, -.46]], .03)), s, { y: -.2, t: .1, lift: .05 }); k.mark(petals, .1, { y: -.13, t: .2, e: .07, lift: .08 }); k.trim(hoop(.2, .032, 'z', 0, -.13, .285), { face: true });
  },

  /* ---------- AI and technology ---------- */
  robot: (k) => {
    k.body(box(1.8, 1.42, 1.1, .46)); k.trim(slab(rect(1.34, .86, .34, 0, -.02), .22, .1, .52)); for (const x of [-.96, .96]) k.trim(put(turn(cyl(.24, .24, .1), 0, 0, 90), x)); k.trim(rod([0, .7, 0], [0, .98, 0], .055)); k.trim(ball(.15, 0, 1.08, 0));
    k.white(or(egg(.15, .17, .09, -.33, .09, .64), egg(.15, .17, .09, .33, .09, .64)), { grain: .8 }); k.mark(line(arc(0, .02, .3, 215, 325), .052), .61, { t: .12, e: .045 });
  },
  brain: (k) => {
    const z = (x, y) => .52 * Math.sqrt(max(.04, 1 - ((x - .42) / .74) ** 2 - (y / .98) ** 2)), worm = (...p) => tube(spline(p.map(([x, y]) => [x, y, z(x, y)]), false, 5), .148);
    const h = melt(.045, egg(.55, .82, .54, .47, .02), worm([.15, .6], [.24, .86], [.52, .82], [.6, .62], [.4, .5]), worm([.76, .68], [.95, .46], [.84, .28], [.62, .32]), worm([.15, .3], [.36, .24], [.4, .02], [.15, .02]), worm([.98, .16], [1.02, -.14], [.8, -.2], [.66, -.02], [.72, .1]), worm([.15, -.26], [.4, -.24], [.5, -.44], [.3, -.52]), worm([.9, -.42], [.7, -.68], [.62, -.5]), worm([.15, -.74], [.4, -.78], [.52, -.72]));
    k.body(twin(h), { grain: .9 }); k.trim(rod([0, -.76, -.16], [0, -1.08, -.2], .2, .15)); k.mark(E.spark, .72, { y: .04, s: 1.06, t: .3, e: .08 });
  },
  chip: (k) => {
    const pins = []; for (const p of [-.48, -.16, .16, .48]) for (const s of [-1, 1]) pins.push(rod([p, s * .7, 0], [p, s * 1.04, 0], .078), rod([s * .7, p, 0], [s * 1.04, p, 0], .078)); k.trim(or(...pins)); const b = k.body(slab(rect(1.62, 1.62, .36), .46, .2, 0, .03)); k.trim(cord(rect(1.14, 1.14, .24), .05, .25)); k.mark(E.star4, b, { s: .74, t: .18 });
  },
  wand: (k) => {
    k.trim(rod([-.92, -1.08, 0], [.1, .02, 0], .125)); k.body(rod([-.98, -1.14, 0], [-.78, -.93, 0], .175), { tone: .42 }); const o = put2(bake2(star(5, 1, .56, .2)), .3, .34, 1, -12), b = k.body(slab(o, .42, .2, 0, .1, .4)); k.trim(cord(o, .05)); k.mark(E.star, b, { x: .3, y: .33, s: .72, a: -12, t: .2 });
  },
  cloud: (k) => { const b = k.body(both(melt(.07, ball(.62, .14, .3, 0), ball(.46, -.42, .18, .06), ball(.44, -.82, -.16, .04), ball(.5, .78, -.1, .04), rod([-.8, -.22, .1], [.8, -.22, .1], .4)), box(4, 1.6, 4, .1, 0, .2), .3)); k.mark(E.plus, b, { x: .06, y: .1, s: 1.08, t: .2, e: .08 }); },
  laptop: (k) => {
    const q = (f) => put(turn(f, -9), 0, .34, -.1), o = rect(1.98, 1.34, .2), s = k.body(q(slab(o, .16, .07))); k.trim(q(cord(o, .06))); const d = (f) => put(turn(f, 9), 0, -.46, .5); k.body(d(box(2.4, .18, 1.3, .085)), { tone: .2 }); for (const [z, w, n] of [[-.34, 1.86, 9], [-.12, 1.86, 9]]) k.trim(d(or(...Array.from({ length: n }, (_, i) => box(w / n - .05, .07, .16, .03, (i - (n - 1) / 2) * (w / n), .1, z))))); k.trim(rod([-.8, -.37, -.03], [.8, -.37, -.03], .07)); k.trim(d(box(.62, .05, .26, .025, 0, .085, .32))); k.mark(E.play, s, { x: .02, y: .36, s: 1.02 });
  },
  smartphone: (k) => { const o = rect(1.2, 2.2, .32), b = k.body(slab(o, .3, .13)); k.trim(cord(o, .06)); k.trim(or(rod([.63, .42, 0], [.63, .72, 0], .055), rod([-.63, .5, 0], [-.63, .66, 0], .055))); k.mark(line([[-.14, 0], [.14, 0]], .045), b, { y: .88, kind: 'trim', lift: .01 }); k.mark(E.check, b, { y: -.02, s: .98 }); k.mark(line([[-.2, 0], [.2, 0]], .035), b, { y: -.92, kind: 'trim', lift: .01 }); },
  database: (k) => { for (const y of [.68, 0, -.68]) { const c = k.body(cyl(.94, .56, .17, 0, y), { span: [-1.5, .9] }); k.mark(circle(.115), c, { x: -.42, y, t: .16, e: .07 }); } k.trim(or(cyl(.84, .16, .07, 0, .34), cyl(.84, .16, .07, 0, -.34))); k.trim(hoop(.7, .045, 'y', 0, .95)); },
  'code-window': (k) => {
    const o = rect(2.2, 1.7, .3), b = k.body(slab(o, .34, .14)); k.trim(cord(o, .055)); k.trim(slab(cut2(rect(2.2, 1.7, .3), rect(4, 1.3, 0, 0, -.2)), .42, .07)); k.mark(or2(circle(.07, -.24, 0), circle(.07), circle(.07, .24, 0)), .2, { x: -.66, y: .64, t: .1, e: .04, lift: .02 }); k.mark(E.angle, b, { y: -.18, s: 1.02 });
  },
  gear: (k) => { const o = bake2(sor2(.1, circle(.8), ...Array.from({ length: 8 }, (_, i) => put2(rect(.4, .5, .15), sin(rad(i * 45)) * .84, cos(rad(i * 45)) * .84, 1, -i * 45)))), b = k.body(slab(o, .48, .18, 0, .04, .3)); k.trim(cord(circle(.6), .06, .28)); k.mark(E.bolt, b, { s: .98, t: .2 }); },

  /* ---------- progress and rewards ---------- */
  trophy: (k) => {
    const c = k.body(cut(lathe(bake2(poly([...spline([[0, -.12], [.22, -.09], [.5, .14], [.65, .52], [.7, 1]]), [0, 1]], .04))), egg(.62, .6, .62, 0, 1.06), .05)); k.trim(hoop(.69, .07, 'y', 0, 1.01)); k.trim(twin(tube(spline([[.62, .8, 0], [.9, .92, 0], [1.1, .72, 0], [1, .4, 0], [.74, .2, 0], [.5, .16, 0]]), .078)));
    k.trim(lathe(bake2(poly([...spline([[.16, -.12], [.1, -.32], [.16, -.5], [.4, -.6]]), [.4, -.66], [0, -.66], [0, -.12]], .035)))); k.body(box(1.16, .34, .84, .12, 0, -.86)); k.trim(box(1.36, .13, 1, .06, 0, -1.08)); k.mark(E.star, c, { y: .46, s: .74 });
  },
  medal: (k) => {
    k.trim(slab(poly([[.62, 1.1], [.24, 1.1], [-.2, .1], [.16, .1]], .05), .14, .06, -.14)); k.body(slab(poly([[-.62, 1.1], [-.24, 1.1], [.2, .1], [-.16, .1]], .05), .14, .06, 0), { span: [-.9, 1.3] }); k.trim(hoop(.13, .055, 'z', 0, .22, .02)); const m = k.body(disc(.76, .32, .12, 0, -.42, .04), { span: [-1.3, .42] }); k.trim(hoop(.7, .09, 'z', 0, -.42, .14)); k.mark(E.crown, m, { y: -.45, s: .9, t: .18 });
  },
  flame: (k) => {
    const o = bake2(poly(spline([[0, -1], [-.5, -.86], [-.78, -.42], [-.72, .06], [-.5, .4], [-.36, .14], [-.2, .62], [.1, 1.1], [.3, .66], [.44, .4], [.6, .22], [.78, -.18], [.72, -.62], [.42, -.92]], true), .06)); k.trim(slab(o, .4, .19, -.14, .06, .3));
    const i = bake2(poly(spline([[0, -.8], [-.4, -.7], [-.56, -.34], [-.46, .02], [-.3, .1], [-.12, .3], [.08, .64], [.22, .28], [.46, .02], [.56, -.3], [.4, -.68]], true), .06)), b = k.body(slab(i, .4, .19, .14, .1, .3)); k.mark(E.bolt, b, { y: -.26, s: .94, t: .18 });
  },
  target: (k) => { k.trim(or(rod([-.34, -.6, -.1], [-.66, -1.12, .12], .11), rod([.34, -.6, -.1], [.66, -1.12, .12], .11))); const b = k.body(disc(1, .36, .15, 0, .08)); k.trim(hoop(.94, .09, 'z', 0, .08, .1)); k.trim(disc(.36, .1, .04, 0, .08, .19)); k.mark(E.bull, b, { y: .08, s: 1, t: .2, e: .07 }); },
  rocket: (k) => {
    const q = (f) => turn(f, 0, 0, -24), s = lathe(bake2(poly([...spline([[0, 1.16], [.2, .98], [.42, .58], [.54, .1], [.5, -.34], [.32, -.68]]), [0, -.68]], .04))), b = k.body(q(s)); k.trim(q(both(grow(s, .035), box(3, 1.2, 3, .02, 0, 1.24), .05))); k.trim(q(twin(slab(bake2(poly(spline([[.4, -.02], [.74, -.26], [.94, -.7], [.88, -.92], [.64, -.74], [.34, -.62]], true), .05)), .2, .09))));
    k.trim(q(cyl(.3, .17, .07, 0, -.76))); k.body(q(rod([0, -.92, 0], [0, -1.18, 0], .19, .06)), { tone: .62 }); const w = [sin(rad(24)) * .2, cos(rad(24)) * .2]; k.mark(ring2(.235, .13), b, { x: w[0], y: w[1], t: .18, e: .06 }); k.mark(circle(.18), b, { x: w[0], y: w[1], t: .1, e: .03, kind: 'trim', lift: .02 });
  },
  gift: (k) => {
    k.body(box(1.7, 1.2, 1.3, .18, 0, -.46)); k.body(box(1.94, .4, 1.54, .15, 0, .28)); k.trim(box(.32, 1.18, 1.36, .06, 0, -.46)); k.trim(box(.34, .42, 1.6, .06, 0, .28)); k.trim(twin(tube(spline([[.06, .56, .1], [.3, .92, .12], [.66, 1.02, .14], [.8, .78, .14], [.56, .58, .12]], true), .09))); k.trim(egg(.19, .17, .17, 0, .6, .14)); k.mark(E.heart, .68, { y: -.45, s: 1.02, t: .24, e: .09 });
  },
  gem: (k) => {
    const n = [[0, 1, 0, .62]]; for (let i = 0; i < 8; i++) { const a = rad(i * 45); for (const [e, c] of [[38, .86], [-48, .69]]) n.push([sin(a) * cos(rad(e)), sin(rad(e)), cos(a) * cos(rad(e)), c]); } const g = bend((x, y, z) => { let d = -9; for (const p of n) d = -smin(-d, -(x * p[0] + y * p[1] + z * p[2] - p[3]), .04); return d; }, [-1.16, -1.05, -1.16, 1.16, .64, 1.16]);
    k.body(g, { tone: (x, y, z, u, v) => (y + 1.05) / 1.7 * .74 + .16 - u * .26 + v * .1 }); k.mark(E.spark, .93, { y: .1, s: 1, t: .2, e: .07 });
  },
  mountain: (k) => {
    // Four-sided peaks with soft ridges; each side takes its own tone.
    const peak = (x0, y0, z0, w, h, a) => { const l = Math.hypot(w, h), n = [0, 90, 180, 270].map((q) => [sin(rad(q + a)) * h / l, w / l, cos(rad(q + a)) * h / l]); return bend((x, y, z) => { let d = -9; for (const q of n) d = -smin(-d, -((x - x0) * q[0] + (y - y0) * q[1] + (z - z0) * q[2]), .13); return d; }, [x0 - w * 1.45, -1, z0 - w * 1.45, x0 + w * 1.45, y0 + .02, z0 + w * 1.45]); };
    k.body(both(melt(.05, peak(-.12, .36, 0, .92, 1.36, 34), peak(.72, -.18, .2, .56, .82, 40), peak(-.92, -.38, .26, .44, .62, 28)), box(5, 2, 5, .12, 0, 0), .12), { tone: (x, y, z, u) => (y + 1) / 1.3 * .92 + .06 + u * .16 });
    k.trim(rod([-.12, .2, 0], [-.12, 1.3, 0], .058)); k.trim(ball(.1, -.12, 1.33, 0)); const f = slab(poly([[0, 1.18], [1.06, 1.18], [1.06, .44], [0, .44]], .06), .15, .06), w = k.trim(bend((x, y, z) => f.d(x, y, z - .07 * sin(x * 4.6)) * .9, [-.08, .38, -.17, 1.14, 1.24, .17])); k.mark(E.star, w, { x: .5, y: .81, s: .64, t: .14, e: .05 });
  },
  hourglass: (k) => {
    for (const s of [1, -1]) { k.trim(cyl(.78, .2, .09, 0, s * 1.02)); k.body(cyl(.64, .12, .05, 0, s * .88), { tone: s > 0 ? .8 : .1 }); } const g = melt(.16, egg(.58, .5, .58, 0, .44), egg(.58, .5, .58, 0, -.44)); k.clear(g, { span: [-1, 1] }); const i = grow(g, -.055);
    k.body(both(i, bend((x, y, z) => y + .3 + len(x, z) * .42, [-.6, -1, -.6, .6, -.28, .6]), .04), { tone: .7 }); k.body(both(i, box(2, .5, 2, .04, 0, .22), .04), { tone: .7 }); k.trim(or(rod([-.66, -.9, 0], [-.66, .9, 0], .055), rod([.66, -.9, 0], [.66, .9, 0], .055))); k.white(disc(.3, .13, .05, 0, -.42, .6)); k.trim(or(rod([0, -.42, .68], [0, -.25, .68], .03), rod([0, -.42, .68], [.11, -.48, .68], .03)), { face: true });
  },
  crown: (k) => {
    const R = (y) => .78 + .16 * (y + .5), top = (a) => .02 + .62 * (.5 + .5 * cos(a * 5)) ** 1.25; const s = k.body(bend((x, y, z) => { const a = Math.atan2(x, z), r = abs(len(x, z) - R(y)) - .085, u = (y - top(a)) * .5; return -smin(-r, -max(u, -.62 - y), .05) * .95; }, [-1.05, -.64, -1.05, 1.05, .66, 1.05]));
    k.trim(or(...[0, 72, 144, 216, 288].map((a) => ball(.13, sin(rad(a)) * R(.72), .73, cos(rad(a)) * R(.72))))); k.trim(lathe(rect(.26, .26, .1, .78, -.62))); k.mark(E.gem, s, { y: .06, s: .84, t: .2, e: .07 });
  },

  /* ---------- everyday ---------- */
  bell: (k) => {
    const q = (f) => turn(f, 0, 0, 8); k.trim(q(ball(.23, 0, -.82, .08))); k.body(q(lathe(bake2(poly([...spline([[0, .92], [.28, .85], [.5, .56], [.56, .1], [.66, -.32], [.88, -.62]]), [0, -.62]], .05))))); k.trim(q(hoop(.86, .095, 'y', 0, -.64))); k.trim(q(hoop(.13, .06, 'z', 0, 1.06))); k.white(ball(.27, .5, .56, .46));
  },
  calendar: (k) => {
    const o = rect(1.96, 1.74, .3, 0, -.04), b = k.body(slab(o, .34, .14)); k.trim(slab(cut2(rect(1.96, 1.74, .3, 0, -.04), rect(4, 1.3, 0, 0, -.26)), .42, .07)); k.trim(cord(o, .05)); for (const x of [-.52, 0, .52]) k.body(put(turn(tube(arc(0, 0, .17, 0, 360, 28).slice(0, -1).map(([z, y]) => [0, y, z]), .058, true), 0, 0), x, .8, .1), { tone: .04 }); k.trim(box(2.1, .15, .9, .07, 0, -.98)); k.mark(E.check, b, { y: -.25, s: 1.1 });
  },
  shield: (k) => { const o = bake2(poly(spline([[0, .96], [-.36, .8], [-.8, .7], [-.84, .16], [-.62, -.44], [0, -1], [.62, -.44], [.84, .16], [.8, .7], [.36, .8]], true), .05)), b = k.body(slab(o, .4, .19, 0, .12, .5)); k.trim(cord(o, .07)); k.mark(E.check, b, { y: .02, s: 1.24, t: .2, e: .08 }); },
  padlock: (k) => { k.trim(tube([[-.45, 0, 0], ...arc(0, .52, .45, 180, 0, 28).map(([x, y]) => [x, y, 0]), [.45, 0, 0]], .125)); const b = k.body(box(1.62, 1.26, .8, .36, 0, -.42)); k.trim(or(cyl(.2, .1, .045, -.45, .22), cyl(.2, .1, .045, .45, .22))); k.mark(E.keyhole, b, { y: -.36, s: 1.34, t: .18, e: .06 }); },
  envelope: (k) => { const o = rect(2.2, 1.54, .3); k.body(slab(o, .36, .16, 0, .04, .4)); k.trim(cord(o, .055)); k.body(slab(poly([[-.88, .6], [.88, .6], [0, -.08]], .1), .16, .06, .17), { tone: .86 }); k.mark(line([[-.99, .58], [-.08, -.17], [0, -.2], [.08, -.17], [.99, .58]], .05), .22, { kind: 'trim', t: .12, lift: .0 }); k.mark(E.heart, .27, { y: -.12, s: .84, t: .2, e: .08 }); },
  magnifier: (k) => { const l = k.body(disc(.68, .2, .09, -.22, .24), { span: [-.62, .95] }); k.trim(hoop(.7, .125, 'z', -.22, .24)); k.trim(rod([.32, -.3, 0], [.5, -.48, 0], .13)); k.body(rod([.56, -.54, 0], [1, -.98, 0], .2), { tone: .5 }); k.trim(rod([.5, -.48, 0], [.6, -.58, 0], .215)); k.mark(E.spark, l, { x: -.22, y: .24, s: .96, t: .16 }); },
  folder: (k) => { k.trim(slab(bake2(sor2(.1, rect(2.1, 1.4, .24, 0, -.06), rect(.95, .5, .2, -.56, .58))), .2, .09, -.22)); k.body(turn(slab(rect(1.74, 1.2, .14, .03, .28), .12, .05, -.03), 0, 0, -2), { tone: .22 }); k.trim(or(rod([-.5, .66, .05], [.42, .64, .05], .035))); const b = k.body(slab(rect(2.24, 1.2, .28, 0, -.24), .32, .15, .18, .05, .4)); k.trim(line3([-.86, .38, .2], [.86, .38, .2], .045)); k.mark(E.plus, b, { y: -.24, s: 1.04 }); },
  profile: (k) => { const b = k.body(disc(1, .36, .15)); k.trim(hoop(.95, .095, 'z', 0, 0, .06)); k.mark(E.person, b, { y: .1, s: 1.26, t: .2, e: .08 }); },
  'shopping-bag': (k) => { const h = (z) => tube(spline([[-.38, .3, z], [-.38, .72, z], [-.26, 1.02, z], [0, 1.12, z], [.26, 1.02, z], [.38, .72, z], [.38, .3, z]]), .065); k.trim(h(-.3)); const b = k.body(slab(poly([[-.74, .48], [.74, .48], [.88, -.94], [-.88, -.94]], .1), .86, .14)); k.trim(h(.44)); k.trim(or(ball(.1, -.38, .3, .44), ball(.1, .38, .3, .44))); k.mark(E.smile, b, { y: -.22, s: 1.2, t: .16 }); },
  'video-camera': (k) => {
    const b = k.body(box(1.56, 1.04, .66, .26, -.24, -.48), { span: [-1.35, .2] }); for (const [x, y, r] of [[-.62, .42, .5], [.3, .38, .42]]) { k.body(disc(r, .4, .14, x, y, -.02)); k.trim(hoop(r - .05, .06, 'z', x, y, .12)); k.trim(disc(r * .34, .2, .06, x, y, .14)); }
    k.trim(slab(poly([[.62, -.32], [1.12, -.06], [1.12, -.9], [.62, -.64]], .08), .46, .12)); k.mark(E.play, b, { x: -.24, y: -.48, s: .94 });
  },
};
/** The trim that runs around the cap's board. */
function slabRing() { const c = cord(rect(1.66, 1.66, .08), .045); return bend((x, y, z) => c.d(x, z, y), [c.b[0], c.b[2], c.b[1], c.b[3], c.b[5], c.b[4]]); }
function line3(a, b, r) { return rod(a, b, r); }
