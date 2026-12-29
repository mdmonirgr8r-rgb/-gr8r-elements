import type { Glyph, Shape } from './types';
import type { Pair } from './pair/kit';
import { autoColors, dark, light, mix, safeColor, HEX } from './color';
import { gridPath, halftone, pixelGrid, polys } from './raster';
import { bounds, distance, flatten, halves, inside, rings, splitSubs, tidy, type Bounds } from './path';
import { GAP, half, layered, light as slim, opened, room, solids, weight, within, type Fitted } from './parts';
import { grow, inked, join as joined, minus, outlineOf, region } from './solid';
import { pairOf } from './pair/drawn';
import { motionCss, originOf, poseAt, poseAttrs, resolveTracks, type Motion, type Part, type Pose } from './motion';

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
/** Matching parts that stand apart, such as two headphone cups, are one kind of thing and share one treatment. */
const pair = (q: Shape): Shape => {
  let t = paired.get(q); if (t) return t; t = q;
  if (q.b && q.s && !q.x) { const area = ([a, b, c, d]: Bounds) => (c - a) * (d - b), B = splitSubs(q.b).map(bounds), A = splitSubs(q.s).map(bounds), apart = A.every((x) => B.every((y) => x[0] > y[2] + 1 || x[2] < y[0] - 1 || x[1] > y[3] + 1 || x[3] < y[1] - 1)), big = Math.max(...B.map(area)); if (apart && A.every((x) => area(x) > big * .5 && area(x) < big * 2)) t = { ...q, b: q.b + q.s, s: undefined }; }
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
    const { still, loose } = r.free(moves), cuts = loose.filter((l) => l.kind === 'cut' || l.kind === 'hole'), solid = loose.filter((l) => l.kind === 'solid'), strokes = loose.filter((l) => l.kind === 'stroke'); for (const l of loose) from.set(l.d, l.name);
    if (loose.length) { body = P(still) + solid.filter((l) => /^[bs]/.test(l.name)).map((l) => P(l.d)).join(''); if (cuts.length) body = `<mask id="${uid}-cuts" maskUnits="userSpaceOnUse" ${FULL}><path d="M-6-6H30V30H-6Z" fill="#fff"/>${cuts.map((l) => (l.kind === 'cut' ? S(l.d, '#000') : P(l.d, '#000'))).join('')}</mask><g mask="url(#${uid}-cuts)">${body}</g>`; extra = strokes.map((l) => S(l.d)).join('') + solid.filter((l) => !/^[bs]/.test(l.name)).map((l) => P(l.d)).join(''); }
  }
  const layers: Layer[] = [{ name: layerName(glyph.id, 'Main-Shape', !!glyph.base), part: 'body', markup: body }]; if (extra) layers.push({ name: layerName(glyph.id, 'Accent'), part: 'detail', markup: extra });
  return { layers: layers.filter((l) => l.markup), defs, c1: main, c2: main, from };
};
const boxes = new WeakMap<Shape, Shape>();
/** The same clear space as a closed path, for the style that works in cells. */
const boxed = (q: Shape, status: boolean): Shape => { let t = boxes.get(q); if (!t) boxes.set(q, t = { ...q, k: outlineOf(room(q, status, .75 + GAP)) }); return t; };
/** Only the status is called Status. Strokes of the object it belongs to keep their own names. */
const hosts = (l: Layer[]): Layer[] => l.map((x) => ({ ...x, name: x.name.replace(/-Status(-Fill)?$/, (_, fill) => (fill ? '-Marks' : '-Accent')) }));
/** Build the named layers of an icon in one style, plus the defs they rely on. */
export function buildLayers(glyph: Pick<Glyph, 'id' | 'category' | 'shape' | 'base'>, given: RenderOptions = {}): { layers: Layer[]; defs: string; c1: string; c2: string; from: Map<string, string> } {
  const o = given.layers ? { ...given, layers: Object.fromEntries(Object.entries(given.layers).map(([k, v]) => [roleOf(glyph.id, k), v])) } : given;
  const style = o.style ?? 'line', q = 'from' in glyph.shape ? glyph.shape : pair(clean(glyph.shape)), uid = o.ref ?? o.uid ?? 'lm', info = STYLE_INFO[style];
  // The line styles and Fill come straight from the shared drawing: the same skeleton as strokes, and as one clean solid.
  if (q.p && (info.group === 'Line' || style === 'fill')) {
    const w = info.group === 'Line' ? Math.round((o.stroke ?? info.stroke) * 20) / 20 : 1.5, r = pairOf(q, w)!, moves = style === 'fill' && o.motion ? new Set(o.motion.tracks.map((t) => t.part).filter((x) => /^[bsdofg]\d+$/.test(x))) : null, base = { ...glyph, shape: { ...r.parts, from: r.from } as Fitted }, next = { ...given, style, uid, layers: o.layers, stroke: w };
    const host = style === 'fill' ? solidLayers(q, r, glyph, o, uid, q.m ? null : moves) : buildLayers(base, next);
    if (!q.m) return host; const col = safeColor(HEX.test(o.layers?.Accent?.color ?? '') ? o.layers!.Accent.color : o.color, 'currentColor');
    const mark = (q.o ? `<path d="${q.o}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="${o.cap ?? 'round'}" stroke-linejoin="${o.join ?? 'round'}" pathLength="1"/>` : '') + (q.g ? `<path d="${q.g}" fill="${col}" fill-rule="evenodd" data-ink=""/>` : '');
    return { ...host, layers: [...hosts(host.layers), { name: layerName(glyph.id, 'Accent', true), part: 'detail', markup: `<g data-status="">${style === 'fill' && !o.motion ? `<path d="${r.mark}" fill="${col}" fill-rule="evenodd"/>` : mark}</g>` }] };
  }
  if (q.k && style !== 'pixel') {
    // What stands in front is drawn once, and the drawing behind it is opened up around that contour. The cut is part of the paths, so there is no mask to lose.
    const w = o.stroke ?? info.stroke, k = q.m ? 1.5 / w : STATUS_WEIGHT[style] ?? 1, fine = (k: number) => (q.m ? 1.5 : slim(q, w * (q.g ? Math.min(k, .95) : k))), solid = style === 'fill' || style === 'fill-duo', flat = info.group === 'Line' || style === 'duotone' || style === 'halftone';
    const shape = opened(q, { half: fine(k) / 2, rim: flat ? 0 : solid ? w / 2 : .45, line: style === 'halftone' ? w * .8 : w, free: solid ? w * (q.b ? 1.3 : 1.9) : style === 'glass' ? w * 1.45 : isRich(style) ? w * 1.4 : w, cap: o.cap ?? 'round', solid, holes: style === 'fill', status: !!glyph.base });
    const host = buildLayers({ ...glyph, shape }, { ...given, style, uid, layers: o.layers }), col = safeColor(o.color, isRich(style) && HEX.test(host.c1) ? host.c1 : 'currentColor'), sig = HEX.test(o.layers?.Accent?.color ?? '') ? o.layers!.Accent.color! : col, { defs } = host;
    const paint = (c: string, k = 1) => (q.o ? `<path d="${q.o}" fill="none" stroke="${c}" stroke-width="${f(fine(k))}" stroke-linecap="${o.cap ?? 'round'}" stroke-linejoin="${o.join ?? 'round'}" pathLength="1"/>` : '') + (q.g ? `<path d="${q.g}" fill="${c}" fill-rule="evenodd" data-ink=""/>` : '');
    const at = (x: number, y: number, m: string, extra = '') => `<g transform="translate(${f(x)} ${f(y)})"${extra}>${m}</g>`, tone1 = isRich(style) ? dark(sig, .18) : sig, low = dark(sig, .5);
    // A status is small, so it stays one solid colour. Only the material changes with the style.
    const status = style === 'layered' ? at(.35, .55, paint(low, 1.45)) + paint(tone1, 1.45) : style === '3d' ? [4, 3, 2, 1].map((i) => at(i * .14, i * .2, paint(low, 1.4))).join('') + paint(sig, 1.4) : style === 'glass' ? at(0, .5, paint(low, 1.45), ' opacity=".25"') + paint(tone1, 1.45) + (q.o ? at(-.15, -.3, `<path d="${q.o}" fill="none" stroke="#fff" stroke-width=".4" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>`) : '') : style === 'soft' ? paint(tone1, 1.35) : style === 'color' ? paint(tone1, 1.3) : style === 'fill' || style === 'fill-duo' ? paint(sig, 1.35) : style === 'halftone' ? paint(sig, 1.2) : paint(sig);
    return { layers: [...hosts(host.layers), { name: layerName(glyph.id, 'Accent', true), part: 'detail', markup: `<g data-status="">${status}</g>` }], defs, c1: host.c1, c2: host.c2, from: host.from };
  }
  // Dots alone, as in More: in the line styles they stay dots, everywhere else they are the body.
  const dots = !q.b && !q.o && !q.s && !!q.g; if (dots && info.group !== 'Line' && style !== 'pixel' && style !== 'fill-duo') return buildLayers({ ...glyph, shape: { b: q.g, p: q.p, k: undefined } }, given);
  const auto = autoColors(glyph.id, glyph.category, glyph.base), rich = isRich(style);
  let c1 = safeColor(o.color, rich ? auto[0] : 'currentColor'), c2 = safeColor(o.color2, rich ? (o.color && HEX.test(c1) ? light(c1, .5) : auto[1]) : c1);
  if (rich && !HEX.test(c1)) c1 = auto[0];
  if (rich && !HEX.test(c2)) c2 = auto[1];
  const sw = o.stroke ?? info.stroke, cap = o.cap ?? 'round', join = o.join ?? 'round';
  const tone = o.tone ?? .3, layers: Layer[] = []; let defs = '';
  const ink = (name: string, d: string) => (HEX.test(o.layers?.[name]?.color ?? '') ? o.layers![name].color! : d);
  const S = (d: string, col: string, w = sw, x = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="${cap}" stroke-linejoin="${join}" pathLength="1"${x}/>`;
  // Closed shapes carry a matching outline so solid and line styles share one silhouette.
  const F = (d: string, col: string, w = sw, x = '') => `<path d="${d}" fill="${col}" fill-rule="evenodd"${w ? ` stroke="${col}" stroke-width="${f(w)}" stroke-linejoin="${join === 'miter' ? 'miter' : 'round'}"` : ''} data-ink=""${x}/>`;
  const P = (d: string, col: string, x = '') => `<path d="${d}" fill="${col}" fill-rule="evenodd" data-ink=""${x}/>`;
  const add = (name: string, part: Layer['part'], ...m: (string | false | undefined)[]) => { const s = m.filter(Boolean).join(''); if (s) layers.push({ name, part, markup: s }); };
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
    if (style !== 'outline-duo' || !dots) add('Marks', 'detail', q.g && P(q.g, ink('Marks', main)));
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
        add('Secondary-Shape', 'secondary', a.s && P(a.s, ink('Secondary-Shape', main)));
        if (duo) add('Details', 'detail', q.s ? a.d && P(a.d, ink('Details', main)) : (q.d || q.f) && (q.d ? S(q.d, ink('Details', main), sw * 1.15) : '') + (q.f ? P(q.f, ink('Details', main)) : ''));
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
      add('Tint', 'secondary', S(parts[0], ink('Tint', two), sw * 1.4, ` opacity="${f(tone + .1)}"`)); add('Main-Shape', 'body', S(parts.slice(1).join(''), ink('Main-Shape', main), sw * 1.4));
    }
    add('Main-Shape', 'body', q.b && S(lb!, ink('Main-Shape', main)));
    add('Secondary-Shape', 'secondary', q.s && G(S(ls!, ink('Secondary-Shape', main)), ''));
    add('Details', 'detail', (q.d || q.f) && G((q.d ? S(q.d, ink('Details', main)) : '') + (q.f ? P(q.f, ink('Details', main)) : ''), ''));
    if (q.b) add('Accent', 'detail', q.o && S(q.o, ink('Accent', main)));
    add('Marks', 'detail', q.g && P(q.g, ink('Marks', main)));
  } else if (style === 'pixel') {
    const n = o.pixels ?? 24, grid = (x: Shape) => pixelGrid(x.k ? boxed(x, !!glyph.base) : x, n), cells = grid(q), two = safeColor(o.color2, c1), low = two === c1;
    const crisp = ' shape-rendering="crispEdges"', body = (c: Uint8Array) => gridPath(c, n, [2]), sec = (c: Uint8Array) => gridPath(c, n, [3]), marks = (c: Uint8Array) => gridPath(c, n, [1, 4]);
    // A part that moves takes its own cells along: those that look different when it is left out.
    const loose: [string, Uint8Array][] = [], still = cells.slice(); for (const at of q.k ? [] : new Set((o.motion?.tracks ?? []).map((t) => t.part))) { const m = /^([bsdofg])(\d+)$/.exec(at); if (!m) continue; const k = m[1] as 'b', l = splitSubs(q[k] ?? ''); if (!l[+m[2]]) continue; const without = grid({ ...q, [k]: l.filter((_, i) => i !== +m[2]).join('') || undefined }), own = new Uint8Array(cells.length); cells.forEach((v, i) => { if (v && still[i] === v && without[i] !== v) { own[i] = v; still[i] = without[i]; } }); loose.push([at, own]); }
    const paintCells = (c: Uint8Array) => { const a = body(c), b = sec(c), d = marks(c); return (a ? P(a, ink('Body-Pixels', two), crisp + (low ? ' opacity=".22"' : '')) : '') + (b ? P(b, ink('Secondary-Pixels', two), crisp + (low ? ' opacity=".5"' : '')) : '') + (d ? P(d, ink('Ink-Pixels', main), crisp) : ''); };
    add('Body-Pixels', 'body', body(still) && P(body(still), ink('Body-Pixels', two), crisp + (low ? ' opacity=".22"' : '')));
    add('Secondary-Pixels', 'secondary', sec(still) && P(sec(still), ink('Secondary-Pixels', two), crisp + (low ? ' opacity=".5"' : '')));
    add('Ink-Pixels', 'detail', marks(still) && P(marks(still), ink('Ink-Pixels', main), crisp));
    for (const [at, c] of loose) { const m = paintCells(c); if (m) add('Moving-Pixels', 'detail', `<g data-part="${at}">${m}</g>`); }
    const badge = gridPath(cells, n, [5]); if (badge) add('Accent', 'detail', `<g data-part="*">${P(badge, ink('Accent', main), crisp)}</g>`);
  } else if (style === 'halftone') {
    const two = safeColor(o.color2, c1), dots = halftone(q, 2.5 - (o.density ?? .5) * 1.7, o.contrast ?? .5);
    // The screen stops short of every detail. The space is cut out of the area the dots may fill.
    const near = q.b && (q.d || q.f) ? joined(inked(q.d, sw * 2.6), grow(region(q.f), .6)) : [], open = (d: string) => (near.length ? outlineOf(minus(region(d), near)) : d);
    add('Main-Dots', 'body', dots.b && P(dots.b, ink('Main-Dots', main), clip('dots', open(q.b!))));
    add('Secondary-Dots', 'secondary', dots.s && P(dots.s, ink('Secondary-Dots', two), clip('dots-2', open(q.s!))));
    add('Contour', 'body', q.b && S(lb!, ink('Contour', main), sw * .8), q.s && S(ls!, ink('Contour', main), sw * .8));
    add('Details', 'detail', (q.d || q.f) && G((q.d ? S(q.d, ink('Details', main), sw * 1.2) : '') + (q.f ? P(q.f, ink('Details', main)) : ''), ''), q.o && S(q.o, ink('Accent', main), q.b ? sw * 1.2 : sw * 1.6));
    if (!q.b) {
      // The screen is punched out of the stroke, so the pattern never leaves the silhouette.
      layers.pop(); defs += `<pattern id="${uid}-screen" width="1.25" height="1.25" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H1.250V1.250H0ZM.225 .625a.4 .4 0 1 0 .8 0a.4 .4 0 1 0-.8 0Z" fill="${ink('Main-Shape', main)}" fill-rule="evenodd"/></pattern>`;
      const parts = tones(q.o!), solid = parts[1];
      add('Main-Dots', 'body', S(parts[0], `url(#${uid}-screen)`, sw * 2.3)); add('Main-Shape', 'secondary', solid && S(solid, ink('Main-Shape', main), sw * 1.7));
    }
    add('Marks', 'detail', q.g && P(q.g, ink('Marks', main)));
  } else if (style === 'color') {
    const a = ink('Main-Shape', grad ?? c1), b = ink('Secondary-Shape', c2), det = ink('Details', '#ffffff'), acc = ink('Accent', dark(c1, .35));
    if (solidOpen) {
      // One hue in two strengths. A second hue would suggest a second meaning.
      const parts = tones(q.o!), pale = ink('Secondary-Shape', safeColor(o.color2, light(c1, .42)));
      add('Secondary-Shape', 'secondary', S(parts[0], pale, sw * 1.9)); add('Main-Shape', 'body', S(parts[1], a, sw * 1.9));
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
      add('Shadow', 'body', `<g transform="translate(0 1.200)" opacity=".26"${sh}>${S(q.o!, ink('Shadow', plate), sw * 2)}</g>`);
      add('Plate', 'body', `<g transform="translate(.7 .9)">${S(q.o!, ink('Plate', plate), sw * 2)}</g>`);
      add('Main-Shape', 'body', S(q.o!, ink('Main-Shape', body), sw * 2));
      add('Highlight', 'secondary', `<g transform="translate(-.35 -.5)">${S(q.o!, ink('Highlight', '#ffffff'), sw * .4, ' opacity=".6"')}</g>`);
      add('Marks', 'detail', q.g && P(q.g, ink('Marks', body)));
    } else {
      add('Shadow', 'body', G(`<g transform="translate(0 1.800)" opacity=".3"${sh}>${F(fit.sh ?? q.b!, ink('Shadow', plate), 0)}</g>`, ''));
      add('Accent', 'detail', q.o && S(q.o, ink('Accent', plate), sw * 1.35), q.g && P(q.g, ink('Accent', plate)));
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
    const deep = dark(c1, .3), W = sw * 2.1;
    const pane = grad ?? lin('pane', light(c1, .42), c1, 60, .82, .95), rim = lin('rim', '#ffffff', '#ffffff', 60, .95, .12), sheen = lin('sheen', '#ffffff', '#ffffff', 60, .62, .06);
    const tube = grad ?? lin('tube', light(c1, .3), dark(c1, .05), 60, .9, .95), lit = lin('lit', '#ffffff', '#ffffff', 60, .9, .35);
    const rod = (d: string, w: string | number, on = 'Accent') => S(d, ink(on, tube), +w) + `<g transform="translate(-.2 -.38)">${S(d, lit, +w * .15)}</g>`;
    const bead = (d: string) => P(d, tube);
    if (solidOpen) {
      add('Controlled-Shadow', 'body', `<g transform="translate(0 .55)" opacity=".2">${S(q.o!, ink('Controlled-Shadow', deep), W)}</g>`);
      add('Main-Shape', 'body', S(q.o!, ink('Main-Shape', tube), W), q.g && bead(q.g));
      add('Internal-Reflection', 'body', `<g transform="translate(-.35 -.55)">${S(q.o!, ink('Internal-Reflection', lit), W * .15)}</g>`);
    } else {
      const nested = !!q.s && !q.x && contains(q), hasS = !!q.s && !nested, m = '';
      const loose = () => add('Accent', 'detail', q.o && rod(q.o, sw * 1.45), q.g && bead(q.g));
      add('Controlled-Shadow', 'body', G(`<g transform="translate(0 .55)" opacity=".22">${F(q.b!, ink('Controlled-Shadow', deep), .8)}</g>`, m));
      loose();
      const c = clip('body', q.b!);
      add('Main-Shape', 'body', G(P(q.b!, '#ffffff', ' opacity=".55"') + F(q.b!, ink('Main-Shape', pane), .8), m));
      // One reflection, cut by the silhouette, and a deeper lower edge where thick glass gathers colour.
      add('Glass-Surface', 'body', G(`<g${c}>${S(q.b!, ink('Glass-Surface', lin('depth', dark(c1, .2), dark(c1, .2), 60, .01, .42)), 1.8)}</g>`, m));
      add('Internal-Reflection', 'body', G(`<g${c}><path d="M-6-6H30V5.500C21 6 12 9 8 14.500 5 18.500 0 20-6 20Z" fill="${ink('Internal-Reflection', sheen)}" data-ink=""/></g>`, m));
      add('Edge-Highlight', 'body', G(`<g${c}>${S(q.b!, ink('Edge-Highlight', rim), 1.3)}</g>`, m));
      if (nested) add('Secondary-Shape', 'secondary', G(F(q.s!, ink('Secondary-Shape', lin('inset', '#ffffff', light(c1, .82), 60)), .4), m));
      if (hasS) {
        // The second part is a frosted pane, so the part behind it shows through softened.
        const cs = clip('front', q.s!), frost = lin('frosted', light(c1, .72), light(c1, .4), 60, .86, .84);
        add('Secondary-Shape', 'secondary', G(`<g transform="translate(0 .6)" opacity=".25">${P(q.s!, deep)}</g><g${cs}><path d="${q.s}" fill="#fff" fill-rule="evenodd" data-ink=""/><g${blur('frost', o.blur ?? 1.1)}>${F(q.b!, c1, .8)}</g><path d="${q.s}" fill="${ink('Secondary-Shape', frost)}" fill-rule="evenodd" data-ink=""/>${S(q.s!, '#ffffff', 1.1, ' opacity=".85"')}</g>`, m));
      }
      const pale = q.s ? flatten(q.s) : null, onPale = (x: string) => { if (!pale) return false; const p = flatten(x).flatMap((k) => k.pts); return inside(pale, p.reduce((a, v) => a + v[0], 0) / p.length, p.reduce((a, v) => a + v[1], 0) / p.length); };
      // Marks over a pale pane turn dark, marks over the tinted body stay white with a thin shade that keeps them readable.
      const paint = (d: string | undefined, draw: (d: string, col: string, w?: number, x?: string) => string) => { if (!d) return ''; if (q.x && q.s) return draw(d, ink('Details', deep)); const l = splitSubs(d), a = l.filter((x) => !onPale(x)).join(''), b = l.filter(onPale).join(''); return (a && `<g transform="translate(0 .45)" opacity=".4">${draw(a, deep)}</g>` + draw(a, ink('Details', '#ffffff'))) + (b && draw(b, ink('Details', deep))); };
      const marks = paint(q.d, S) + paint(q.f, (d, col) => P(d, col));
      add('Details', 'detail', marks && G(q.x ? marks : `<g${clip('marks', q.b!, q.s ? `<path d="${q.s}"/>` : '')}>${marks}</g>`, m));
    }
  } else if (style === 'soft') {
    const base = light(c1, .22), body = grad ?? lin('main', light(c1, .5), base, 60), deep = dark(c1, .42), sec = lin('sec', light(c2, .78), light(c2, .42), 60);
    const sh = blur('shadow', .8), inn = blur('inner', .7);
    if (solidOpen) {
      add('Shadow', 'body', `<g transform="translate(0 1)" opacity=".26"${sh}>${S(q.o!, ink('Shadow', c1), sw * 2)}</g>`);
      add('Main-Shape', 'body', S(q.o!, ink('Main-Shape', body), sw * 2.2));
      add('Inner-Glow', 'secondary', `<g transform="translate(-.3 -.45)">${S(q.o!, ink('Inner-Glow', '#ffffff'), sw * .5, ' opacity=".5"')}</g>`);
      add('Marks', 'detail', q.g && P(q.g, ink('Marks', body)));
    } else {
      add('Shadow', 'body', G(`<g transform="translate(0 1)" opacity=".26"${sh}>${F(fit.sh ?? q.b!, ink('Shadow', c1), 0)}</g>`, ''));
      add('Accent', 'detail', q.o && S(q.o, ink('Accent', light(c1, .1)), sw * 1.3), q.g && P(q.g, ink('Accent', light(c1, .1))));
      add('Main-Shape', 'body', G(F(q.b!, ink('Main-Shape', body), .8), ''));
      const c = clip('in', q.b!);
      add('Inner-Glow', 'body', G(`<g${c}><g${inn}><g transform="translate(-.7 -1)">${S(q.b!, dark(c1, .15), 1.5, ' opacity=".5"')}</g><g transform="translate(.8 1)">${S(q.b!, ink('Inner-Glow', '#ffffff'), 1.5, ' opacity=".8"')}</g></g></g>`, ''));
      add('Secondary-Shape', 'secondary', q.s && G(`<g transform="translate(0 .7)" opacity=".4"${blur('sdrop', .6)}>${F(q.s, c1, 0)}</g>${F(q.s, ink('Secondary-Shape', sec), .5)}`, ''));
      add('Details', 'detail', (q.d || q.f) && G((q.d ? S(q.d, ink('Details', deep)) : '') + (q.f ? P(q.f, ink('Details', deep)) : ''), ''));
    }
  } else if (style === '3d') {
    const face = grad ?? lin('face', light(c1, .34), c1, 45), side = dark(c1, .42), sec = lin('sec', light(c2, .4), c2, 45), side2 = dark(c2, .38);
    // Depth follows thickness: a body is a block, a stroke is a thin bar. Both fall the same way.
    const size = q.b ? Math.max(...splitSubs(q.b).map(bounds).map(([a, b, c, d]) => Math.min(c - a, d - b))) : 12, k = Math.min(1, Math.max(.4, size / 13));
    const N = 7, ex = (m: (i: number) => string, dx = .2 * k, dy = .3 * k) => Array.from({ length: N }, (_, i) => `<g transform="translate(${f((N - i) * dx)} ${f((N - i) * dy)})">${m(i)}</g>`).join('');
    const shift = (s: string) => `<g transform="translate(.3 -.1) scale(.94)">${s}</g>`;
    if (solidOpen) {
      add('Extrusion', 'body', shift(ex(() => S(q.o!, ink('Extrusion', side), sw * 1.8), .1, .15) + (q.g ? ex(() => P(q.g!, side), .1, .15) : '')));
      add('Face', 'body', shift(S(q.o!, ink('Face', face), sw * 1.8) + (q.g ? P(q.g, face) : '')));
      add('Edge-Light', 'secondary', shift(`<g transform="translate(-.45 -.45)">${S(q.o!, ink('Edge-Light', '#ffffff'), sw * .35, ' opacity=".65"')}</g>`));
    } else {
      const m = ''; const accent = q.o || q.g ? shift(ex(() => (q.o ? S(q.o, side, sw * 1.35) : '') + (q.g ? P(q.g, side) : ''), .1, .15) + (q.o ? S(q.o, ink('Accent', face), sw * 1.35) : '') + (q.g ? P(q.g, face) : '')) : '';
      add('Accent', 'detail', accent);
      add('Extrusion', 'body', shift(ex(() => G(F(q.b!, ink('Extrusion', side), .8), m))));
      add('Face', 'body', shift(G(F(q.b!, ink('Face', face), .8), m)));
      const c = clip('edge', q.b!);
      add('Edge-Light', 'body', shift(G(`<g${c}><g transform="translate(.35 .35)">${S(q.b!, ink('Edge-Light', '#ffffff'), .9, ' opacity=".6"')}</g></g>`, m)));
      add('Secondary-Shape', 'secondary', q.s && shift(`<g transform="translate(-.2 -.3)">${G(Array.from({ length: 4 }, (_, i) => `<g transform="translate(${f((4 - i) * .14)} ${f((4 - i) * .21)})">${F(q.s!, side2, .6)}</g>`).join('') + F(q.s, ink('Secondary-Shape', sec), .6), m)}</g>`));
      const dc = q.x ? dark(c2, .6) : '#ffffff';
      add('Details', 'detail', (q.d || q.f) && shift(`<g transform="translate(${q.s ? '-.2 -.3' : '0 0'})">${G((q.d ? `<g transform="translate(.25 .4)">${S(q.d, side, sw, ' opacity=".45"')}</g>` + S(q.d, ink('Details', dc)) : '') + (q.f ? P(q.f, ink('Details', dc)) : ''), m)}</g>`));
    }
  }
  for (const l of layers) l.name = layerName(glyph.id, l.name, !!glyph.base);
  return { layers, defs, c1, c2, from };
}
export const partsOf = (layers: Layer[]) => new Set<Part>(layers.map((l) => l.part));

/** Wraps the drawn pieces a motion aims at, so each can move alone. Returns the names of the pieces found. */
function isolate(layers: Layer[], q: Shape, mo: Motion, uid: string, found: Set<string>, glass: boolean, from: Map<string, string>): Layer[] {
  const want = new Set(mo.tracks.map((t) => t.part).filter((x) => /^[bsdofg]\d+$/.test(x))); if (!want.size) return layers;
  const map = new Map<string, string>(), own = new Map<string, string>(), status = q.k; if (status) for (const k of ['o', 'g'] as const) if (q[k]) splitSubs(q[k]!).forEach((x, i) => own.set(x, `${k}${i}`)); for (const k of ['g', 'f', 'o', 'd', 's', 'b'] as const) if (q[k] && !(status && (k === 'o' || k === 'g')) && !(glass && q.b && (k === 'b' || k === 's'))) splitSubs(q[k]!).forEach((x, i) => map.set(x, `${k}${i}`)); from.forEach((v, x) => splitSubs(x).forEach((y) => map.set(y, v)));
  // Cells are merged into one path per tone, so the grid says itself which of them belong to a moving part.
  layers = layers.map((l) => (/data-part/.test(l.markup) ? { ...l, markup: l.markup.replace(/<g data-part="([^"]+)">/g, (all, at: string) => { const n = at === '*' ? mo.tracks.map((t) => t.part).find((x) => /^[og]\d+$/.test(x)) : at; if (!n) return all; found.add(n); return `<g class="${uid}-${n}">`; }) } : l));
  // A glass body and its reflections share one silhouette, so they only ever move together.
  return layers.map((l) => (!glass && /-Highlight$/.test(l.name) && /clip-path/.test(l.markup) ? l : { ...l, markup: ((map) => l.markup.replace(/<path d="([^"]+)"([^>]*)\/>/g, (all, d: string, rest: string) => { const l2 = splitSubs(d), names = l2.map((x) => map.get(x)); if (names.some((n) => !n) || !names.some((n) => want.has(n!))) return all; /* A ring and its holes stay one path, whatever part each came from. */ const of = /evenodd/.test(rest) ? rings(l2) : l2.map((_, i) => i), runs: [string, string][] = []; l2.forEach((x, i) => { if (of[i] !== i) return; const n = names[i]!, last = runs[runs.length - 1], whole = x + l2.filter((_, j) => j !== i && of[j] === i).join(''); if (last && last[0] === n) last[1] += whole; else runs.push([n, whole]); }); return runs.map(([n, x]) => { const p = `<path d="${x}"${rest}/>`; if (!want.has(n)) return p; found.add(n); return `<g class="${uid}-${n}">${p}</g>`; }).join(''); }))(/data-status/.test(l.markup) ? own : map) }));
}
const dashed = (mk: string, v: number) => mk.replace(/ pathLength="1"/g, ` pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${f(1 - v)}"`).replace(/ data-ink=""/g, ` fill-opacity="${f(v)}" stroke-opacity="${f(v)}"`);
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
  const css = mo && !pose ? motionCss(mo, has, uid, { trigger: o.trigger }) : '';
  const drawn = pose?.all?.draw;
  let body = layers.filter((l) => !edit(l.name)?.hidden).map((l) => {
    const op = edit(l.name)?.opacity;
    let mk = l.markup;
    if (drawn !== undefined) mk = dashed(mk, drawn);
    if (pose) mk = mk.replace(new RegExp(`<g class="${uid}-([bsdofg]\\d+)">(<path[^>]*/>)</g>`, 'g'), (_, n: string, p: string) => `<g${poseAttrs(pose[n], originOf(live, n, mo!))}>${pose[n]?.draw !== undefined ? dashed(p, pose[n]!.draw!) : p}</g>`);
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
