import type { Glyph, Shape } from './types';
import type { Pair } from './pair/kit';
import { autoColors, dark, deeper, light, paleness, safeColor, HEX } from './color';
import { gridPath, halftone, pixelGrid, polys, spaces } from './raster';
import { bounds, distance, flatten, halves, inside, rings, splitSubs, tidy, type Bounds } from './path';
import { GAP, half, layered, light as slim, opened, parted, room, roominess, solids, weight, within, type Fitted } from './parts';
import { grow, inked, join as joined, minus, outlineOf, region } from './solid';
import { pairOf } from './pair/drawn';
import { motionCss, originOf, PEN, penAt, poseAt, poseAttrs, resolveTracks, type Motion, type Part, type Pose } from './motion';

export const STYLES = ['glass', 'layered', 'color', 'pixel', 'halftone', 'duotone', 'line', 'outline', 'outline-duo', 'fill', 'fill-duo', 'soft', '3d'] as const;
export type StyleId = (typeof STYLES)[number];
export const STYLE_INFO: Record<StyleId, { name: string; note: string; group: 'Rich' | 'Texture' | 'Line' | 'Solid'; stroke: number; sound: string }> = {
  glass: { name: 'Glass', note: 'Tinted glass inside the silhouette, with a clear edge and one reflection', group: 'Rich', stroke: 1.5, sound: 'glass-chime' },
  layered: { name: 'Layered', note: 'Shadow, plate, body, highlight and detail as separate groups', group: 'Rich', stroke: 1.5, sound: 'layered-tap' },
  color: { name: 'Color', note: 'Flat multicolor with a shade plane', group: 'Rich', stroke: 1.6, sound: 'soft-hover' },
  soft: { name: 'Soft', note: 'Matte clay with an inner glow', group: 'Rich', stroke: 1.7, sound: 'soft-hover' },
  '3d': { name: '3D-inspired', note: 'Extruded solid with a lit face', group: 'Rich', stroke: 1.6, sound: 'object-spatial' },
  pixel: { name: 'Pixel', note: 'Redrawn on a 16, 24 or 32 cell grid', group: 'Texture', stroke: 1.5, sound: 'pixel-tick' },
  halftone: { name: 'Halftone', note: 'Editorial dot screen with a light direction', group: 'Texture', stroke: 1.25, sound: 'soft-hover' },
  line: { name: 'Line', note: '1.5 unit stroke, round caps and joins', group: 'Line', stroke: 1.5, sound: 'line-tick' },
  outline: { name: 'Outline', note: '2 unit stroke, round caps and joins', group: 'Line', stroke: 2, sound: 'line-tick' },
  'outline-duo': { name: 'Outline Duo', note: 'Two stroke colors split by part', group: 'Line', stroke: 1.5, sound: 'line-tick' },
  fill: { name: 'Fill', note: 'Solid silhouette with details cut through', group: 'Solid', stroke: 1.5, sound: 'soft-hover' },
  'fill-duo': { name: 'Fill Duo', note: 'Solid shapes at two strengths', group: 'Solid', stroke: 1.5, sound: 'soft-hover' },
  duotone: { name: 'Duotone', note: 'Tinted body under a crisp line', group: 'Solid', stroke: 1.5, sound: 'line-tick' },
};
export interface LayerEdit { hidden?: boolean; opacity?: number; color?: string }
export interface RenderOptions {
  style?: StyleId; size?: number; color?: string; color2?: string; stroke?: number;
  cap?: 'round' | 'square' | 'butt'; join?: 'round' | 'miter' | 'bevel';
  padding?: number; rotate?: number; opacity?: number; background?: string; radius?: number;
  shadow?: number; blur?: number; tone?: number; density?: number; contrast?: number; pixels?: 16 | 24 | 32;
  gradient?: { from: string; to: string; angle: number } | null;
  layers?: Record<string, LayerEdit>; order?: string[];
  motion?: Motion | null; trigger?: Motion['trigger']; time?: number;
  uid?: string; title?: string; xmlns?: boolean;
  /** Prefix for gradients, clips and filters. Worked out from the look, so the same icon in two styles never shares one. */ ref?: string;
}
export interface Layer { name: string; part: Exclude<Part, 'all'>; markup: string }
const f = (v: number) => String(Math.round(v * 1000) / 1000);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const FULL = 'x="-6" y="-6" width="36" height="36"';
const isRich = (s: StyleId) => ['glass', 'layered', 'color', 'soft', '3d'].includes(s);
const tidied = new WeakMap<Shape, Shape>();
const split = new Map<string, [string, string]>();
/** Two tones for artwork made of strokes, following how it is built: shaft and head within each arrow, every other bar in a list, one arm and the other in a chevron. */
const tones = (d: string): [quiet: string, strong: string] => {
  let t = split.get(d); if (t) return t; const l = splitSubs(d);
  if (l.length < 2) t = halves(d);
  else {
    const p = l.map((x) => flatten(x)), ends = p.map((x) => x.flatMap((k) => [k.pts[0], k.pts[k.pts.length - 1]])), team = l.map((_, i) => i);
    for (let i = 0; i < l.length; i++) for (let j = 0; j < i; j++) if (team[i] !== team[j] && (ends[i].some(([x, y]) => distance(p[j], x, y) < .8) || ends[j].some(([x, y]) => distance(p[i], x, y) < .8))) { const a = team[i], b = team[j]; team.forEach((v, k) => { if (v === a) team[k] = b; }); }
    const teams = [...new Set(team)], sizes = teams.map((v) => team.filter((x) => x === v).length), quiet = new Set<number>();
    if (sizes.every((n) => n === 1)) l.forEach((_, i) => { if (i % 2) quiet.add(i); });
    else teams.forEach((v, k) => { if (sizes[k] > 1) quiet.add(team.indexOf(v)); });
    t = [l.filter((_, i) => quiet.has(i)).join(''), l.filter((_, i) => !quiet.has(i)).join('')];
  }
  split.set(d, t); return t;
};
const paired = new WeakMap<Shape, Shape>();
/** Where the parts of `s` begin once they have joined `b`. Motion keeps using the names the drawing was made with. */
const joinedAt = new WeakMap<Shape, number>();
const toJoined = (q: Shape, n: string) => { const at = joinedAt.get(q); return at !== undefined && n[0] === 's' ? `b${at + +n.slice(1)}` : n; }, fromJoined = (q: Shape, n: string) => { const at = joinedAt.get(q); return at !== undefined && n[0] === 'b' && +n.slice(1) >= at ? `s${+n.slice(1) - at}` : n; };
/** Matching parts that stand apart, such as two headphone cups, are one kind of thing and share one treatment. */
const pair = (q: Shape): Shape => {
  let t = paired.get(q); if (t) return t; t = q;
  if (q.b && q.s && !q.x) { const area = ([a, b, c, d]: Bounds) => (c - a) * (d - b), B = splitSubs(q.b).map(bounds), A = splitSubs(q.s).map(bounds), apart = A.every((x) => B.every((y) => x[0] > y[2] + 1 || x[2] < y[0] - 1 || x[1] > y[3] + 1 || x[3] < y[1] - 1)), big = Math.max(...B.map(area)); if (apart && A.every((x) => area(x) > big * .5 && area(x) < big * 2)) { t = { ...q, b: q.b + q.s, s: undefined }; joinedAt.set(t, B.length); joinedAt.set(q, B.length); } }
  paired.set(q, t); return t;
};
const clean = (s: Shape): Shape => { let t = tidied.get(s); if (!t) { t = { ...s }; for (const k of ['b', 's', 'd', 'o', 'f', 'g', 'k', 'ho', 'hg'] as const) if (t[k]) t[k] = tidy(t[k]!); tidied.set(s, t); } return t; };

const contains = (q: Shape) => {
  const box = (k: 'b' | 's') => { const p = polys(q)[k]!.flatMap((x) => x.pts), xs = p.map((v) => v[0]), ys = p.map((v) => v[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  const b = box('b'), s = box('s');
  return s[0] > b[0] + .8 && s[1] > b[1] + .8 && s[2] < b[2] - .8 && s[3] <= b[3];
};
const object = (id: string) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('').replace(/^\d/, (n) => `N${n}`);
/** Layers are named after the thing drawn: Bell-Body, Bell-Highlight, FolderLock-Status. */
export const layerName = (id: string, role: string, badge = false) => `${object(id)}-${badge && role === 'Accent' ? 'Status' : badge && role === 'Marks' ? 'Status-Fill' : role === 'Main-Shape' ? 'Body' : role}`;
/** The role behind a layer name, so edits saved under either name keep working. */
const roleOf = (id: string, name: string) => { const p = `${object(id)}-`; if (!name.startsWith(p)) return name; const r = name.slice(p.length); return r === 'Body' ? 'Main-Shape' : r === 'Status' ? 'Accent' : r === 'Status-Fill' ? 'Marks' : r; };
/** How much heavier than a plain stroke a status is drawn, so it holds up next to a solid body. */
const STATUS_WEIGHT: Partial<Record<StyleId, number>> = { layered: 1.45, '3d': 1.4, glass: 1.45, soft: 1.35, color: 1.3, fill: 1.15, 'fill-duo': 1.15, halftone: 1.2 };
/** Fill: one clean solid. While an icon moves, the parts that move are set free; at rest they add up to the same picture. */
const solidLayers = (q: Shape, r: Pair, glyph: Pick<Glyph, 'id' | 'base'>, o: RenderOptions, uid: string, moves: Set<string> | null) => {
  const main = o.gradient && HEX.test(o.gradient.from) && HEX.test(o.gradient.to) ? `url(#${uid}-user)` : safeColor(HEX.test(o.layers?.['Main-Shape']?.color ?? '') ? o.layers!['Main-Shape'].color : o.color, 'currentColor'), from = new Map<string, string>(), P = (d: string, c = main) => (d ? `<path d="${d}" fill="${c}" fill-rule="evenodd" data-ink=""/>` : ''), S = (d: string, c = main) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>`;
  let defs = ''; if (main.startsWith('url')) { const g = o.gradient!, t = ((g.angle - 90) * Math.PI) / 180, dx = -Math.sin(t) * 10, dy = Math.cos(t) * 10; defs = `<linearGradient id="${uid}-user" gradientUnits="userSpaceOnUse" x1="${f(12 - dx)}" y1="${f(12 - dy)}" x2="${f(12 + dx)}" y2="${f(12 + dy)}"><stop stop-color="${g.from}"/><stop offset="1" stop-color="${g.to}"/></linearGradient>`; }
  let body = P(r.fill), extra = '';
  if (moves?.size) {
    const { still, loose } = r.free(new Set([...moves].map((n) => toKit(q, n)))), cuts = loose.filter((l) => l.kind === 'cut' || l.kind === 'hole'), solid = loose.filter((l) => l.kind === 'solid'), strokes = loose.filter((l) => l.kind === 'stroke'); for (const l of loose) from.set(l.d, l.name);
    if (loose.length) { body = P(still) + solid.filter((l) => /^[bs]/.test(l.name)).map((l) => P(l.d)).join(''); if (cuts.length) body = `<mask id="${uid}-cuts" maskUnits="userSpaceOnUse" ${FULL}><path d="M-6-6H30V30H-6Z" fill="#fff"/>${cuts.map((l) => (l.kind === 'cut' ? S(l.d, '#000') : P(l.d, '#000'))).join('')}</mask><g mask="url(#${uid}-cuts)">${body}</g>`; extra = strokes.map((l) => S(l.d)).join('') + solid.filter((l) => !/^[bs]/.test(l.name)).map((l) => P(l.d)).join(''); }
  }
  const layers: Layer[] = [{ name: layerName(glyph.id, 'Main-Shape', !!glyph.base), part: 'body', markup: body }]; if (extra) layers.push({ name: layerName(glyph.id, 'Accent'), part: 'detail', markup: extra });
  return { layers: layers.filter((l) => l.markup), defs, c1: main, c2: main, from };
};
/** With something in front, the free strokes and marks of the object go by `h` and `j`. The drawing engine keeps the plain names. */
const toKit = (q: Shape, n: string) => (!q.k ? toJoined(q, n) : n.replace(/^([ohgj])(\d+)$/, (_, k: string, i: string) => ({ o: q.m ? '-' : 'over', g: q.m ? '-' : 'front', h: 'o', j: 'g' })[k] + i));
const fromKit = (q: Shape, n: string) => (!q.k ? fromJoined(q, n) : n.replace(/^(over|front|o|g)(\d+)$/, (_, k: string, i: string) => ({ over: 'o', front: 'g', o: 'h', g: 'j' })[k] + i));
const NONE = new Set<string>();
const ROLE = { b: 'b', s: 's', d: 'd', o: 'o', f: 'f', g: 'g', h: 'ho', j: 'hg' } as const, SOLO = /^[bsdofghj]\d+$/;
/** The pieces a motion moves by themselves. Drawing the whole icon again means every stroke of it. */
const movesOf = (q: Shape, mo: Motion): Set<string> => new Set(mo.tracks.some((t) => t.part === 'all' && t.prop === 'draw') ? (['d', 'o', 'h'] as const).flatMap((k) => (q[ROLE[k]] ? splitSubs(q[ROLE[k]]!).map((_, i) => `${k}${i}`) : [])) : mo.tracks.map((t) => t.part).filter((x) => SOLO.test(x)));
const boxes = new WeakMap<Shape, Shape>();
/** The same clear space as a closed path, for the style that works in cells. */
/** Two cells for a free stroke, unless that would close a space or join two parts of the drawing. */
const pens = new Map<string, boolean>(), pen = (o: string, n: number): boolean => { const key = `${n}|${o}`; let v = pens.get(key); if (v === undefined) { const t = (wide: boolean) => spaces(pixelGrid({ o }, n, wide), n).join(); pens.set(key, v = t(true) === t(false)); } return v; };
const boxed = (q: Shape, status: boolean): Shape => { let t = boxes.get(q); if (!t) boxes.set(q, t = { ...q, k: outlineOf(room(q, status, .75 + GAP)) }); return t; };
/** Only the status is called Status. Strokes of the object it belongs to keep their own names. */
const hosts = (l: Layer[]): Layer[] => l.map((x) => ({ ...x, name: x.name.replace(/-Status(-Fill)?$/, (_, fill) => (fill ? '-Marks' : '-Accent')) }));
/** Build the named layers of an icon in one style, plus the defs they rely on. */
export function buildLayers(glyph: Pick<Glyph, 'id' | 'category' | 'shape' | 'base'>, given: RenderOptions = {}): { layers: Layer[]; defs: string; c1: string; c2: string; from: Map<string, string> } {
  const o = given.layers ? { ...given, layers: Object.fromEntries(Object.entries(given.layers).map(([k, v]) => [roleOf(glyph.id, k), v])) } : given;
  const style = o.style ?? 'line', q = 'from' in glyph.shape ? glyph.shape : pair(clean(glyph.shape)), uid = o.ref ?? o.uid ?? 'lm', info = STYLE_INFO[style];
  // The line styles and Fill come straight from the shared drawing: the same skeleton as strokes, and as one clean solid.
  if (q.p && (info.group === 'Line' || style === 'fill')) {
    const w = info.group === 'Line' ? Math.round((o.stroke ?? info.stroke) * 20) / 20 : 1.5, r = pairOf(q, w)!, moves = style === 'fill' && o.motion ? movesOf(q, o.motion) : null, base = { ...glyph, shape: { ...r.parts, from: r.from } as Fitted }, next = { ...given, style, uid, layers: o.layers, stroke: w };
    const host = style === 'fill' ? solidLayers(q, r, glyph, o, uid, moves) : buildLayers(base, next);
    if (!q.m) return host; const col = safeColor(HEX.test(o.layers?.Accent?.color ?? '') ? o.layers!.Accent.color : o.color, 'currentColor');
    const mark = (q.o ? `<path d="${q.o}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="${o.cap ?? 'round'}" stroke-linejoin="${o.join ?? 'round'}" pathLength="1"/>` : '') + (q.g ? `<path d="${q.g}" fill="${col}" fill-rule="evenodd" data-ink=""/>` : '');
    return { ...host, layers: [...hosts(host.layers), { name: layerName(glyph.id, 'Accent', true), part: 'detail', markup: `<g data-status="">${style === 'fill' && !o.motion ? `<path d="${r.mark}" fill="${col}" fill-rule="evenodd"/>` : mark}</g>` }] };
  }
  if (q.k && style !== 'pixel') {
    // What stands in front is drawn once, and the drawing behind it is opened up around that contour. The cut is part of the paths, so there is no mask to lose.
    const w = o.stroke ?? info.stroke, k = q.m ? 1.5 / w : STATUS_WEIGHT[style] ?? 1, fine = (k: number) => (q.m ? 1.5 : slim(q, w * (q.g ? Math.min(k, .95) : k))), solid = style === 'fill' || style === 'fill-duo', flat = info.group === 'Line' || style === 'duotone' || style === 'halftone';
    const shape = opened(q, { half: fine(k) / 2, rim: flat ? 0 : solid ? w / 2 : .45, line: style === 'halftone' ? w * .8 : w, free: solid ? w * (q.b ? 1.3 : 1.9) : style === 'glass' ? w * 1.45 : isRich(style) ? w * 1.4 : w, cap: o.cap ?? 'round', solid, holes: style === 'fill', status: !!glyph.base });
    if (o.motion) for (const k of ['b', 's'] as const) for (const x of shape[k] ? splitSubs(shape[k]!) : []) if (!shape.from.has(x)) { const n = origin(q, x); if (n) shape.from.set(x, n); }
    const host = buildLayers({ ...glyph, shape }, { ...given, style, uid, layers: o.layers }), col = safeColor(o.color, isRich(style) && HEX.test(host.c1) ? host.c1 : 'currentColor'), sig = HEX.test(o.layers?.Accent?.color ?? '') ? o.layers!.Accent.color! : col, { defs } = host;
    const paint = (c: string, k = 1) => (q.o ? `<path d="${q.o}" fill="none" stroke="${c}" stroke-width="${f(fine(k))}" stroke-linecap="${o.cap ?? 'round'}" stroke-linejoin="${o.join ?? 'round'}" pathLength="1"/>` : '') + (q.g ? `<path d="${q.g}" fill="${c}" fill-rule="evenodd" data-ink=""/>` : '');
    const at = (x: number, y: number, m: string, extra = '') => `<g transform="translate(${f(x)} ${f(y)})"${extra}>${m}</g>`, tone1 = isRich(style) ? deeper(sig, .18) : sig, low = dark(sig, .5);
    // A status is small, so it stays one solid colour. Only the material changes with the style.
    const status = style === 'layered' ? at(.35, .55, paint(low, 1.45)) + paint(tone1, 1.45) : style === '3d' ? [4, 3, 2, 1].map((i) => at(i * .14, i * .2, paint(low, 1.4))).join('') + paint(sig, 1.4) : style === 'glass' ? at(0, .5, paint(low, 1.45), ' opacity=".25"') + paint(tone1, 1.45) + (q.o ? at(-.15, -.3, `<path d="${q.o}" fill="none" stroke="#fff" stroke-width=".4" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>`) : '') : style === 'soft' ? paint(tone1, 1.35) : style === 'color' ? paint(tone1, 1.3) : style === 'fill' || style === 'fill-duo' ? paint(sig, 1.35) : style === 'halftone' ? paint(sig, 1.2) : paint(sig);
    return { layers: [...hosts(host.layers), { name: layerName(glyph.id, 'Accent', true), part: 'detail', markup: `<g data-status="">${status}</g>` }], defs, c1: host.c1, c2: host.c2, from: host.from };
  }
  if (/^(color|layered|soft|3d)$/.test(style)) { const now = 'from' in q ? (q as Fitted) : layered(q), air = parted(now, .8); if (air !== now) return buildLayers({ ...glyph, shape: { ...air, parted: true } as Fitted }, given); }
  // Dots alone, as in More: in the line styles they stay dots, everywhere else they are the body.
  const dots = !q.b && !q.o && !q.s && !!q.g; if (dots && info.group !== 'Line' && style !== 'pixel' && style !== 'fill-duo') return buildLayers({ ...glyph, shape: { b: q.g, p: q.p, k: undefined } }, given);
  const auto = autoColors(glyph.id, glyph.category, glyph.base), rich = isRich(style);
  let c1 = safeColor(o.color, rich ? auto[0] : 'currentColor'), c2 = safeColor(o.color2, rich ? (o.color && HEX.test(c1) ? light(c1, .5) : auto[1]) : c1);
  if (rich && !HEX.test(c1)) c1 = auto[0];
  if (rich && !HEX.test(c2)) c2 = auto[1];
  const sw = o.stroke ?? info.stroke, cap = o.cap ?? 'round', join = o.join ?? 'round';
  const tone = o.tone ?? .3, layers: Layer[] = [], movers = o.motion ? movesOf(glyph.shape, o.motion) : NONE; let defs = '';
  const ink = (name: string, d: string) => (HEX.test(o.layers?.[name]?.color ?? '') ? o.layers![name].color! : d);
  const S = (d: string, col: string, w = sw, x = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="${cap}" stroke-linejoin="${join}" pathLength="1"${x}/>`;
  // Closed shapes carry a matching outline so solid and line styles share one silhouette.
  const F = (d: string, col: string, w = sw, x = '') => `<path d="${d}" fill="${col}" fill-rule="evenodd"${w ? ` stroke="${col}" stroke-width="${f(w)}" stroke-linejoin="${join === 'miter' ? 'miter' : 'round'}"` : ''} data-ink=""${x}/>`;
  const P = (d: string, col: string, x = '') => `<path d="${d}" fill="${col}" fill-rule="evenodd" data-ink=""${x}/>`;
  const add = (name: string, part: Layer['part'], ...m: (string | false | undefined)[]) => { const s = m.filter(Boolean).join(''), was = movers.size ? layers.find((l) => l.name === name && l.part === part) : undefined; if (was) was.markup += s; else if (s) layers.push({ name, part, markup: s }); };
  const lin = (id: string, a: string, b: string, ang = 90, oa = 1, ob = 1) => {
    const t = ((ang - 90) * Math.PI) / 180, dx = -Math.sin(t) * 10, dy = Math.cos(t) * 10;
    defs += `<linearGradient id="${uid}-${id}" gradientUnits="userSpaceOnUse" x1="${f(12 - dx)}" y1="${f(12 - dy)}" x2="${f(12 + dx)}" y2="${f(12 + dy)}"><stop stop-color="${a}"${oa < 1 ? ` stop-opacity="${oa}"` : ''}/><stop offset="1" stop-color="${b}"${ob < 1 ? ` stop-opacity="${ob}"` : ''}/></linearGradient>`;
    return `url(#${uid}-${id})`;
  };
  const clip = (id: string, d: string, rest = '') => { defs += `<clipPath id="${uid}-${id}"><path d="${d}" clip-rule="evenodd"/>${rest}</clipPath>`; return ` clip-path="url(#${uid}-${id})"`; };
  const blur = (id: string, sd: number) => { defs += `<filter id="${uid}-${id}" filterUnits="userSpaceOnUse" ${FULL}><feGaussianBlur stdDeviation="${sd}"/></filter>`; return ` filter="url(#${uid}-${id})"`; };
  const G = (inner: string, attrs: string) => (attrs ? `<g${attrs}>${inner}</g>` : inner);
  const grad = o.gradient && HEX.test(o.gradient.from) && HEX.test(o.gradient.to) ? lin('user', o.gradient.from, o.gradient.to, o.gradient.angle) : null;
  const main = grad ?? c1;
  const solidOpen = !q.b; // stroke-only glyphs need extra weight in solid styles
  /** How heavy a drawing made of strokes alone becomes. One with little room inside, such as a bicycle, stays slimmer so its spaces remain open. */
  const roomy = roominess(q), stout = (m: number) => sw * (Math.min(m, 1.15) + (m - Math.min(m, 1.15)) * roomy);
  /** Closed parts, with each one that moves by itself drawn on its own: its shine, its shade and its edge go along. `stack` draws every piece on its own, so one lying on another throws its shade on it. */
  const each = (k: 'b' | 's', draw: (d: string, id: string, tag: (m: string) => string, alone: boolean) => void, stack = false) => {
    const d = q[k]!, l = splitSubs(d), of = rings(l), named = l.map((x, i) => ((q as Fitted).from?.get(x) ?? fromJoined(q, `${k}${i}`))), runs: [string, string][] = [];
    if (movers.size || stack) l.forEach((x, i) => { if (of[i] !== i) return; const n = movers.has(named[i]) ? named[i] : '', whole = x + l.filter((_, j) => j !== i && of[j] === i).join(''), last = runs[runs.length - 1]; if (!stack && last && last[0] === n) last[1] += whole; else runs.push([n, whole]); });
    if (!stack && !runs.some(([n]) => n)) return draw(d, '', (m) => m, true); runs.forEach(([n, x], i) => draw(x, i ? `-${i}` : '', (m) => (n && m ? `<g data-part="${n}">${m}</g>` : m), runs.length === 1));
  };
  const fit: Fitted = 'from' in q ? (q as Fitted) : layered(q), lb = fit.lb ?? q.b, ls = fit.ls ?? q.s, from = new Map(fit.from);
  if (style === 'line' || style === 'outline' || style === 'outline-duo') {
    const second = style === 'outline-duo' ? (safeColor(o.color2, HEX.test(c1) ? light(c1, .5) : c1)) : main;
    const dim = style === 'outline-duo' && second === c1 ? ' opacity=".42"' : '';
    if (style === 'outline-duo' && !q.s && !q.d && !q.f) {
      // Behind a status a plain object steps back as a whole, and the status carries the strong tone.
      if (dots) { const l = splitSubs(q.g!); add('Secondary-Shape', 'secondary', P(l.filter((_, i) => i % 2).join(''), ink('Secondary-Shape', second), dim)); add('Main-Shape', 'body', P(l.filter((_, i) => !(i % 2)).join(''), ink('Main-Shape', main))); }
      else if (glyph.base && 'from' in q) add('Secondary-Shape', 'secondary', S((lb ?? '') + (q.o ?? ''), ink('Secondary-Shape', second), sw, dim)); else
      if (q.o && q.b) { add('Main-Shape', 'body', S(lb!, ink('Main-Shape', main))); add('Accent', 'detail', S(q.o, ink('Accent', second), sw, dim)); }
      else {
        const [near, far] = tones(q.o ?? lb!);
        add('Secondary-Shape', 'secondary', S(near, ink('Secondary-Shape', second), sw, dim)); add('Main-Shape', 'body', S(far, ink('Main-Shape', main)));
      }
    } else {
      const thin = 'from' in q ? sw : within(fit, sw);
      add('Main-Shape', 'body', q.b && S(lb!, ink('Main-Shape', main)), !q.b && q.o && S(q.o, ink('Main-Shape', main)));
      add('Secondary-Shape', 'secondary', q.s && G(S(ls!, ink('Secondary-Shape', second), thin, dim), ''));
      add('Details', 'detail', (q.d || q.f) && G((q.d ? S(q.d, ink('Details', second), thin, dim) : '') + (q.f ? P(q.f, ink('Details', second), dim) : ''), ''));
      if (q.b) add('Accent', 'detail', q.o && S(q.o, ink('Accent', main)));
    }
    if (style !== 'outline-duo' || !dots) add('Marks', 'detail', q.g && (/* A drawing of dots alone takes the heavier weight in its dots. */ dots && sw > 1.55 ? F(q.g, ink('Marks', main), sw - 1.5) : P(q.g, ink('Marks', main))));
  } else if (style === 'fill' || style === 'fill-duo') {
    const duo = style === 'fill-duo', two = safeColor(o.color2, c1), low = duo && two === c1 ? ` opacity="${f(tone + .05)}"` : '';
    if (dots) { const l = splitSubs(q.g!); add('Secondary-Shape', 'secondary', P(l.filter((_, i) => i % 2).join(''), ink('Secondary-Shape', two), low)); add('Main-Shape', 'body', P(l.filter((_, i) => !(i % 2)).join(''), ink('Main-Shape', main))); }
    else if (solidOpen) {
      const parts = duo ? tones(q.o!) : [];
      if (duo) { add('Secondary-Shape', 'secondary', S(parts[0], ink('Secondary-Shape', two), weight(q, sw), low)); add('Main-Shape', 'body', S(parts.slice(1).join(''), ink('Main-Shape', main), weight(q, sw))); }
      else add('Main-Shape', 'body', S(q.o!, ink('Main-Shape', main), weight(q, sw)));
    } else {
      const flat = duo && !q.s && !q.d && !q.f && !q.o && !glyph.base, a = solids(q as Fitted, sw, duo ? GAP * .72 : GAP, duo ? (q.s ? 'top' : 'none') : 'all'); a.from.forEach((v, k) => from.set(k, v));
      if (flat) { add('Secondary-Shape', 'secondary', P(a.b, ink('Secondary-Shape', two), low)); add('Main-Shape', 'body', P(half(a.b, 12), ink('Main-Shape', main))); }
      else {
        add('Main-Shape', 'body', P(a.b, ink('Main-Shape', duo ? two : main), low));
        const marksOf = (k: 'd' | 'f') => { const l = splitSubs(q[k] ?? ''), of = k === 'f' ? rings(l) : l.map((_, i) => i); return l.map((x, i) => (of[i] === i ? x + l.filter((_, j) => j !== i && of[j] === i).join('') : '')); }, own = { d: marksOf('d'), f: marksOf('f') };
        const free = duo ? [...movers].filter((n) => /^[df]/.test(n) && own[n[0] as 'd'][+n.slice(1)]) : [], cut = (d?: string, m?: string) => { if (!q.s) return (d ? S(d, ink('Details', main), sw * 1.15) : '') + (m ? P(m, ink('Details', main)) : ''); const x = solids({ ...q, d: d || undefined, f: m || undefined, from: new Map() } as Fitted, sw, GAP * .72, 'top').d; return x ? P(x, ink('Details', main)) : ''; };
        // A symbol cut out of the upper part moves as a hole in it. Only a moving icon needs that; a still one is plain shapes.
        const sunk = q.s && a.s && ![...movers].some((n) => n[0] === 's') ? free.filter((n) => { const x = own[n[0] as 'd'][+n.slice(1)]; return !(n[0] === 'd' ? cut(x) : cut(undefined, x)); }) : [], stay = (k: 'd' | 'f') => own[k].filter((_, i) => !sunk.includes(`${k}${i}`)).join('') || undefined;
        add('Secondary-Shape', 'secondary', a.s && (sunk.length ? `<mask id="${uid}-cuts" maskUnits="userSpaceOnUse" ${FULL}><path d="M-6-6H30V30H-6Z" fill="#fff"/>${sunk.map((n) => { const x = own[n[0] as 'd'][+n.slice(1)]; return `<g data-part="${n}">${n[0] === 'd' ? S(x, '#000', sw) : P(x, '#000')}</g>`; }).join('')}</mask><g mask="url(#${uid}-cuts)">${P(solids({ ...q, d: stay('d'), f: stay('f'), from: new Map() } as Fitted, sw, GAP * .72, 'top').s, ink('Secondary-Shape', main))}</g>` : P(a.s, ink('Secondary-Shape', main))));
        if (free.length) { const left = (k: 'd' | 'f') => own[k].filter((_, i) => !free.includes(`${k}${i}`)).join(''), rest = cut(left('d'), left('f')); add('Details', 'detail', rest, ...free.map((n) => { const x = own[n[0] as 'd'][+n.slice(1)], d = n[0] === 'd' ? cut(x) : cut(undefined, x); return d && `<g data-part="${n}">${d}</g>`; })); }
        else if (duo) add('Details', 'detail', q.s ? a.d && P(a.d, ink('Details', main)) : cut(q.d, q.f));
        add('Accent', 'detail', a.o && S(a.o, ink('Accent', main), weight(q, sw)));
      }
    }
    if (!dots) add('Marks', 'detail', q.g && P(q.g, ink('Marks', main)));
  } else if (style === 'duotone') {
    const two = safeColor(o.color2, c1), op = ` opacity="${f(tone * .8)}"`;
    if (q.b || q.s) add('Tint', 'body', G(P((q.b ?? '') , ink('Tint', two)) + (q.s ? P(q.s, ink('Tint', two)) : ''), op));
    else {
      // Strokes carry the two tones themselves: shaft and head, ring and hand. Nothing is drawn around them.
      const parts = tones(q.o!);
      add('Tint', 'secondary', S(parts[0], ink('Tint', two), stout(1.4), ` opacity="${f(tone + .1)}"`)); add('Main-Shape', 'body', S(parts.slice(1).join(''), ink('Main-Shape', main), stout(1.4)));
    }
    add('Main-Shape', 'body', q.b && S(lb!, ink('Main-Shape', main)));
    add('Secondary-Shape', 'secondary', q.s && G(S(ls!, ink('Secondary-Shape', main)), ''));
    add('Details', 'detail', (q.d || q.f) && G((q.d ? S(q.d, ink('Details', main)) : '') + (q.f ? P(q.f, ink('Details', main)) : ''), ''));
    if (q.b) add('Accent', 'detail', q.o && S(q.o, ink('Accent', main)));
    add('Marks', 'detail', q.g && P(q.g, ink('Marks', main)));
  } else if (style === 'pixel') {
    const n = o.pixels ?? 24, Q = q.k ? boxed(q, !!glyph.base) : q, broad = roomy > .95 || pen(q.all ?? q.o ?? '', n), grid = (x: Shape) => pixelGrid(x, n, broad), cells = grid(Q), two = safeColor(o.color2, c1), low = two === c1;
    const crisp = ' shape-rendering="crispEdges"', body = (c: Uint8Array) => gridPath(c, n, [2]), sec = (c: Uint8Array) => gridPath(c, n, [3]), marks = (c: Uint8Array) => gridPath(c, n, [1, 4]);
    // A part that moves takes its own cells along: those that look different when it is left out. They are lifted off from the top down, so a label leaves nothing of its book behind.
    const loose: [string, Uint8Array][] = [], still = cells.slice(), gone: Record<string, Set<number>> = {}, depth = (t: string) => 'sb'.indexOf(toJoined(q, t)[0]); for (const at of [...new Set((o.motion?.tracks ?? []).map((t) => t.part))].sort((a, b) => depth(a) - depth(b))) { const now = toJoined(q, at), m = SOLO.test(at) && [now[0], now.slice(1)]; if (!m || (q.m && /[og]/.test(m[0]))) continue; const k = ROLE[m[0] as 'b'], l = splitSubs(Q[k] ?? ''); if (!l[+m[1]]) continue; (gone[k] ??= new Set()).add(+m[1]); const without = grid({ ...Q, ...Object.fromEntries(Object.entries(gone).map(([r, off]) => [r, splitSubs(Q[r as 'b'] ?? '').filter((_, i) => !off.has(i)).join('') || undefined])) }), own = new Uint8Array(cells.length); still.forEach((v, i) => { if (v && without[i] !== v) { own[i] = v; /* What lies under a tinted cell would show through it, so it stays open there. */ still[i] = v === 1 || v === 4 ? without[i] : 0; } }); loose.unshift([at, own]); }
    // A line that draws itself is laid down pixel by pixel, in the order the pen travels.
    const drawn = new Set((o.motion?.tracks ?? []).filter((t) => t.prop === 'draw').map((t) => t.part)), penned = (d: string, path: string, name: string) => { const s = P(d, ink(name, main), crisp), line = splitSubs(path).map((x) => flatten(x).flatMap((l) => l.pts)).filter((l) => l.length > 1); if (!line.length) return s; const steps = Array.from({ length: PEN }, () => ''); for (const [, x, y, w, h] of d.matchAll(/M([\d.]+) ([\d.]+)h([\d.]+)v([\d.]+)h-[\d.]+Z/g)) for (let i = 0; i < +w / (24 / n) - .01; i++) { const u = 24 / n, X = +x + i * u, cx = X + u / 2, cy = +y + +h / 2; let best = 1e9, at = 0; for (const l of line) { const run = [0]; for (let k = 1; k < l.length; k++) run.push(run[k - 1] + Math.hypot(l[k][0] - l[k - 1][0], l[k][1] - l[k - 1][1])); l.forEach((p, k) => { const e = Math.hypot(p[0] - cx, p[1] - cy); if (e < best) { best = e; at = run[k] / (run[run.length - 1] || 1); } }); } steps[Math.min(PEN - 1, Math.floor(at * PEN))] += `M${f(X)} ${y}h${f(u)}v${h}h-${f(u)}Z`; } return steps.map((x, i) => (x ? P(x, ink(name, main), crisp).replace('data-ink=""', `data-ink="${i}"`) : '')).join(''); };
    const paintCells = (c: Uint8Array) => { const a = body(c), b = sec(c), d = marks(c); return (a ? P(a, ink('Body-Pixels', two), crisp + (low ? ' opacity=".22"' : '')) : '') + (b ? P(b, ink('Secondary-Pixels', two), crisp + (low ? ' opacity=".5"' : '')) : '') + (d ? P(d, ink('Ink-Pixels', main), crisp) : ''); };
    add('Body-Pixels', 'body', body(still) && P(body(still), ink('Body-Pixels', two), crisp + (low ? ' opacity=".22"' : '')));
    add('Secondary-Pixels', 'secondary', sec(still) && P(sec(still), ink('Secondary-Pixels', two), crisp + (low ? ' opacity=".5"' : '')));
    add('Ink-Pixels', 'detail', marks(still) && (drawn.has('all') ? penned(marks(still), (Q.o ?? '') + (Q.d ?? ''), 'Ink-Pixels') : P(marks(still), ink('Ink-Pixels', main), crisp)));
    for (const [at, c] of loose) { const m = drawn.has(at) && marks(c) ? penned(marks(c), splitSubs(Q[ROLE[toJoined(q, at)[0] as 'b']] ?? '')[+toJoined(q, at).slice(1)] ?? '', 'Ink-Pixels') : paintCells(c); if (m) add('Moving-Pixels', 'detail', `<g data-part="${at}">${m}</g>`); }
    const badge = gridPath(cells, n, [5]); if (badge) add('Accent', 'detail', `<g data-part="*">${q.m && [...drawn].some((x) => x[0] === 'o') ? penned(badge, q.o ?? '', 'Accent') : P(badge, ink('Accent', main), crisp)}</g>`);
  } else if (style === 'halftone') {
    const two = safeColor(o.color2, c1), dots = halftone(q, 2.5 - (o.density ?? .5) * 1.7, o.contrast ?? .5);
    // The screen stops short of every detail. The space is cut out of the area the dots may fill.
    const near = q.b && (q.d || q.f) ? joined(inked(q.d, sw * 2.6), grow(region(q.f), .6)) : [], open = (d: string) => (near.length ? outlineOf(minus(region(d), near)) : d);
    const of = (all: string, d: string, alone: boolean) => { if (alone) return all; const p = flatten(d); return splitSubs(all).filter((x) => { const [cx, cy] = flatten(x)[0].pts.reduce((a, v, _, l) => [a[0] + v[0] / l.length, a[1] + v[1] / l.length], [0, 0]); return inside(p, cx, cy); }).join(''); };
    if (dots.b) each('b', (d, i, tag, alone) => { const x = of(dots.b, d, alone); add('Main-Dots', 'body', x && tag(P(x, ink('Main-Dots', main), clip(`dots${i}`, open(d))))); });
    if (dots.s) each('s', (d, i, tag, alone) => { const x = of(dots.s, d, alone); add('Secondary-Dots', 'secondary', x && tag(P(x, ink('Secondary-Dots', two), clip(`dots2${i}`, open(d))))); });
    add('Contour', 'body', q.b && S(lb!, ink('Contour', main), sw * .8), q.s && S(ls!, ink('Contour', main), sw * .8));
    add('Details', 'detail', (q.d || q.f) && G((q.d ? S(q.d, ink('Details', main), sw * 1.2) : '') + (q.f ? P(q.f, ink('Details', main)) : ''), ''), q.o && S(q.o, ink('Accent', main), q.b ? sw * 1.2 : stout(1.6)));
    if (!q.b) {
      // The screen is punched out of the stroke, so the pattern never leaves the silhouette.
      layers.pop(); defs += `<pattern id="${uid}-screen" width="1.25" height="1.25" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H1.250V1.250H0ZM.225 .625a.4 .4 0 1 0 .8 0a.4 .4 0 1 0-.8 0Z" fill="${ink('Main-Shape', main)}" fill-rule="evenodd"/></pattern>`;
      const parts = tones(q.o!), solid = parts[1];
      add('Main-Dots', 'body', S(parts[0], `url(#${uid}-screen)`, stout(2.3))); add('Main-Shape', 'secondary', solid && S(solid, ink('Main-Shape', main), stout(1.7)));
    }
    add('Marks', 'detail', q.g && P(q.g, ink('Marks', main)));
  } else if (style === 'color') {
    const a = ink('Main-Shape', grad ?? c1), b = ink('Secondary-Shape', c2), det = ink('Details', '#ffffff'), acc = ink('Accent', deeper(c1, .35));
    if (solidOpen) {
      // One hue in two strengths. A second hue would suggest a second meaning.
      const parts = tones(q.o!), pale = ink('Secondary-Shape', safeColor(o.color2, light(c1, .42)));
      add('Secondary-Shape', 'secondary', S(parts[0], pale, stout(1.9))); add('Main-Shape', 'body', S(parts[1], a, stout(1.9)));
      add('Marks', 'detail', q.g && P(q.g, acc));
    } else {
      add('Accent', 'detail', q.o && S(q.o, acc, sw * 1.25), q.g && P(q.g, acc));
      add('Main-Shape', 'body', G(F(q.b!, a, 1), ''));
      { const right = half(outlineOf(grow(region(q.b), .5)), 13.5); add('Shade', 'body', right && P(right, dark(c1, .5), ' opacity=".16"')); }
      add('Secondary-Shape', 'secondary', q.s && G(F(q.s, b, 1), ''));
      const onS = q.s ? dark(c1, .55) : det;
      add('Details', 'detail', (q.d || q.f) && G((q.d ? S(q.d, q.x ? ink('Details', onS) : det) : '') + (q.f ? P(q.f, q.x ? ink('Details', onS) : det) : ''), ''));
    }
  } else if (style === 'layered') {
    const body = grad ?? lin('main', light(c1, .28), dark(c1, .12)), sec = lin('sec', light(c2, .45), c2), plate = dark(c1, .32);
    const sh = blur('shadow', 1);
    if (solidOpen) {
      add('Shadow', 'body', `<g transform="translate(0 1.100)" opacity=".22"${sh}>${S(q.o!, ink('Shadow', plate), stout(1.9))}</g>`);
      add('Plate', 'body', `<g transform="translate(.55 .7)">${S(q.o!, ink('Plate', plate), stout(1.9))}</g>`);
      add('Main-Shape', 'body', S(q.o!, ink('Main-Shape', body), stout(1.9)));
      add('Highlight', 'secondary', `<g transform="translate(-.35 -.5)">${S(q.o!, ink('Highlight', '#ffffff'), sw * .4, ' opacity=".6"')}</g>`);
      add('Marks', 'detail', q.g && P(q.g, ink('Marks', body)));
    } else {
      add('Shadow', 'body', G(`<g transform="translate(0 1.800)" opacity=".3"${sh}>${F(fit.sh ?? q.b!, ink('Shadow', plate), 0)}</g>`, ''));
      add('Accent', 'detail', q.o && S(q.o, ink('Accent', deeper(c1, .32)), sw * 1.35), q.g && P(q.g, ink('Accent', deeper(c1, .32))));
      add('Plate', 'body', G(`<g transform="translate(.6 1)">${F(q.b!, ink('Plate', plate), .8)}</g>`, ''));
      add('Main-Shape', 'body', G(F(q.b!, ink('Main-Shape', body), .8), ''));
      const c = clip('hl', q.b!);
      add('Highlight', 'body', G(`<g${c}><g transform="translate(0 .55)">${S(q.b!, ink('Highlight', '#ffffff'), 1.1, ' opacity=".5"')}</g></g>`, ''));
      add('Secondary-Shape', 'secondary', q.s && G(`<g transform="translate(.4 .8)">${F(q.s, plate, .6, ' opacity=".45"')}</g>${F(q.s, ink('Secondary-Shape', sec), .6)}`, ''));
      const dc = q.x ? dark(c1, .45) : '#ffffff';
      add('Details', 'detail', (q.d || q.f) && G((q.d ? (q.x ? '' : `<g transform="translate(0 .55)">${S(q.d, plate, sw, ' opacity=".5"')}</g>`) + S(q.d, ink('Details', dc)) : '') + (q.f ? P(q.f, ink('Details', dc)) : ''), ''));
    }
  } else if (style === 'glass') {
    // Glass is a material. Every layer below sits on, in or directly under a part of the drawing.
    const deep = dark(c1, .3), W = q.b ? sw * 2.1 : stout(2.1), wash = paleness(c1);
    const pane = grad ?? lin('pane', light(c1, .42 - wash * .3), dark(c1, wash * .06), 60, .82, .95), rim = lin('rim', '#ffffff', '#ffffff', 60, .95 - wash * .35, .12), sheen = lin('sheen', '#ffffff', '#ffffff', 60, .62 - wash * .24, .06);
    const tube = grad ?? lin('tube', light(c1, .3), dark(c1, .05), 60, .9, .95), lit = lin('lit', '#ffffff', '#ffffff', 60, .9, .35);
    const rod = (d: string, w: string | number, on = 'Accent') => S(d, ink(on, tube), +w) + `<g transform="translate(-.2 -.38)">${S(d, lit, +w * .15)}</g>`;
    const bead = (d: string) => P(d, tube);
    if (solidOpen) {
      add('Controlled-Shadow', 'body', `<g transform="translate(0 .55)" opacity=".2">${S(q.o!, ink('Controlled-Shadow', deep), W)}</g>`);
      add('Main-Shape', 'body', S(q.o!, ink('Main-Shape', tube), W), q.g && bead(q.g));
      add('Internal-Reflection', 'body', `<g transform="translate(-.35 -.55)">${S(q.o!, ink('Internal-Reflection', lit), W * .15)}</g>`);
    } else {
      const nested = !!q.s && !q.x && contains(q), hasS = !!q.s && !nested;
      const loose = () => add('Accent', 'detail', q.o && rod(q.o, sw * 1.45), q.g && bead(q.g));
      each('b', (d, _, tag) => add('Controlled-Shadow', 'body', tag(`<g transform="translate(0 .55)" opacity=".22">${F(d, ink('Controlled-Shadow', deep), .8)}</g>`)));
      loose();
      // One reflection, cut by the silhouette, and a deeper lower edge where thick glass gathers colour.
      const depth = ink('Glass-Surface', lin('depth', dark(c1, .2), dark(c1, .2), 60, .01, .42)), light1 = ink('Internal-Reflection', sheen);
      each('b', (d, i, tag) => {
        const c = clip(`body${i}`, d);
        add('Main-Shape', 'body', tag(P(d, '#ffffff', ' opacity=".55"') + F(d, ink('Main-Shape', pane), .8)));
        add('Glass-Surface', 'body', tag(`<g${c}>${S(d, depth, 1.8)}</g>`));
        add('Internal-Reflection', 'body', tag(`<g${c}><path d="M-6-6H30V5.500C21 6 12 9 8 14.500 5 18.500 0 20-6 20Z" fill="${light1}" data-ink=""/></g>`));
        add('Edge-Highlight', 'body', tag(`<g${c}>${S(d, ink('Edge-Highlight', rim), 1.3)}</g>`));
      });
      if (nested) { const inset = ink('Secondary-Shape', lin('inset', '#ffffff', light(c1, .82), 60)); each('s', (d, _, tag) => add('Secondary-Shape', 'secondary', tag(F(d, inset, .4)))); }
      if (hasS) {
        // The second part is a frosted pane, so the part behind it shows through softened.
        const frost = lin('frosted', light(c1, .72 - wash * .32), light(c1, .4 - wash * .32), 60, .86, .84), soft = blur('frost', o.blur ?? 1.1);
        each('s', (d, i, tag) => { const cs = clip(`front${i}`, d); add('Secondary-Shape', 'secondary', tag(`<g transform="translate(0 .6)" opacity=".25">${P(d, deep)}</g><g${cs}><path d="${d}" fill="#fff" fill-rule="evenodd" data-ink=""/><g${soft}>${F(q.b!, c1, .8)}</g><path d="${d}" fill="${ink('Secondary-Shape', frost)}" fill-rule="evenodd" data-ink=""/>${S(d, '#ffffff', 1.1, ` opacity="${f(.85 - wash * .4)}"`)}</g>`)); });
      }
      const pale = q.s ? flatten(q.s) : null, onPale = (x: string) => { if (!pale) return false; const p = flatten(x).flatMap((k) => k.pts); return inside(pale, p.reduce((a, v) => a + v[0], 0) / p.length, p.reduce((a, v) => a + v[1], 0) / p.length); };
      // Marks over a pale pane turn dark, marks over the tinted body stay white with a thin shade that keeps them readable.
      const paint = (d: string | undefined, draw: (d: string, col: string, w?: number, x?: string) => string) => { if (!d) return ''; if (q.x && q.s) return draw(d, ink('Details', deep)); const l = splitSubs(d), a = l.filter((x) => !onPale(x)).join(''), b = l.filter(onPale).join(''); return (a && `<g transform="translate(0 .45)" opacity=".4">${draw(a, deep)}</g>` + draw(a, ink('Details', '#ffffff'))) + (b && draw(b, ink('Details', deep))); };
      const marks = paint(q.d, S) + paint(q.f, (d, col) => P(d, col));
      add('Details', 'detail', marks && (q.x ? marks : `<g${clip('marks', q.b!, q.s ? `<path d="${q.s}"/>` : '')}>${marks}</g>`));
    }
  } else if (style === 'soft') {
    const base = light(c1, .22), body = grad ?? lin('main', light(c1, .5), base, 60), deep = dark(c1, .42), wash = paleness(c2), sec = lin('sec', light(c2, .78 - wash * .4), light(c2, .42 - wash * .4), 60);
    const sh = blur('shadow', .8), inn = blur('inner', .7);
    if (solidOpen) {
      add('Shadow', 'body', `<g transform="translate(0 1)" opacity=".26"${sh}>${S(q.o!, ink('Shadow', c1), stout(2))}</g>`);
      add('Main-Shape', 'body', S(q.o!, ink('Main-Shape', body), stout(2.2)));
      add('Inner-Glow', 'secondary', `<g transform="translate(-.3 -.45)">${S(q.o!, ink('Inner-Glow', '#ffffff'), sw * .5, ' opacity=".5"')}</g>`);
      add('Marks', 'detail', q.g && P(q.g, ink('Marks', body)));
    } else {
      each('b', (d, _, tag, alone) => add('Shadow', 'body', tag(`<g transform="translate(0 1)" opacity=".26"${sh}>${F((alone && fit.sh) || d, ink('Shadow', c1), 0)}</g>`)));
      add('Accent', 'detail', q.o && S(q.o, ink('Accent', light(c1, .1)), sw * 1.3), q.g && P(q.g, ink('Accent', light(c1, .1))));
      each('b', (d, i, tag) => {
        add('Main-Shape', 'body', tag(F(d, ink('Main-Shape', body), .8)));
        add('Inner-Glow', 'body', tag(`<g${clip(`in${i}`, d)}><g${inn}><g transform="translate(-.7 -1)">${S(d, dark(c1, .15), 1.5, ' opacity=".5"')}</g><g transform="translate(.8 1)">${S(d, ink('Inner-Glow', '#ffffff'), 1.5, ' opacity=".8"')}</g></g></g>`));
      });
      if (q.s) { const drop = blur('sdrop', .6); each('s', (d, _, tag) => add('Secondary-Shape', 'secondary', tag(`<g transform="translate(0 .7)" opacity=".4"${drop}>${F(d, c1, 0)}</g>${F(d, ink('Secondary-Shape', sec), .5)}`))); }
      add('Details', 'detail', (q.d || q.f) && G((q.d ? S(q.d, ink('Details', deep)) : '') + (q.f ? P(q.f, ink('Details', deep)) : ''), ''));
    }
  } else if (style === '3d') {
    const face = grad ?? lin('face', light(c1, .34), c1, 45), side = dark(c1, .42), sec = lin('sec', light(c2, .4), c2, 45), side2 = dark(c2, .38);
    // Depth follows thickness: a body is a block, a stroke is a thin bar. Both fall the same way.
    const size = q.b ? Math.max(...splitSubs(q.b).map(bounds).map(([a, b, c, d]) => Math.min(c - a, d - b))) : 12, k = Math.min(1, Math.max(.4, size / 13));
    const N = 7, ex = (m: (i: number) => string, dx = .2 * k, dy = .3 * k) => Array.from({ length: N }, (_, i) => `<g transform="translate(${f((N - i) * dx)} ${f((N - i) * dy)})">${m(i)}</g>`).join('');
    const shift = (s: string) => `<g transform="translate(.3 -.1) scale(.94)">${s}</g>`;
    if (solidOpen) {
      add('Extrusion', 'body', shift(ex(() => S(q.o!, ink('Extrusion', side), stout(1.8)), .1, .15) + (q.g ? ex(() => P(q.g!, side), .1, .15) : '')));
      add('Face', 'body', shift(S(q.o!, ink('Face', face), stout(1.8)) + (q.g ? P(q.g, face) : '')));
      add('Edge-Light', 'secondary', shift(`<g transform="translate(-.45 -.45)">${S(q.o!, ink('Edge-Light', '#ffffff'), sw * .35, ' opacity=".65"')}</g>`));
    } else {
      const accent = q.o || q.g ? shift(ex(() => (q.o ? S(q.o, side, sw * 1.35) : '') + (q.g ? P(q.g, side) : ''), .1, .15) + (q.o ? S(q.o, ink('Accent', face), sw * 1.35) : '') + (q.g ? P(q.g, face) : '')) : '';
      add('Accent', 'detail', accent);
      each('b', (d, _, tag) => add('Extrusion', 'body', shift(tag(ex(() => F(d, ink('Extrusion', side), .8))))));
      each('b', (d, i, tag) => {
        add('Face', 'body', shift(tag(F(d, ink('Face', face), .8))));
        add('Edge-Light', 'body', shift(tag(`<g${clip(`edge${i}`, d)}><g transform="translate(.35 .35)">${S(d, ink('Edge-Light', '#ffffff'), .9, ' opacity=".6"')}</g></g>`)));
      });
      let stack = ''; if (q.s) each('s', (d, _, tag) => { stack += shift(`<g transform="translate(-.2 -.3)">${tag(Array.from({ length: 4 }, (_, i) => `<g transform="translate(${f((4 - i) * .14)} ${f((4 - i) * .21)})">${F(d, side2, .6)}</g>`).join('') + F(d, ink('Secondary-Shape', sec), .6))}</g>`); }, true); add('Secondary-Shape', 'secondary', stack);
      const dc = q.x ? dark(c2, .6) : '#ffffff';
      add('Details', 'detail', (q.d || q.f) && shift(`<g transform="translate(${q.s ? '-.2 -.3' : '0 0'})">${G((q.d ? `<g transform="translate(.25 .4)">${S(q.d, side, sw, ' opacity=".45"')}</g>` + S(q.d, ink('Details', dc)) : '') + (q.f ? P(q.f, ink('Details', dc)) : ''), '')}</g>`));
    }
  }
  for (const l of layers) l.name = layerName(glyph.id, l.name, !!glyph.base);
  return { layers, defs, c1, c2, from };
}
export const partsOf = (layers: Layer[]) => new Set<Part>(layers.map((l) => l.part));

/** Points along each piece of a drawing, to tell where a trimmed or widened path came from. */
const traces = new WeakMap<Shape, { name: string; pts: [number, number][] }[]>();
const traced = (q: Shape) => { let l = traces.get(q); if (!l) traces.set(q, l = (['h', 'j', 'f', 'g', 'o', 'd', 's', 'b'] as const).flatMap((k) => (q[ROLE[k]] && !(q.m && (k === 'o' || k === 'g')) ? splitSubs(q[ROLE[k]]!).map((d, i) => ({ name: `${k}${i}`, pts: along(d) })) : []))); return l; };
const along = (d: string): [number, number][] => flatten(d, 8).flatMap(({ pts }) => pts.flatMap((p, i): [number, number][] => { if (!i) return [p as [number, number]]; const a = pts[i - 1], n = Math.max(1, Math.ceil(Math.hypot(p[0] - a[0], p[1] - a[1]) / .35)); return Array.from({ length: n }, (_, k): [number, number] => [a[0] + ((p[0] - a[0]) * (k + 1)) / n, a[1] + ((p[1] - a[1]) * (k + 1)) / n]); }));
/** The authored piece a path follows most closely, or none when it follows no single one. */
const origin = (q: Shape, d: string): string | undefined => {
  const pts = along(d), few = pts.filter((_, i) => i % Math.ceil(pts.length / 24) === 0); if (!few.length) return undefined; let best = 1.15, name: string | undefined;
  for (const t of traced(q)) { let sum = 0; for (const [x, y] of few) { let m = 1e9; for (const [u, v] of t.pts) { const e = (x - u) ** 2 + (y - v) ** 2; if (e < m) m = e; } sum += Math.sqrt(m); if (sum / few.length > best) break; } const mean = sum / few.length; if (mean < best - .02) { best = mean; name = t.name; } } return name;
};
/** Wraps the drawn pieces a motion aims at, so each can move alone. Returns the names of the pieces found. */
function isolate(layers: Layer[], q: Shape, mo: Motion, uid: string, found: Set<string>, glass: boolean, from: Map<string, string>): Layer[] {
  const want = new Set(mo.tracks.map((t) => t.part).filter((x) => SOLO.test(x))); if (!want.size) return layers;
  const map = new Map<string, string>(), own = new Map<string, string>();
  for (const k of ['j', 'h', 'g', 'f', 'o', 'd', 's', 'b'] as const) if (q[ROLE[k]] && !(glass && q.b && (k === 'b' || k === 's'))) splitSubs(q[ROLE[k]]!).forEach((x, i) => { const status = !!q.k && (k === 'o' || k === 'g'); if (status) own.set(x, `${k}${i}`); if (!status || !q.m) map.set(x, `${k}${i}`); });
  from.forEach((v, x) => splitSubs(x).forEach((y) => map.set(y, fromKit(q, v))));
  // Cells are merged into one path per tone, so the grid says itself which of them belong to a moving part.
  layers = layers.map((l) => (/data-part/.test(l.markup) ? { ...l, markup: l.markup.replace(/<g data-part="([^"]+)">/g, (all, at: string) => { const n = at === '*' ? mo.tracks.map((t) => t.part).find((x) => /^[og]\d+$/.test(x)) : at; if (!n) return all; found.add(n); return `<g class="${uid}-${n}">`; }) } : l));
  const wanted = (l: Map<string, string>, x: string) => { let n = l.get(x); if (n === undefined && l === map && !glass) map.set(x, n = origin(q, x) ?? ''); return n || undefined; };
  // A glass body and its reflections share one silhouette, so they only ever move together.
  return layers.map((l) => { if ((/-Dots$/.test(l.name) && /clip-path/.test(l.markup)) || /-Pixels$/.test(l.name) || l.markup.includes(`class="${uid}-`) || (!glass && /-Highlight$/.test(l.name) && /clip-path/.test(l.markup))) return l; const at = /data-status/.test(l.markup) ? own : map; return { ...l, markup: l.markup.replace(/<path d="([^"]+)"([^>]*)\/>/g, (all, d: string, rest: string) => {
    const l2 = splitSubs(d), names = l2.map((x) => wanted(at, x)); if (names.some((n) => !n) || !names.some((n) => want.has(n!))) return all;
    // A ring and its holes stay one path, whatever part each came from.
    const of = /evenodd/.test(rest) ? rings(l2) : l2.map((_, i) => i), runs: [string, string][] = []; l2.forEach((x, i) => { if (of[i] !== i) return; const n = names[i]!, last = runs[runs.length - 1], whole = x + l2.filter((_, j) => j !== i && of[j] === i).join(''); if (last && last[0] === n) last[1] += whole; else runs.push([n, whole]); });
    return runs.map(([n, x]) => { const p = `<path d="${x}"${rest}/>`; if (!want.has(n)) return p; found.add(n); return `<g class="${uid}-${n}">${p}</g>`; }).join('');
  }) }; });
}
/** A line part way through being drawn, in real lengths, so every renderer shows the same frame. */
const dashed = (mk: string, v: number) => { if (v === 1) return mk; mk = mk.replace(/ data-ink="(\d)"/g, (_, i) => (penAt(v, +i) ? '' : ' opacity="0"')); const ink = f(v > 1 ? Math.max(0, 2 - v) : v); return mk.replace(/<path d="([^"]+)"([^>]*?) pathLength="1"/g, (_, d: string, rest: string) => { const L = flatten(d).reduce((t, { pts }) => t + pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0), 0); return `<path d="${d}"${rest} stroke-dasharray="${f(L)} ${f(L * 2)}" stroke-dashoffset="${f((1 - v) * 1.02 * L)}"`; }).replace(/ data-ink=""/g, ` fill-opacity="${ink}" stroke-opacity="${ink}"`); };
/** A short name for everything that changes how an icon is painted. */
const lookOf = (o: RenderOptions): string => { let h = 5381; for (const c of JSON.stringify([o.style, o.color, o.color2, o.stroke, o.cap, o.join, o.shadow, o.blur, o.tone, o.density, o.contrast, o.pixels, o.gradient, o.layers, o.order])) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
/** Render a complete SVG document string. */
export function renderIcon(glyph: Pick<Glyph, 'id' | 'name' | 'category' | 'shape' | 'base'>, o: RenderOptions = {}): string {
  const uid = (o.uid ?? `lm-${glyph.id}`).replace(/[^\w-]/g, ''), ref = `${uid}-${lookOf(o)}`, built = buildLayers(glyph, { ...o, uid, ref });
  let { layers, defs } = built;
  if (o.order?.length) { const rank = o.order.map((n) => roleOf(glyph.id, n)); layers = [...layers].sort((a, b) => { const i = rank.indexOf(roleOf(glyph.id, a.name)), j = rank.indexOf(roleOf(glyph.id, b.name)); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); }); }
  const edit = (n: string) => o.layers?.[n] ?? o.layers?.[roleOf(glyph.id, n)];
  const has = new Set<string>(partsOf(layers)), mo = o.motion ?? null; if (mo) layers = isolate(layers, clean(glyph.shape), mo, uid, has, o.style === 'glass', built.from);
  const live = mo ? resolveTracks(mo, has) : [], pose: Pose | null = mo && o.time !== undefined ? poseAt(mo, has, o.time) : null;
  const css = mo && !pose ? motionCss(mo, has, uid, { trigger: o.trigger, steps: (o.style ?? 'line') === 'pixel' }) : '';
  const drawn = pose?.all?.draw;
  let body = layers.filter((l) => !edit(l.name)?.hidden).map((l) => {
    const op = edit(l.name)?.opacity;
    let mk = l.markup;
    if (drawn !== undefined) mk = dashed(mk, drawn);
    if (pose) mk = mk.replace(new RegExp(`(<g class="${uid}-([bsdofghj]\\d+)">)((?:<path[^>]*/>)+)`, 'g'), (all, at: string, n: string, p: string) => (pose[n]?.draw !== undefined ? at + dashed(p, pose[n]!.draw!) : all)).replace(new RegExp(`<g class="${uid}-([bsdofghj]\\d+)">`, 'g'), (_, n: string) => `<g${poseAttrs(pose[n], originOf(live, n, mo!))}>`);
    const inner = mo ? `<g class="${uid}-${l.part}"${pose ? poseAttrs(pose[l.part], originOf(live, l.part, mo)) : ''}>${mk}</g>` : mk;
    return `<g id="${uid}-${l.name}"${op !== undefined && op < 1 ? ` opacity="${f(op)}"` : ''}>${inner}</g>`;
  }).join('');
  if (!css && !pose) body = body.replace(/ (pathLength="1"|data-ink="")/g, '');
  else if (!live.some((k) => k.prop === 'draw')) body = body.replace(/ (pathLength="1"|data-ink="")/g, '');
  if (mo) body = `<g class="${uid}-all"${pose ? poseAttrs(pose.all, originOf(live, 'all', mo)) : ''}>${body}</g>`;
  if (o.shadow) { defs += `<filter id="${ref}-ds" filterUnits="userSpaceOnUse" ${FULL}><feDropShadow dx="0" dy="${f(o.shadow * .5)}" stdDeviation="${f(o.shadow * .5)}" flood-color="#0b0b24" flood-opacity=".32"/></filter>`; body = `<g filter="url(#${ref}-ds)">${body}</g>`; }
  if (o.blur && (o.style ?? 'line') !== 'glass') { defs += `<filter id="${ref}-bl" filterUnits="userSpaceOnUse" ${FULL}><feGaussianBlur stdDeviation="${f(o.blur)}"/></filter>`; body = `<g filter="url(#${ref}-bl)">${body}</g>`; }
  if (o.rotate) body = `<g transform="rotate(${f(o.rotate)} 12 12)">${body}</g>`;
  const pad = o.padding ?? 0, vb = `${f(-pad)} ${f(-pad)} ${f(24 + pad * 2)} ${f(24 + pad * 2)}`;
  const bg = safeColor(o.background, '');
  const rect = bg ? `<g id="${uid}-Container"><rect x="${f(-pad)}" y="${f(-pad)}" width="${f(24 + pad * 2)}" height="${f(24 + pad * 2)}" rx="${f(o.radius ?? 0)}" fill="${bg}"/></g>` : '';
  const size = o.size ?? 24;
  return `<svg${o.xmlns === false ? '' : ' xmlns="http://www.w3.org/2000/svg"'} id="${uid}" width="${f(size)}" height="${f(size)}" viewBox="${vb}" fill="none"${mo ? ' overflow="visible"' : ''}${o.opacity !== undefined && o.opacity < 1 ? ` opacity="${f(o.opacity)}"` : ''}${o.title ? ` role="img" aria-label="${esc(o.title)}"` : ' aria-hidden="true"'}>${css ? `<style>${css}</style>` : ''}${defs ? `<defs>${tidyAttrs(defs)}</defs>` : ''}${rect}${tidyAttrs(body)}</svg>`;
}
const tidyAttrs = (s: string) => s.replace(/ data-(status|part)="[^"]*"/g, '').replace(/(\d\.\d*?)0+(?=[\s)"a-zA-Z-])/g, '$1').replace(/(\d)\.(?=[\s)"a-zA-Z-])/g, '$1');
