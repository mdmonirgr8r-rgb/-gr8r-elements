import { rings, splitSubs, tidy } from './path';
import { apart, both, box, corner, cramped, grow, hull, inked, join, minus, outlineOf, pieces, recent, region, rough, ROUGH, settle, size, slots, soften, solidOnly, tips, trim, divides, type Region } from './solid';
import type { Shape } from './types';
import { clearOf } from './pair/kit';
import { BADGES } from './pair/badges';
/**
 * Fits the parts of an icon together. A drawing is authored as whole shapes that overlap; here the overlaps are resolved
 * into real edges, so nothing has to be hidden by a mask later on.
 */
export interface Fitted extends Shape { /** Outlines as strokes, open where something passes in front. */ lb?: string; ls?: string; /** Area that throws a shadow. */ sh?: string; /** Clear space to take out of the finished solid. */ bite?: Region; /** Which drawn piece a new path came from. */ from: Map<string, string> }
/** Clear space between two solid parts, and between a drawing and its status. The same everywhere, in units of the 24 grid. */
export const GAP = 1.25;
/** Between solids the space is as wide as a stroke, so ground and figure carry the same line. */
export const CLEAR = 1.45;
/** The least solid left standing between an opening and a detail cut out next to it. */
const WALL = 1;
const memo = new WeakMap<Shape, Map<string, unknown>>();
const once = <T>(q: Shape, key: string, make: () => T): T => { let m = memo.get(q); if (!m) memo.set(q, m = new Map()); if (!m.has(key)) { if (m.size > 24) m.clear(); m.set(key, make()); } return m.get(key) as T; };
/** The clear space follows the status all the way round. Only the corner behind it is emptied, so no crumbs are left there. */
const nook = (a: Region): Region => corner(settle(a, .5));
const rooms = new Map<string, Region>();
/** Space kept clear around whatever stands in front: a smooth contour at an even distance, not a box. */
export function room(q: Shape, status: boolean, by: number): Region {
  const key = `${status}|${q.m ?? q.u ?? ''}|${by.toFixed(3)}|${q.o ?? ''}|${q.g ?? ''}`; let r = rooms.get(key); if (r) return r;
  // A status from the shared set brings its own clear space, the same in every style.
  if (q.m) { rooms.set(key, r = clearOf(BADGES[q.m], Math.max(.2, by - .75))); return r; }
  r = status ? nook(grow(q.u ? hull(join(inked(q.o, .1), region(q.g))) : join(inked(q.o, .1), solidOnly(region(q.g))), by)) : settle(join(inked(q.o, by * 2), q.g ? grow(hull(region(q.g)), by) : []), .8); if (rooms.size > 600) rooms.clear(); rooms.set(key, r); return r;
}
const text = (l: { d: string }[]) => l.map((x) => x.d).join('') || undefined;
/** Solid marks are kept whole or left out. Half a dot reads as dirt. */
const marks = (d: string | undefined, r: Region) => (d ? splitSubs(d).length && pieces(region(d)).filter((p) => size(both(p, r)) < size(p) * .04).map(outlineOf).join('') || undefined : undefined);
const share = (a: { d: string }[], d: string) => { const n = (x: string) => size(inked(x, .2)); return a.reduce((s, x) => s + n(x.d), 0) / (n(d) || 1); };
const strokes = (d: string | undefined, r: Region, least = 1.5) => (d ? trim(d, r, least) : []);
const uncut = (d: string, r: Region) => { const l = trim(d, r, .1); return l.length === 1 && l[0].d === d; };
/** What is left of a solid after the opening, without strips, slivers or crumbs. */
const cleared = (a: Region, r: Region, round: number): Region => {
  const cut = minus(a, r); if (size(a) - size(cut) < .01) return a; const was = pieces(a);
  const l = pieces(soften(sturdy(cut, r), round)).filter((p) => { const n = size(p), from = was.reduce((m, w) => Math.max(m, size(both(p, w)) > n * .5 ? size(w) : 0), 0); return n > from * .97 || (n > 2.6 && (n > 8 || n > from * .4)); });
  return l.reduce((s, p) => s + size(p), 0) < size(a) * .22 ? [] : l.flat();
};
/** Takes away the narrow strips an opening leaves between itself and the edge of the drawing. */
const sturdy = (cut: Region, r: Region, wide = .5): Region => { const by = grow(r, .12, ROUGH), plain = rough(cut), thin = pieces(minus(plain, soften(plain, wide, ROUGH))).filter((p) => size(p) > .6 && size(both(p, by)) > .02); return thin.length ? minus(cut, grow(join(...thin), .02)) : cut; };
/** The closed pieces of a path, each with its own holes. */
const whole = (d: string): string[] => { const l = splitSubs(d), of = rings(l); return l.map((x, i) => (of[i] === i ? x + l.filter((_, j) => j !== i && of[j] === i).join('') : '')).filter(Boolean); };
const area = (d: string | undefined, r: Region, round: number): string | undefined => {
  if (!d) return undefined; const a = region(d), c = cleared(a, r, round); if (c === a) return d;
  // Pieces that only touch, such as books in a stack, stay apart: cut together they would melt into one.
  const own = whole(d);
  if (own.length > pieces(a).length && c.length) return own.map((x) => { const p = region(x), left = both(p, c); return size(left) > size(p) * .995 ? x : outlineOf(left); }).join('') || undefined;
  return outlineOf(c) || undefined;
};

export interface Fit { /** Half the width of the status strokes. */ half: number; /** Half the width of the outline a style adds around closed shapes. */ rim: number; /** Width of strokes on closed shapes, and of free ones. */ line: number; free: number; cap: 'round' | 'butt' | 'square'; /** Closed shapes become one solid here, so the opening is cut from the result. */ solid?: boolean; /** Details are cut out here, so they need a wall next to the opening. */ holes?: boolean; status: boolean }
/** The drawing behind a status, opened up around it. */
export const opened = (q: Shape, w: Fit): Fitted => once(q, `open ${JSON.stringify(w)}`, () => {
  const reach = q.m ? .75 + 1.5 : w.half + (w.solid ? CLEAR : GAP), end = (width: number) => (w.cap === 'butt' ? 0 : width / 2), R = (by: number) => room(q, w.status, reach + by), r = keeps(q, w.status), part = (d?: string) => (w.solid ? d : area(d, R(w.rim), w.rim ? .1 : .3)), b = r.b ? part(q.b) : undefined, s = r.s ? part(q.s) : undefined;
  // An outline or a detail goes when the piece it belongs to has gone.
  const seen = join(region(b), region(s)), all = join(region(q.b), region(q.s)), belongs = (src: string | undefined) => { const l = splitSubs(src ?? ''); return (x: { from: number }) => size(both(grow(region(l[x.from]), .3), seen)) > .05; }, rests = (d: string) => { const i = inked(d, .2), n = size(i); return size(both(i, all)) < n * .5 || size(both(i, w.solid ? minus(seen, R(0)) : seen)) > n * .5; };
  const lb = b && strokes(q.b, q.x && s ? join(R(end(w.line)), region(q.s)) : R(end(w.line)), 3).filter(belongs(q.b)), ls = s && strokes(q.s, R(end(w.line)), 3).filter(belongs(q.s));
  const d = r.d.flatMap((x) => (w.holes && (r.cross.has(x) || uncut(x, R(end(w.line) + WALL))) ? [{ d: x }] : trim(x, R(end(w.line) + (w.holes ? WALL : 0)), 1.5))).filter((x) => rests(x.d));
  return { all: q.all, b, s, lb: lb ? text(lb) : undefined, ls: ls ? text(ls) : undefined, d: text(d), o: text(r.o.flatMap((x) => trim(x, R(end(w.free)), 1.8))), f: r.f, g: r.g, x: s ? q.x : undefined, sh: b && area(q.b, R(1.8), .35), bite: w.solid ? R(0) : undefined, from: new Map() };
});
/** Solids without an outline need air where two pieces of one part touch, such as books in a stack. Both give way by the same amount. */
export const parted = (q: Fitted, by: number): Fitted => once(q, `parted ${by}`, () => {
  const out: Fitted = { ...q, from: new Map(q.from) }; let hit = false;
  for (const k of ['b', 's'] as const) {
    const d = q[k]; if (!d) continue; const own = whole(d); if (own.length < 2 || own.length <= pieces(region(d)).length) continue; const all = own.map(region), subs = splitSubs(d); hit = true;
    out[k] = own.map((x, i) => { const first = splitSubs(x)[0], near = all.filter((r, j) => j !== i && size(both(grow(r, .1), all[i])) > .02); if (!near.length) return x; const y = outlineOf(soften(minus(all[i], grow(join(...near), by)), .35)); out.from.set(splitSubs(y)[0], q.from.get(first) ?? `${k}${subs.indexOf(first)}`); return y; }).join('');
  }
  return hit ? out : q;
});
/** Which parts of a drawing survive next to a status. Decided once, so every style shows the same parts: a piece stays whole, is trimmed cleanly, or goes. */
const keeps = (q: Shape, status: boolean) => once(q, 'keeps', () => {
  const edge = (q.b ?? '') + (q.s ?? ''), cross = new Set(q.d && edge ? splitSubs(q.d).filter((x) => divides(x, edge)) : []), plain = (x: string) => cross.has(x) || size(hull(inked(x, .2))) < size(inked(x, .2)) * 1.6;
  const r = room(q, status, 1 + GAP), wide = room(q, status, 1.75 + GAP), left = (d?: string) => (d ? size(minus(region(d), r)) / (size(region(d)) || 1) : 0), some = (d: string | undefined, least: number) => (d ? splitSubs(d).filter((x) => { const t = trim(x, wide, 1.5); return !!t.length && (t[0].d === x || share(t, x) >= (least < .5 && !plain(x) ? .85 : least)); }) : []);
  return { b: left(q.b) > .3, s: left(q.s) > ((q.x || size(both(region(q.b), region(q.s))) > size(region(q.s)) * .6) && size(region(q.s)) < size(region(q.b)) * .8 ? .85 : .5), d: some(q.d, .36), cross, o: some(q.ho, .6), f: marks(q.f, room(q, status, .9 + CLEAR + WALL)), g: marks(q.hg, wide) };
});
/** Outlines that pass behind another part stop at its edge. */
export const layered = (q: Shape): Fitted => once(q, 'layered', () => {
  if (!q.x || !q.s || !q.b) return { ...q, from: new Map() }; const cut = trim(q.b, region(q.s), 1), from = new Map(cut.map((p) => [tidy(p.d), `b${p.from}`])); return { ...q, lb: text(cut), from };
});

/** The heaviest a free stroke can be drawn in a solid style before the space inside the drawing starts to close up. */
const weights = recent<number>(2000);
export const heft = (o: string, most: number, least: number, close = .5): number => weights(`${most}|${least}|${close}|${o}`, () => {
  const slits = (w: number) => cramped(inked(o, w), .5); const base = slits(.8);
  let w = most; while (w > least + .01 && slits(w) - base > close) w -= .15; return Math.max(least, Math.round(w * 100) / 100);
});
/** Decided on the whole drawing, so an icon keeps its weight when a status stands in front. */
export const weight = (q: Shape, sw: number): number => once(q, `weight ${sw}`, () => { const o = q.all ?? (q.k ? q.ho : q.o); return o ? (q.b ? heft(o, sw * 1.3, sw * 1.05) : heft(o, sw * 1.9, sw * 1.2)) : sw; });
/** How much room a drawing made of strokes alone has inside, from 0 to 1. */
export const roominess = (q: Shape): number => (q.b ? 1 : Math.max(0, Math.min(1, (weight(q, 1.5) / 1.5 - 1.2) / .7)));
/** A status is drawn small, so its strokes give way before its openings do. */
export const light = (q: Shape, w: number): number => (q.o ? once(q, `status ${w}`, () => heft(q.o!, w, Math.min(w, 1.3), .12)) : w);
/** Width for what lies inside an outline. Heavy strokes keep the silhouette; the parts within step down until the spaces between them are open again. */
export const within = (q: Fitted, sw: number): number => (sw < 1.6 || !(q.b && (q.s || q.d)) ? sw : once(q, `within ${sw}`, () => {
  const edge = inked(q.lb ?? q.b, sw), marks = region(q.f), slits = (w: number) => cramped(join(edge, inked(q.ls ?? q.s, w), inked(q.d, w), marks), .45), least = Math.min(sw, 1.4);
  let w = sw; while (w > least + .01 && slits(w) > .5) w = Math.max(least, w - .2); return Math.round(w * 100) / 100;
}));
export interface Solid { /** One path for each separate piece. */ b: string; s: string; d: string; /** Free strokes, drawn back where they would run into a body. */ o?: string; from: Map<string, string> }
const near = (a: Region, b: Region): number => (size(both(a, b)) > .02 ? 0 : apart(a, b, 4));
const extent = (a: Region) => { const e = [1e9, 1e9, -1e9, -1e9]; for (const p of a) for (const v of p) { e[0] = Math.min(e[0], v.x); e[1] = Math.min(e[1], v.y); e[2] = Math.max(e[2], v.x); e[3] = Math.max(e[3], v.y); } return e.map((v) => v / 10000); };
/** One piece of a solid drawing: as authored, and grown into its outline. */
interface Piece { raw: Region; now: Region; box: number[] }
const split = (d: string | undefined, H: number): Piece[] => { const all = region(d), own = splitSubs(d ?? '').map((x) => region(x)).filter((x) => x.length), l = own.length > 1 && Math.abs(own.reduce((s, x) => s + size(x), 0) - size(all)) < .02 ? own : pieces(all); return l.map((raw) => ({ raw, now: grow(raw, H), box: extent(raw) })); };
/** How long the flat side is that a piece turns to its neighbour. */
const face = (p: Piece, side: number): number => { const [x0, y0, x1, y1] = p.box, d = .1, e = extent(both(p.raw, side === 0 ? box(x0, -9, d, 42) : side === 2 ? box(x1 - d, -9, d, 42) : side === 1 ? box(-9, y0, 42, d) : box(-9, y1 - d, 42, d))); return side % 2 ? e[2] - e[0] : e[3] - e[1]; };
const dent = (a: Region) => size(hull(a)) - size(a);
/** Gives two neighbours an even gap. Flat sides get one straight line between them; elsewhere the part that keeps the cleaner outline gives way. */
const part = (a: Piece, b: Piece, H: number, gap: number) => {
  const touch = H * 2 + gap, [ax0, ay0, ax1, ay1] = a.box, [bx0, by0, bx1, by1] = b.box; if (ax0 - bx1 > touch || bx0 - ax1 > touch || ay0 - by1 > touch || by0 - ay1 > touch) return;
  const c = near(a.raw, b.raw); if (c >= touch) return;
  const aside = ax1 <= bx0 + .06 ? 1 : bx1 <= ax0 + .06 ? -1 : 0, above = ay1 <= by0 + .06 ? 1 : by1 <= ay0 + .06 ? -1 : 0;
  if (!!aside !== !!above) {
    const y = !!above, first = (aside || above) > 0 ? a : b, last = first === a ? b : a, i = y ? 1 : 0, wide = (p: Piece) => p.box[i ? 2 : 3] - p.box[i ? 0 : 1], least = Math.min(wide(a), wide(b)) * .5, level = least > Math.max(wide(a), wide(b)) * .3;
    if (level && face(first, i + 2) >= least && face(last, i) >= least) { const mid = (first.box[i + 2] + last.box[i]) / 2; first.now = both(first.now, y ? box(-9, -9, 42, mid - gap / 2 + 9) : box(-9, -9, mid - gap / 2 + 9, 42)); last.now = both(last.now, y ? box(-9, mid + gap / 2, 42, 30) : box(mid + gap / 2, -9, 30, 42)); return; }
  }
  const whole = size(a.now) + size(b.now), k = (c + gap) / 2, ways: [Region, Region][] = [[minus(a.now, grow(b.raw, k)), minus(b.now, grow(a.raw, k))], [a.now, minus(b.now, grow(a.raw, H + gap))], [minus(a.now, grow(b.raw, H + gap)), b.now]];
  const cost = ([x, y]: [Region, Region]) => dent(x) + dent(y) + (whole - size(x) - size(y)) * .6 + (size(x) < size(a.now) * .5 || size(y) < size(b.now) * .5 ? 50 : 0); [a.now, b.now] = ways.reduce((m, w) => (cost(w) < cost(m) - .01 ? w : m));
};
/** Solid parts with their details cut out of them, an even gap between neighbours and no slivers. */
export const solids = (q: Fitted, sw: number, gap: number, cutout: 'all' | 'top' | 'none'): Solid => once(q, `solid ${sw} ${gap} ${cutout}`, () => {
  const H = sw / 2, r = Math.min(H, .45), LB = split(q.b, H), LS = split(q.s, H), B0 = region(q.b), S0 = region(q.s), common = size(both(B0, S0)), over = !!q.x || common > size(S0) * .02, inner = !q.x && common > size(S0) * .97;
  const among = (l: Piece[]) => { if (l.length < 25) l.forEach((x, i) => l.slice(i + 1).forEach((y) => part(x, y, H, gap))); };
  if (inner) for (const p of LS) p.now = grow(p.raw, Math.min(H, .4)); among(LB); among(LS); if (!over) for (const x of LB) for (const y of LS) part(x, y, H, gap);
  let B = join(...LB.map((p) => (LB.length > 1 || LS.length ? soften(p.now, r) : p.now))), S = join(...LS.map((p) => soften(p.now, r)));
  // Something in front, or set into the middle, stays whole. What lies behind is cut back around it.
  if (S.length && over) B = soften(minus(B, grow(S0, (inner ? Math.min(H, .4) : H) + gap)), r);
  // A free stroke that passes close by without touching keeps the same clear space as everything else. One that ends there is drawn back; one that runs past cuts the body.
  const names = new Map<string, string>(), solid = grow(join(B0, S0), .9), free = q.o ? splitSubs(q.o) : [], w = q.o ? weight(q, sw) : 0;
  if (B.length) free.forEach((x, i) => {
    if (size(both(inked(x, .2), solid)) > .004) return; const near = w / 2 + gap * .85, wall = grow(join(B, S), near);
    if (tips(x).some((t) => size(both([t], wall)) > 0)) { const cut = trim(x, wall, 1); if (cut.length === 1 && share(cut, x) > .5) { if (cut[0].d !== x) { free[i] = cut[0].d; names.set(tidy(cut[0].d), `o${i}`); } return; } }
    const line = inked(x, near * 2), bite = (a: Region) => { const c = minus(a, line); return size(a) - size(c) > .01 ? soften(c, .4) : a; }; B = bite(B); if (S.length) S = bite(S);
  });
  if (q.g && B.length) { const room = grow(region(q.g), gap * .85), c = minus(B, room); if (size(B) - size(c) > .01 && size(both(region(q.g), B)) < .05) B = soften(c, .4); }
  const edge = (q.b ?? '') + (q.s ?? ''), holes = q.d || q.f ? join(q.d ? slots(q.d, edge, sw, H) : [], region(q.f)) : [], bite = (a: Region, h = holes) => (h.length ? soften(minus(a, h), .3) : a), top = S;
  if (cutout === 'all') B = bite(B); if (cutout !== 'none') { const mine = q.d ? splitSubs(q.d).filter((x) => { const i = inked(x, .2); return size(both(i, S0)) > Math.min(.1, size(i) * .5); }) : []; S = bite(S, join(mine.length ? slots(mine.join(''), edge, sw, H) : [], region(q.f))); }
  if (q.bite) { B = cleared(B, q.bite, .3); S = cleared(S, q.bite, .3); }
  // Dots left standing inside a symbol are part of it: eyes, keys, pips, and the opening of an A or a hash.
  const sheer = join(region(q.f), cutout === 'top' && q.d ? inked(q.d, sw) : []), pips = sheer.length ? minus(solidOnly(sheer), sheer) : [];
  const name = (a: Region, d: string | undefined, k: string) => { const l = d ? splitSubs(d).map((x) => region(x)) : []; const own = l.map((x) => size(x)); return pieces(a).filter((p) => { const n = size(p), i = own.length === 1 ? 0 : l.findIndex((x) => size(both(p, grow(x, H))) > n * .5); return n > Math.min(1.6, Math.max(.55, (own[i] ?? 9) * .6)) || (n > .3 && size(both(p, pips)) > n * .8); }).map((p) => { const out = outlineOf(p), mine = l.map((x, i) => [size(both(p, grow(x, H))), i]).filter((x) => x[0] > .3); if (mine.length === 1) names.set(tidy(out), `${k}${mine[0][1]}`); return out; }).join(''); };
  // Details that lie on the lower part are drawn, those on the upper part are cut out of it.
  const clear = (d: string | undefined, f?: string) => soften(minus(join(d ? inked(d, sw * 1.15) : [], region(f)), grow(top, .2)), .3);
  // A line that belongs to the upper part and only just reaches past its edge leaves no stub behind.
  const lines = q.d ? splitSubs(q.d) : [], upper = lines.filter((x) => { const i = inked(x, .2); return size(both(i, S0)) > size(i) * .5; }), stub = (x: string) => { const a = clear(x); return size(a) > size(inked(x, sw * 1.15)) * .45 ? a : []; };
  const rest = cutout === 'top' && holes.length ? outlineOf(upper.length ? join(clear(lines.filter((x) => !upper.includes(x)).join(''), q.f), ...upper.map(stub)) : clear(q.d, q.f)) : '';
  return { b: name(B, q.b, 'b'), s: name(S, q.s, 's'), d: rest, o: free.join('') || undefined, from: names };
});
/** Which part of a plain shape takes the darker tone: whole pieces where there are several, else its right half. */
export const half = (d: string, x: number): string => {
  const l = splitSubs(d).length > 1 ? pieces(region(d)) : [], mid = l.map((p) => { const e = extent(p); return [(e[0] + e[2]) / 2, (e[1] + e[3]) / 2]; }), span = (k: number) => Math.max(...mid.map((m) => m[k])) - Math.min(...mid.map((m) => m[k]));
  if (l.length > 1 && Math.max(span(0), span(1)) > 3) { const k = span(0) > 3 ? 0 : 1, at = (Math.max(...mid.map((m) => m[k])) + Math.min(...mid.map((m) => m[k]))) / 2, dark = l.filter((_, i) => mid[i][k] > at + .5); if (dark.length) return dark.map(outlineOf).join(''); }
  const right = pieces(both(region(d), box(x, -6, 40, 40))), all = right.reduce((n, p) => n + size(p), 0); return right.filter((p) => size(p) > all * .12).map(outlineOf).join('');
};
