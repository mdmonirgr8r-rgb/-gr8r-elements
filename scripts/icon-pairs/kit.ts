import type { Shape } from '../../packages/core/src/types';
import { apart, both, box, cramped, grow, inked, join, minus, pieces, region, settle, size, soften, solidOnly, type Region } from '../../packages/core/src/solid';
import { arcs } from './arcs';
import { abs, length, move, n, round, segs, span, subs, tidy, write, type Seg, type V } from './path';
import type { Badge } from './badges';

export const SW = 1.5, H = SW / 2, GAP = 1.5, WALL = 1.25;
/** One drawing for both styles. `b` and `s` are closed parts, `d` and `o` strokes, `f` and `g` solid marks. */
export interface Drawing extends Shape {
  /** The front part stands before the main one with a clear gap. Worked out from the overlap when left open. */ x?: 1;
  /** Inner closed parts, by order in `s` and then `d`: an opening, or a line around a solid middle. */ as?: Record<number, 'open' | 'ring'>;
  /** Strokes that pass in front of the body with a clear gap: a slash. */ over?: string;
  /** Solid marks that stand before the body with a clear gap: a sparkle on a corner. */ front?: string;
  /** Lines that are edges in the outline and have to show as cuts in the fill. */ cut?: string;
  /** Corner radius for hard corners. */ r?: number;
  /** The drawing already fits the grid and is not to be scaled. */ still?: 1;
}
export interface Pair { fill: string; line: string; dots: string; badge?: Badge; mark?: string; notes: string[]; /** Outlines are open here by design. */ cutLine?: boolean }
interface Hole { d: string; a: Region; how: 'open' | 'ring' | 'solid' }
const ALL = box(-8, -8, 40, 40), ext = (a: Region) => { const e = [1e9, 1e9, -1e9, -1e9]; for (const p of a) for (const v of p) { e[0] = Math.min(e[0], v.x); e[1] = Math.min(e[1], v.y); e[2] = Math.max(e[2], v.x); e[3] = Math.max(e[3], v.y); } return e.map((v) => v / 10000); };
const area = (a: Region) => Math.abs(size(a)), filled = (a: Region): Region => pieces(a).map((p) => p[0]);
const inradius = (a: Region) => { let k = 0; while (k < 6 && grow(a, -(k + .25)).length) k += .25; return k; };
export const within = (a: Region, x: number, y: number) => { let w = false; const X = x * 10000, Y = y * 10000; for (const p of a) for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].y > Y) !== (p[j].y > Y) && X < ((p[j].x - p[i].x) * (Y - p[i].y)) / (p[j].y - p[i].y) + p[i].x) w = !w; return w; };
interface Run { a: V; b: V; d: string; len: number; whole: boolean; from: number }
/** Exact pieces of a path that stay outside an area. */
export function runs(d: string | undefined, away: Region): Run[] {
  if (!d) return []; return segs(d).flatMap((s, from) => {
    const raw = (): Run => ({ a: s.start, b: s.l.length ? s.l[s.l.length - 1].end : s.start, d: write(s), len: length(s), whole: true, from });
    if (!s.l.length || length(s) < .02) return within(away, ...s.start) ? [] : [raw()]; if (!away.length) return [raw()];
    const out: Run[] = []; let open: Run | null = null, touched = false;
    for (const g of s.l) {
      const N = g.k === 'L' ? Math.max(8, Math.ceil(span(g.from, g.end) * 12)) : 64, ok = (t: number) => !within(away, ...g.at(t)); let t0 = 0, on = ok(0);
      const edge = (a: number, b: number) => { const first = ok(a); for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (ok(m) === first) a = m; else b = m; } return (a + b) / 2; };
      const take = (a: number, b: number) => { if (b - a < 1e-6) return; const p = g.at(a), q = g.at(b); let len = 0, u = p; for (let i = 1; i <= 12; i++) { const v = g.at(a + ((b - a) * i) / 12); len += span(u, v); u = v; } if (!open) out.push(open = { a: p, b: q, d: `M${n(p[0])} ${n(p[1])}`, len: 0, whole: false, from }); open.d += g.cut(a, b); open.b = q; open.len += len; };
      if (!on) { open = null; touched = true; }
      for (let i = 1; i <= N; i++) { const t = i / N, o = ok(t); if (o !== on) { const e = edge((i - 1) / N, t); if (on) { take(t0, e); open = null; touched = true; } else t0 = e; on = o; } }
      if (on) take(t0, 1);
    }
    if (!touched) return [raw()];
    if (s.closed && out.length > 1) { const f = out[0], l = out[out.length - 1]; if (span(f.a, l.b) < 1e-3) { l.d += f.d.replace(/^M[^MLAC]*/, ''); l.b = f.b; l.len += f.len; out.shift(); } }
    return out;
  });
}
const text = (l: { d: string }[]) => l.map((r) => r.d).join('');
const solidBadge = (b?: Badge): Region => (b ? minus(join(region(b.solid), inked(b.stroke, SW)), b.cut ? inked(b.cut, SW) : []) : []);
/** The clear space: the badge's own shape, 1.5 wider on every side. Where it reaches the edge of the canvas it runs straight on, so no beak is left there. */
const rooms = new Map<Badge, Region>();
const roomOf = (b: Badge): Region => {
  const was = rooms.get(b); if (was) return was; const g = settle(grow(filled(solidBadge(b)), GAP), b.calm ?? .4), y0 = b.solid && !b.stroke ? 20.4 : 21.25, x0 = b.solid && !b.stroke ? 21.15 : 21.25, low = both(g, box(0, y0, 30, .02)), right = both(g, box(x0, 0, .02, 30)), L = low.length ? ext(low) : null, R = right.length ? ext(right) : null;
  const r = settle(join(g, L ? box(L[0], y0, 30 - L[0], 9) : [], R ? box(x0, R[1], 9, 30 - R[1]) : []), .4); rooms.set(b, r); return r;
};
/** Rounds the corners a cut leaves and takes away tails thinner than a stroke, and crumbs. */
function clean(a: Region, was: Region, notes: string[]): Region {
  if (Math.abs(size(a) - size(was)) < .01) return a; const s = soften(a, .45), thin = pieces(minus(s, soften(s, H - .02))).filter((p) => size(p) > .3), r = thin.length ? soften(minus(s, grow(join(...thin), .01)), .3) : s;
  const l = pieces(r), top = Math.max(0, ...l.map(size)); return l.filter((p) => { const e = ext(p), ok = (size(p) > 3.2 && !(size(p) < 7 && e[0] > 18.4)) || size(p) > top * .5; if (!ok) notes.push(`crumb ${size(p).toFixed(1)}`); return ok; }).flat();
}
/** A ring this small would be a dot with a pinhole, so it is a solid dot in both styles. */
const pips = (t: Drawing) => { for (const k of ['b', 's'] as const) { const l = subs(t[k]); if (!l.length) continue; const others = region(['b', 's'].filter((x) => x !== k).map((x) => t[x as 'b']).filter(Boolean).join('')), small = l.filter((d) => { const a = region(d), e = ext(a), w = e[2] - e[0]; return w < 3.9 && Math.abs(w - (e[3] - e[1])) < .3 && area(a) < w * w * .82 && area(both(a, others)) < .1 && !l.some((o) => o !== d && area(both(region(o), a)) > .1); }); if (!small.length) continue; t[k] = l.filter((d) => !small.includes(d)).join('') || undefined; t.g = [t.g, ...small.map((d) => arcs(grow(region(d), .3)))].filter(Boolean).join(''); } if (!t.b && t.s) { t.b = t.s; t.s = undefined; } };
const PARTS = ['b', 's', 'd', 'o', 'f', 'g', 'over', 'front', 'cut'] as const;
/** A corner that lies on the edge of the other part is a joint, not a corner. */
const rests = (q: Drawing, k: 'b' | 's') => { const o = k === 'b' ? q.s : q.b; if (!o) return undefined; const wall = inked(o, .5); return (p: V) => within(wall, ...p); };
/** The large corners of a body grow with the body, up to 4. Two small ones on purpose, a spine or a fold, stay as they are, and so does a corner where another line ends. */
export function swell(q: Drawing): Drawing {
  if (!q.b || q.still) return q; const rest = [q.d, q.o, q.over, q.s].filter(Boolean).join(''), ends = rest ? segs(rest).flatMap((s) => [s.start, ...s.l.map((g) => g.end)]) : [], solid = region([q.f, q.g].filter(Boolean).join(''));
  const b = segs(q.b).map((s) => {
    const l = s.l, N = l.length; if (!s.closed || N < 6) return write(s); const e = ext(region(write(s))), most = Math.min(4, .235 * Math.min(e[2] - e[0], e[3] - e[1])), flat = (g: Seg) => g.k === 'L' && (Math.abs(g.from[0] - g.end[0]) < .01 || Math.abs(g.from[1] - g.end[1]) < .01) && span(g.from, g.end) > .6;
    const at = l.map((g, i) => { if (g.k !== 'A') return null; const a = l[(i + N - 1) % N], z = l[(i + 1) % N]; if (!flat(a) || !flat(z)) return null; const w = Math.abs(g.end[0] - g.from[0]), h = Math.abs(g.end[1] - g.from[1]); if (Math.abs(w - h) > .02 || w < 1.9 || w >= most) return null; const up = Math.abs(a.from[0] - a.end[0]) < .01, C: V = up ? [g.from[0], g.end[1]] : [g.end[0], g.from[1]]; if (!within(grow(region(write(s)), .05), (g.from[0] + g.end[0]) / 2, (g.from[1] + g.end[1]) / 2)) return null; return { w, C }; });
    if (!at.some(Boolean)) return write(s);
    // No side may lose its straight part.
    const room = (i: number) => { const a = l[(i + N - 1) % N], z = l[(i + 1) % N], two = (j: number) => (at[(j + N) % N] ? 2 : 1); return Math.min((span(a.from, a.end) - .8) / two(i - 2), (span(z.from, z.end) - .8) / two(i + 2)); };
    const R = at.map((k, i) => { if (!k) return 0; const r = Math.min(most, k.w + Math.max(0, room(i))); if (r - k.w < .15) return 0; const u = (v: number, c: number) => (v > c ? 1 : -1), g = l[i], sx = u(Math.abs(g.from[0] - k.C[0]) > .01 ? g.from[0] : g.end[0], k.C[0]), sy = u(Math.abs(g.from[1] - k.C[1]) > .01 ? g.from[1] : g.end[1], k.C[1]), X = k.C[0] + sx * r, Y = k.C[1] + sy * r;
      const near = ends.some((p) => { const dx = (X - p[0]) * sx, dy = (Y - p[1]) * sy; return dx > .05 && dy > .05 && Math.hypot(dx, dy) > r - .35 && dx < r + .4 && dy < r + .4; }), dots = solid.flat().some((p) => { const dx = (X - p.x / 1e4) * sx, dy = (Y - p.y / 1e4) * sy; return dx > 0 && dy > 0 && Math.hypot(dx, dy) > r - 1.6; }); return near || dots ? 0 : r; });
    if (!R.some(Boolean)) return write(s); const kept = R.filter(Boolean); if (kept.length > 1) { const least = Math.min(...kept); R.forEach((r, i) => { if (r) R[i] = least; }); }
    const pt = (i: number, side: 'from' | 'end'): V => { const g = l[i], k = at[i]!, p = g[side], r = R[i]; const d = Math.abs(p[0] - k.C[0]) > .01 ? [Math.sign(p[0] - k.C[0]), 0] : [0, Math.sign(p[1] - k.C[1])]; return [k.C[0] + d[0] * r, k.C[1] + d[1] * r]; };
    const head = R[0] ? pt(0, 'from') : R[N - 1] ? pt(N - 1, 'end') : s.start; let o = `M${n(head[0])} ${n(head[1])}`; l.forEach((g, i) => { const j = (i + 1) % N; if (R[i]) { const cw = (() => { const a = pt(i, 'from'), z = pt(i, 'end'), C = at[i]!.C; return (C[0] - a[0]) * (z[1] - C[1]) - (C[1] - a[1]) * (z[0] - C[0]) > 0 ? 1 : 0; })(), z = pt(i, 'end'); o += `A${n(R[i])} ${n(R[i])} 0 0 ${cw} ${n(z[0])} ${n(z[1])}`; } else if (g.k === 'L' && R[j]) { const p = pt(j, 'from'); o += `L${n(p[0])} ${n(p[1])}`; } else o += g.cut(0, 1); }); return o + 'Z';
  }).join(''); return { ...q, b };
}
/** Hard corners become arcs, and the whole drawing sits inside 2 to 22. */
export function prepare(raw: Drawing): Drawing {
  const q = swell(raw), t: Drawing = { ...q }; for (const k of PARTS) if (t[k]) t[k] = k === 'b' || k === 's' ? round(t[k], q.r ?? 1.25, false, rests(q, k)) : k === 'f' || k === 'g' || k === 'front' ? round(t[k], .5) : round(t[k], .6); if (q.k && q.o && !q.over) { t.over = t.o; t.o = undefined; } delete t.k; pips(t); if (q.still) return t;
  const strokes = [t.b, t.s, t.d, t.o, t.over].filter(Boolean).join(''), e = ext(join(inked(strokes, SW), region(t.f), region(t.g), region(t.front))), w = e[2] - e[0], h = e[3] - e[1], most = 20.001; let k = 1;
  if (w > most || h > most) k = Math.min((20 - SW) / (w - SW), (20 - SW) / (h - SW), 1); const cx = (e[0] + e[2]) / 2, cy = (e[1] + e[3]) / 2, pull = (c: number, half: number) => Math.min(22 - half, Math.max(2 + half, c)), nx = pull(k === 1 ? cx : 12 + (cx - 12) * k, ((w - SW) * k + SW) / 2), ny = pull(k === 1 ? cy : 12 + (cy - 12) * k, ((h - SW) * k + SW) / 2);
  if (k < 1 || Math.abs(nx - cx) > .004 || Math.abs(ny - cy) > .004) for (const p of PARTS) t[p] = move(t[p], nx - cx * k, ny - cy * k, k); return t;
}
export function build(raw: Drawing, badge?: Badge): Pair {
  const q = prepare(raw), notes: string[] = [], room = badge ? roomOf(badge) : [], stop = badge ? grow(room, H) : [], far = badge ? grow(room, WALL + H) : [];
  const bs = subs(q.b), B0 = region(q.b); let front: string[] = []; const holes: Hole[] = [], asked = q.as ?? {}; let nth = 0;
  // What is set into the main part, and what stands before or beside it.
  const inset0 = grow(B0, .06); for (const d of subs(q.s)) { const a = region(d), i = nth++, c = area(both(a, B0)); if (!q.x && c > area(a) * .97) holes.push({ d, a, how: asked[i] ?? 'ring' }); else front.push(d); }
  const S0 = region(front.join('')), lap = front.length > 0 && area(both(S0, B0)) > .02, over = lap && !!q.x, body0 = join(B0, S0), rim = grow(body0, H);
  const open: string[] = []; for (const d of subs(q.d)) { const i = nth, closed = /Z/.test(d); if (closed) nth++; const a = closed ? region(d) : []; if (closed && area(a) > .4 && area(both(a, body0)) > area(a) * .97) holes.push({ d, a, how: asked[i] ?? 'ring' }); else open.push(d); }
  for (const d of subs(q.o)) open.push(d);
  // Inner parts: a small one is an opening, a large one a line around a solid middle. Inside an opening things are solid again.
  holes.sort((x, y) => area(y.a) - area(x.a)); const ids = new Map(holes.map((h) => [h, Object.keys(asked).length]));
  void ids; void inset0;
  for (const h of holes) { const up = holes.filter((p) => p !== h && area(p.a) > area(h.a) + .01 && area(both(p.a, h.a)) > area(h.a) * .97).pop(); if (up?.how === 'open') { h.how = 'solid'; continue; } if (h.how === 'ring' && !Object.values(asked).length && inradius(h.a) < 3.3) h.how = 'open'; }
  // Next to a badge a small part stays whole or goes, in both styles.
  const kept = holes.filter((h) => { if (!badge) return true; const c = area(both(h.a, stop)); if (c < .01 && apart(h.a, room, 3) >= (h.how === 'ring' ? H + .9 : 1.3)) return true; if (h.how === 'ring' && c < area(h.a) * .75) return true; notes.push(`part gone ${area(h.a).toFixed(1)}`); return false; });
  // The outline.
  const cutS = join(stop, []), cutB = lap ? join(stop, S0) : stop, ahead = q.front ? region(q.front) : [], nook = ahead.length ? (() => { const e = ext(ahead), x = (e[0] + e[2]) / 2, y = (e[1] + e[3]) / 2; return [box(x > 12 ? x : -9, y > 12 ? y : -9, x > 12 ? 40 : x + 9, y > 12 ? 40 : y + 9)]; })() : [], slash = join(q.over ? inked(q.over, SW + 2 * GAP) : [], settle(join(grow(ahead, GAP), nook[0] ?? []), 3)), slashed = slash.length ? join(q.over ? inked(q.over, SW + 2 * GAP + SW) : [], grow(settle(join(grow(ahead, GAP), nook[0] ?? []), 3), H)) : [];
  const least = (l: Run[], m = 1.6) => l.filter((r) => r.whole || r.len >= m || (notes.push(`stub ${r.len.toFixed(1)}`), false));
  let lb = least(runs(q.b, join(cutB, slashed))); const ls = least(runs(front.join(''), join(cutS, slashed)));
  // The solid.
  const Sb = grow(S0, H), raws = grow(B0, H), layers: Region[] = []; if (bs.length) layers.push(over ? minus(raws, grow(Sb, GAP)) : raws); if (front.length) layers.push(Sb);
  let body = layers.flatMap((l, i) => { const base = i ? Sb : raws, cut = minus(minus(l, room), slash); return over && !i ? clean(cut, base, notes) : clean(cut, l, notes); }); if (layers.length > 1 && !over) body = join(body);
  // Where two parts share an edge, the line between them is a cut that stops short of the outside.
  const seams = !over && (front.length > 0 || bs.length > 1) ? runs(text(runs(q.b, lap ? S0 : [])) + front.join(''), minus(ALL, minus(grow(body, -(WALL + H)), [...slashed, ...(badge ? far : [])]))).filter((r) => r.whole || r.len > 2.7) : [];
  // Strokes: outside the body they are solid, inside it they are cuts that stop short of the edge.
  // A cut keeps the same distance from an opening as it does from the outside.
  const windows = kept.filter((h) => h.how === 'open').flatMap((h) => grow(h.a, .45)), shy = windows.length ? grow(windows, WALL + H) : [];
  const inWindow = (r: { d: string }) => { const i = inked(r.d, .3); return area(both(i, windows)) > area(i) * .6; };
  /** A line that only brushes past the badge stays whole instead of being pinched for a moment. */
  const near = badge ? grow(room, H + .72) : [], brush = (d: string, away: Region) => { const l = runs(d, away); return l.length > 1 && away === far && runs(d, near).length < l.length ? runs(d, near) : l; };
  const inner = grow(body0, -.02), deep = grow(body0, -(WALL)), notdeep = minus(ALL, deep), solidRuns: Run[] = [], cutRuns: Run[] = [], lineRuns: Run[] = [];
  for (const d of open) {
    const all = badge ? runs(d, slashed) : [{ a: [0, 0], b: [0, 0], d, len: length(segs(d)[0]), whole: true, from: 0 } as Run], own = all.reduce((t, r) => t + r.len, 0);
    for (const piece of all) {
      const inside = body0.length ? runs(piece.d, notdeep) : [], out = body0.length ? runs(piece.d, inner) : [piece];
      const inLen = inside.reduce((t, r) => t + r.len, 0), dot = piece.len < .02;
      if (!badge) { lineRuns.push(...(slash.length ? least(runs(piece.d, slashed), 1) : [piece])); }
      else if (dot) { if (within(grow(room, dot && within(body0, ...segs(piece.d)[0].start) ? H + .9 : H), ...segs(piece.d)[0].start)) { notes.push('dot gone'); continue; } lineRuns.push(piece); }
      else { const l = brush(piece.d, inLen > piece.len * .5 ? far : stop), left = l.reduce((t, r) => t + r.len, 0); if (left < Math.min(1.2, own * .7) || (left < own * .34 && left < 3)) { notes.push(`line gone ${left.toFixed(1)}/${own.toFixed(1)}`); continue; } lineRuns.push(...least(l, 1)); }
      const lim = badge ? join(notdeep, far) : notdeep; if (dot ? within(body0, ...segs(piece.d)[0].start) : inside.length) { if (dot) cutRuns.push(piece); else for (const r of badge && brush(piece.d, far).length < runs(piece.d, far).length ? runs(piece.d, notdeep) : runs(piece.d, slash.length ? join(lim, slashed) : lim)) { if (!r.whole && r.len <= .7) continue; const own = shy.length && !inWindow(r) ? runs(r.d, shy).filter((t) => t.len > .4) : []; cutRuns.push(...(own.length ? own : [r])); } }
      if (dot ? !within(body0, ...segs(piece.d)[0].start) : out.length) solidRuns.push(...(dot ? [piece] : runs(piece.d, badge ? join(inner, stop) : slash.length ? join(inner, slashed) : inner)).filter((r) => r.whole || r.len > .1));
    }
  }
  if (q.cut) cutRuns.push(...runs(q.cut, badge ? join(notdeep, far) : notdeep).filter((r) => r.whole || r.len > .5));
  const dotsOf = (d: string | undefined) => (d ? pieces(region(d)) : []).filter((p) => { if (!badge) return true; const ok = apart(p, room, 3) >= .9 && area(both(p, room)) < .01; if (!ok) notes.push(`mark gone ${area(p).toFixed(1)}`); return ok; });
  const fs = dotsOf(q.f), gs = dotsOf(q.g), F = fs.flat(), G = gs.flat(), keepAll = !badge, dots = keepAll ? tidy([q.f, q.g, q.front].filter(Boolean).map((d) => abs(d!)).join('')) : [...fs, ...gs].map((p) => arcs(p)).join('') + (q.front ? abs(q.front) : '');
  // Openings, rings and what lies in them.
  const safe = grow(body, -SW), openings = kept.filter((h) => h.how === 'open').reduce((t, h) => join(t, both(grow(h.a, .45), safe)), [] as Region), solidIn = kept.filter((h) => h.how === 'solid').reduce((t, h) => join(t, grow(h.a, .45)), [] as Region);
  const reach = grow(body, -(WALL + H)), ringRuns = kept.filter((h) => h.how === 'ring').flatMap((h) => runs(h.d, minus(ALL, reach))).filter((r) => r.whole || r.len > .5);
  const inOpen = (r: { d: string }) => { if (!openings.length) return false; const i = inked(r.d, .3); return area(both(i, openings)) > area(i) * .6; };
  const cuts = join(inked(text(cutRuns.filter((r) => !inOpen(r))), SW), inked(text(ringRuns), SW), inked(text(seams), SW)), ink = inked(text(cutRuns.filter(inOpen)), SW), Fin = F.length && openings.length ? both(F, openings) : [], Fcut = F.length ? minus(F, openings) : [];
  let fill = body.length ? minus(body, cuts) : []; if (Fcut.length) fill = minus(fill, Fcut); if (openings.length) fill = join(minus(fill, minus(openings, solidIn)), ink, Fin);
  if (solidRuns.length) fill = join(fill, inked(text(solidRuns), SW)); if (G.length) fill = join(fill, G); if (q.over) fill = join(fill, inked(q.over, SW)); if (ahead.length) fill = join(fill, ahead); if (badge && fill.length) fill = minus(fill, room);
  if (body.length && (cuts.length || openings.length)) fill = tidyCrumbs(fill, notes);
  // An outline goes with the solid piece it belongs to.
  if (badge) { const all = grow(body, .3); lb = lb.filter((r) => { const i = inked(r.d, .4), ok = r.whole || area(both(i, all)) > area(i) * .6; if (!ok) notes.push(`edge gone ${r.len.toFixed(1)}`); return ok; }); }
  if ((badge || slash.length) && body.length) { const ink = inked(text(lb) + text(ls), SW), gone = pieces(body).filter((p) => size(p) < 12 && area(both(ink, p)) < .2); if (gone.length) { notes.push(`piece gone ${gone.map((p) => size(p).toFixed(1)).join(' ')}`); fill = minus(fill, grow(gone.flat(), .02)); } }
  const ringLines = kept.flatMap((h) => (badge ? runs(h.d, h.how === 'ring' ? stop : []) : [{ d: h.d }])), line = tidy(text(lb) + text(ls) + text(ringLines) + text(lineRuns) + (q.over ? abs(q.over) : ''));
  return { fill: arcs(fill), line, dots, badge, mark: badge ? arcs(solidBadge(badge)) : undefined, notes, cutLine: slash.length > 0 };
}
const tidyCrumbs = (a: Region, notes: string[]): Region => pieces(a).filter((p) => { const ok = size(p) > .5; if (!ok) notes.push(`speck ${size(p).toFixed(2)}`); return ok; }).flat();
const svg = (inner: string, px = 24) => `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 24 24" fill="none">${inner}</svg>`;
export const fillSvg = (r: Pair, px?: number) => svg(`<path fill="currentColor" fill-rule="evenodd" d="${r.fill}"/>${r.mark ? `<path fill="currentColor" fill-rule="evenodd" d="${r.mark}"/>` : ''}`, px);
export const lineSvg = (r: Pair, px?: number) => { const b = r.badge, solid = b?.solid ? (b.cut ? r.mark! : tidy(b.solid)) : ''; return svg((r.line || b?.stroke ? `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="${r.line}${b?.stroke ? tidy(abs(b.stroke)) : ''}"/>` : '') + (r.dots || solid ? `<path fill="currentColor" fill-rule="evenodd" d="${r.dots}${solid}"/>` : ''), px); };
/** What a machine can see: thin walls, narrow gaps, anything past the grid, silhouettes that differ, an uneven badge gap. */
export function measure(r: Pair, /** A symbol inside an object is drawn finer than a whole icon. */ fine = false): string[] {
  const out: string[] = [], F = region(r.fill), mark = solidBadge(r.badge), line = join(inked(r.line, SW), region(r.dots)), near = r.badge ? grow(mark, 2.5) : []; if (!F.length) return ['empty'];
  for (const [k, a] of [['fill', F], ['line', line]] as const) { const e = ext(a); if (e[0] < 1.97 || e[1] < 1.97 || e[2] > 22.03 || e[3] > 22.03) out.push(`${k} off grid ${e.map((v) => v.toFixed(1)).join(' ')}`); }
  const thin = pieces(minus(F, grow(soften(F, fine ? .36 : .45), .04))).reduce((t, p) => t + (size(p) > .05 ? size(p) : 0), 0); if (thin > (fine ? .9 : .25)) out.push(`thin wall ${thin.toFixed(2)}`);
  const slit = cramped(F, fine ? .4 : .5), tight = cramped(line, fine ? .36 : .45); if (slit > 3) out.push(`narrow cut ${slit.toFixed(2)}`); if (tight > 2.6) out.push(`lines close ${tight.toFixed(2)}`);
  const a = minus(filled(F), near), b = minus(filled(line), near), more = size(minus(a, grow(b, .06))), less = size(minus(b, grow(settle(a, .8), .06))); if (more > .3 && !r.badge && !r.cutLine) out.push(`fill wider ${more.toFixed(1)}`); if (less > 1 && !r.badge && !r.cutLine) out.push(`line wider ${less.toFixed(1)}`);
  if (r.badge) { const g = [apart(F, mark, 3), apart(line, mark, 3)]; if (g.some((v) => v < 1.47)) out.push(`gap ${g.map((v) => v.toFixed(2)).join('/')}`); if (Math.max(...g) > 2.2) out.push(`badge far ${g.map((v) => v.toFixed(2)).join('/')}`); }
  const small = pieces(F).map(size).filter((s) => s < (fine ? .55 : 1.4)); if (small.length) out.push(`small piece ${small.map((s) => s.toFixed(1)).join(' ')}`); void solidOnly; return out;
}
export type { Seg };
