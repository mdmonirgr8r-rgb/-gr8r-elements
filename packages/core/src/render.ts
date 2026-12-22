import type { Glyph, Shape } from './types';
import { autoColors, dark, light, mix, safeColor, HEX } from './color';
import { gridPath, halftone, pixelGrid, polys } from './raster';
import { flatten, halves, inside, splitSubs, tidy } from './path';
import { motionCss, originOf, poseAt, poseAttrs, resolveTracks, type Motion, type Part, type Pose } from './motion';

export const STYLES = ['glass', 'layered', 'color', 'pixel', 'halftone', 'duotone', 'line', 'outline', 'outline-duo', 'fill', 'fill-duo', 'soft', '3d'] as const;
export type StyleId = (typeof STYLES)[number];
export const STYLE_INFO: Record<StyleId, { name: string; note: string; group: 'Rich' | 'Texture' | 'Line' | 'Solid'; stroke: number; sound: string }> = {
  glass: { name: 'Glass', note: 'Frosted front plate over a saturated back shape', group: 'Rich', stroke: 1.5, sound: 'glass-chime' },
  layered: { name: 'Layered', note: 'Shadow, plate, body, highlight and detail as separate groups', group: 'Rich', stroke: 1.5, sound: 'layered-tap' },
  color: { name: 'Color', note: 'Flat multicolor with a shade plane', group: 'Rich', stroke: 1.6, sound: 'soft-hover' },
  soft: { name: 'Soft', note: 'Matte clay with an inner glow', group: 'Rich', stroke: 1.7, sound: 'soft-hover' },
  '3d': { name: '3D-inspired', note: 'Extruded solid with a lit face', group: 'Rich', stroke: 1.6, sound: 'object-spatial' },
  pixel: { name: 'Pixel', note: 'Redrawn on a 16, 24 or 32 cell grid', group: 'Texture', stroke: 1.5, sound: 'pixel-tick' },
  halftone: { name: 'Halftone', note: 'Editorial dot screen with a light direction', group: 'Texture', stroke: 1.25, sound: 'soft-hover' },
  line: { name: 'Line', note: '1.5 unit stroke, round caps and joins', group: 'Line', stroke: 1.5, sound: 'line-tick' },
  outline: { name: 'Outline', note: '2 unit stroke, square caps and mitred joins', group: 'Line', stroke: 2, sound: 'line-tick' },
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
}
export interface Layer { name: string; part: Exclude<Part, 'all'>; markup: string }
const f = (v: number) => String(Math.round(v * 1000) / 1000);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const FULL = 'x="-6" y="-6" width="36" height="36"';
const isRich = (s: StyleId) => ['glass', 'layered', 'color', 'soft', '3d'].includes(s);
const tidied = new WeakMap<Shape, Shape>();
const clean = (s: Shape): Shape => { let t = tidied.get(s); if (!t) { t = { ...s }; for (const k of ['b', 's', 'd', 'o', 'f', 'g', 'k'] as const) if (t[k]) t[k] = tidy(t[k]!); tidied.set(s, t); } return t; };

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
/** Build the named layers of an icon in one style, plus the defs they rely on. */
export function buildLayers(glyph: Pick<Glyph, 'id' | 'category' | 'shape' | 'base'>, given: RenderOptions = {}): { layers: Layer[]; defs: string; c1: string; c2: string } {
  const o = given.layers ? { ...given, layers: Object.fromEntries(Object.entries(given.layers).map(([k, v]) => [roleOf(glyph.id, k), v])) } : given;
  const style = o.style ?? 'line', q = clean(glyph.shape), uid = o.uid ?? 'lm', info = STYLE_INFO[style];
  const auto = autoColors(glyph.id, glyph.category, glyph.base), rich = isRich(style);
  let c1 = safeColor(o.color, rich ? auto[0] : 'currentColor'), c2 = safeColor(o.color2, rich ? (o.color && HEX.test(c1) ? light(c1, .5) : auto[1]) : c1);
  if (rich && !HEX.test(c1)) c1 = auto[0];
  if (rich && !HEX.test(c2)) c2 = auto[1];
  const sw = o.stroke ?? info.stroke, cap = o.cap ?? (style === 'outline' ? 'butt' : 'round'), join = o.join ?? (style === 'outline' ? 'miter' : 'round');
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
  const mask = (id: string, black: string) => { defs += `<mask id="${uid}-${id}" maskUnits="userSpaceOnUse" ${FULL}><rect ${FULL} fill="#fff"/>${black}</mask>`; return ` mask="url(#${uid}-${id})"`; };
  const clip = (id: string, d: string, rest = '') => { defs += `<clipPath id="${uid}-${id}"><path d="${d}" clip-rule="evenodd"/>${rest}</clipPath>`; return ` clip-path="url(#${uid}-${id})"`; };
  const blur = (id: string, sd: number) => { defs += `<filter id="${uid}-${id}" filterUnits="userSpaceOnUse" ${FULL}><feGaussianBlur stdDeviation="${sd}"/></filter>`; return ` filter="url(#${uid}-${id})"`; };
  const G = (inner: string, attrs: string) => (attrs ? `<g${attrs}>${inner}</g>` : inner);
  const cutK = q.k ? P(q.k, '#000') : '';
  const grad = o.gradient && HEX.test(o.gradient.from) && HEX.test(o.gradient.to) ? lin('user', o.gradient.from, o.gradient.to, o.gradient.angle) : null;
  const main = grad ?? c1;
  const solidOpen = !q.b; // stroke-only glyphs need extra weight in solid styles
  // Masks are created on first use so unused defs never ship.
  const once = (on: unknown, id: string, black: () => string) => { let v: string | null = null; return () => (on ? (v ??= mask(id, black())) : ''); };
  const cutB = once(q.x || q.k, 'cut-main', () => cutK + (q.x && q.s ? P(q.s, '#000') : ''));
  const cutTop = once(q.k, 'cut-top', () => cutK);

  if (style === 'line' || style === 'outline' || style === 'outline-duo') {
    const second = style === 'outline-duo' ? (safeColor(o.color2, HEX.test(c1) ? light(c1, .5) : c1)) : main;
    const dim = style === 'outline-duo' && second === c1 ? ' opacity=".42"' : '';
    if (style === 'outline-duo' && !q.s && !q.d && !q.f) {
      if (q.o && q.b) { add('Main-Shape', 'body', G(S(q.b, ink('Main-Shape', main)), cutB())); add('Accent', 'detail', S(q.o, ink('Accent', second), sw, dim)); }
      else {
        const subs = splitSubs(q.o ?? q.b!), [near, far] = subs.length > 1 ? [subs[0], subs.slice(1).join('')] : halves(q.o ?? q.b!);
        add('Secondary-Shape', 'secondary', G(S(near, ink('Secondary-Shape', second), sw, dim), cutB())); add('Main-Shape', 'body', G(S(far, ink('Main-Shape', main)), cutB()));
      }
    } else {
      add('Main-Shape', 'body', q.b && G(S(q.b, ink('Main-Shape', main)), cutB()), !q.b && q.o && S(q.o, ink('Main-Shape', main)));
      add('Secondary-Shape', 'secondary', q.s && G(S(q.s, ink('Secondary-Shape', second), sw, dim), cutTop()));
      add('Details', 'detail', (q.d || q.f) && G((q.d ? S(q.d, ink('Details', second), sw, dim) : '') + (q.f ? P(q.f, ink('Details', second), dim) : ''), cutTop()));
      if (q.b) add('Accent', 'detail', q.o && S(q.o, ink('Accent', main)));
    }
    add('Marks', 'detail', q.g && (style === 'outline' ? P(q.g, ink('Marks', main)) : P(q.g, ink('Marks', main))));
  } else if (style === 'fill' || style === 'fill-duo') {
    const duo = style === 'fill-duo', two = safeColor(o.color2, c1), low = duo && two === c1 ? ` opacity="${f(tone + .05)}"` : '';
    const holes = (q.d ? S(q.d, '#000', sw).replace(' pathLength="1"', '') : '') + (q.f ? P(q.f, '#000') : '');
    if (solidOpen) {
      let parts = duo ? splitSubs(q.o!) : [];
      if (duo && parts.length < 2) parts = halves(q.o!);
      if (duo) { add('Secondary-Shape', 'secondary', S(parts[0], ink('Secondary-Shape', two), sw * 1.9, low)); add('Main-Shape', 'body', S(parts.slice(1).join(''), ink('Main-Shape', main), sw * 1.9)); }
      else add('Main-Shape', 'body', S(q.o!, ink('Main-Shape', main), sw * 1.9));
    } else if (duo) {
      const cut = q.k || q.s ? mask('knock', cutK + (q.s ? F(q.s, '#000', sw + 1.2) : '')) : '';
      if (!q.s && !q.d && !q.f && !q.o) {
        defs += `<clipPath id="${uid}-half"><rect x="12" y="-6" width="18" height="36"/></clipPath>`;
        add('Secondary-Shape', 'secondary', G(F(q.b!, ink('Secondary-Shape', two)), cut + low));
        add('Main-Shape', 'body', G(F(q.b!, ink('Main-Shape', main)), ` clip-path="url(#${uid}-half)"`));
      } else {
        const flip = !!q.s;
        add('Main-Shape', 'body', G(F(q.b!, ink('Main-Shape', two)), cut + low));
        add('Secondary-Shape', 'secondary', q.s && G(F(q.s, ink('Secondary-Shape', main)), holes ? mask('holes', cutK + holes) : cutTop()));
        if (!flip || q.d || q.f) add('Details', 'detail', (q.d || q.f) && G((q.d ? S(q.d, ink('Details', main), sw * 1.15) : '') + (q.f ? P(q.f, ink('Details', main)) : ''), q.s ? mask('cut-d', cutK + F(q.s, '#000')) : cutTop()));
        add('Accent', 'detail', q.o && S(q.o, ink('Accent', main), sw * 1.3));
      }
    } else {
      const sCut = q.s ? F(q.s, '#000', sw + 1.6) : '';
      const mb = cutK || holes || sCut ? mask('knock', cutK + holes + sCut) : '';
      add('Main-Shape', 'body', G(F(q.b!, ink('Main-Shape', main)), mb));
      add('Secondary-Shape', 'secondary', q.s && G(F(q.s, ink('Secondary-Shape', main), sw * .6), cutK || holes ? mask('knock-top', cutK + holes) : ''));
      add('Accent', 'detail', q.o && S(q.o, ink('Accent', main), sw * 1.3));
    }
    add('Marks', 'detail', q.g && P(q.g, ink('Marks', main)));
  } else if (style === 'duotone') {
    const two = safeColor(o.color2, c1), op = ` opacity="${f(tone * .8)}"`;
    if (q.b || q.s) add('Tint', 'body', G(P((q.b ?? '') , ink('Tint', two)) + (q.s ? P(q.s, ink('Tint', two)) : ''), cutTop() + op));
    else add('Tint', 'body', S(q.o!, ink('Tint', two), sw * 3.2, op));
    add('Main-Shape', 'body', q.b && G(S(q.b, ink('Main-Shape', main)), cutB()), !q.b && q.o && S(q.o, ink('Main-Shape', main)));
    add('Secondary-Shape', 'secondary', q.s && G(S(q.s, ink('Secondary-Shape', main)), cutTop()));
    add('Details', 'detail', (q.d || q.f) && G((q.d ? S(q.d, ink('Details', main)) : '') + (q.f ? P(q.f, ink('Details', main)) : ''), cutTop()));
    if (q.b) add('Accent', 'detail', q.o && S(q.o, ink('Accent', main)));
    add('Marks', 'detail', q.g && P(q.g, ink('Marks', main)));
  } else if (style === 'pixel') {
    const n = o.pixels ?? 24, cells = pixelGrid(q, n), two = safeColor(o.color2, c1), low = two === c1;
    const body = gridPath(cells, n, [2]), sec = gridPath(cells, n, [3]);
    const crisp = ' shape-rendering="crispEdges"';
    add('Body-Pixels', 'body', body && P(body, ink('Body-Pixels', two), crisp + (low ? ' opacity=".22"' : '')));
    add('Secondary-Pixels', 'secondary', sec && P(sec, ink('Secondary-Pixels', two), crisp + (low ? ' opacity=".5"' : '')));
    add('Ink-Pixels', 'detail', P(gridPath(cells, n, [1, 4]), ink('Ink-Pixels', main), crisp));
  } else if (style === 'halftone') {
    const two = safeColor(o.color2, c1), dots = halftone(q, 2.5 - (o.density ?? .5) * 1.7, o.contrast ?? .5);
    const gap = q.b && (q.d || q.f) ? mask('screen-gap', (q.d ? S(q.d, '#000', sw * 2.6) : '') + (q.f ? F(q.f, '#000', 1.2) : '')) : '';
    add('Main-Dots', 'body', dots.b && G(P(dots.b, ink('Main-Dots', main)), gap));
    add('Secondary-Dots', 'secondary', dots.s && G(P(dots.s, ink('Secondary-Dots', two)), gap));
    add('Contour', 'body', q.b && G(S(q.b, ink('Contour', main), sw * .8), cutB()), q.s && G(S(q.s, ink('Contour', main), sw * .8), cutTop()));
    add('Details', 'detail', (q.d || q.f) && G((q.d ? S(q.d, ink('Details', main), sw * 1.2) : '') + (q.f ? P(q.f, ink('Details', main)) : ''), cutTop()), q.o && S(q.o, ink('Accent', main), q.b ? sw * 1.2 : sw * 1.6));
    if (!q.b) { const l = layers[layers.length - 1]; l.name = 'Main-Shape'; l.part = 'body'; const sh = splitSubs(q.o!); defs += `<pattern id="${uid}-screen" width="1.3" height="1.3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx=".65" cy=".65" r=".42" fill="${c1}"/></pattern>`; layers.unshift({ name: 'Dot-Shadow', part: 'secondary', markup: `<g transform="translate(1.500 1.500)">${S(sh.join(''), `url(#${uid}-screen)`, sw * 3)}</g>` }); }
    add('Marks', 'detail', q.g && P(q.g, ink('Marks', main)));
  } else if (style === 'color') {
    const a = ink('Main-Shape', grad ?? c1), b = ink('Secondary-Shape', c2), det = ink('Details', '#ffffff'), acc = ink('Accent', dark(c1, .35));
    if (solidOpen) {
      const parts = splitSubs(q.o!);
      add('Main-Shape', 'body', S(parts[0], a, sw * 1.9)); add('Secondary-Shape', 'secondary', parts.length > 1 && S(parts.slice(1).join(''), b, sw * 1.9));
      add('Marks', 'detail', q.g && P(q.g, acc));
    } else {
      add('Accent', 'detail', q.o && S(q.o, acc, sw * 1.25), q.g && P(q.g, acc));
      const sh = clip('shade', q.b!);
      add('Main-Shape', 'body', G(F(q.b!, a, 1), cutTop()));
      add('Shade', 'body', G(`<g${sh}><path d="M13.500-6H30V30H13.500Z" fill="${dark(c1, .5)}" opacity=".16" data-ink=""/></g>`, cutTop()));
      add('Secondary-Shape', 'secondary', q.s && G(F(q.s, b, 1), cutTop()));
      const onS = q.s ? dark(c1, .55) : det;
      add('Details', 'detail', (q.d || q.f) && G((q.d ? S(q.d, q.x ? ink('Details', onS) : det) : '') + (q.f ? P(q.f, q.x ? ink('Details', onS) : det) : ''), cutTop()));
      if (q.k) { const l = layers.shift()!; layers.push(l); }
    }
  } else if (style === 'layered') {
    const body = grad ?? lin('main', light(c1, .28), dark(c1, .12)), sec = lin('sec', light(c2, .45), c2), plate = dark(c1, .32);
    const sh = blur('shadow', 1);
    if (solidOpen) {
      add('Shadow', 'body', `<g transform="translate(0 1.800)" opacity=".28"${sh}>${S(q.o!, ink('Shadow', plate), sw * 2)}</g>`);
      add('Plate', 'body', `<g transform="translate(.7 .9)">${S(q.o!, ink('Plate', plate), sw * 2)}</g>`);
      add('Main-Shape', 'body', S(q.o!, ink('Main-Shape', body), sw * 2));
      add('Highlight', 'secondary', `<g transform="translate(-.35 -.5)">${S(q.o!, ink('Highlight', '#ffffff'), sw * .4, ' opacity=".6"')}</g>`);
      add('Marks', 'detail', q.g && P(q.g, ink('Marks', body)));
    } else {
      add('Shadow', 'body', G(`<g transform="translate(0 1.800)" opacity=".3"${sh}>${F(q.b!, ink('Shadow', plate), 0)}</g>`, cutTop()));
      add('Accent', 'detail', q.o && S(q.o, ink('Accent', plate), sw * 1.35), q.g && P(q.g, ink('Accent', plate)));
      add('Plate', 'body', G(`<g transform="translate(.6 1)">${F(q.b!, ink('Plate', plate), .8)}</g>`, cutTop()));
      add('Main-Shape', 'body', G(F(q.b!, ink('Main-Shape', body), .8), cutTop()));
      const c = clip('hl', q.b!);
      add('Highlight', 'body', G(`<g${c}><g transform="translate(0 .55)">${S(q.b!, ink('Highlight', '#ffffff'), 1.1, ' opacity=".5"')}</g></g>`, cutTop()));
      add('Secondary-Shape', 'secondary', q.s && G(`<g transform="translate(.4 .8)">${F(q.s, plate, .6, ' opacity=".45"')}</g>${F(q.s, ink('Secondary-Shape', sec), .6)}`, cutTop()));
      const dc = q.x ? dark(c1, .45) : '#ffffff';
      add('Details', 'detail', (q.d || q.f) && G((q.d ? (q.x ? '' : `<g transform="translate(0 .55)">${S(q.d, plate, sw, ' opacity=".5"')}</g>`) + S(q.d, ink('Details', dc)) : '') + (q.f ? P(q.f, ink('Details', dc)) : ''), cutTop()));
      if (q.k) { const i = layers.findIndex((l) => l.name === 'Accent'); if (i >= 0) layers.push(layers.splice(i, 1)[0]); }
    }
  } else if (style === 'glass') {
    const back = grad ?? lin('back', light(c1, .18), dark(c1, .06), 45), tint = lin('tint', light(c1, .72), light(c1, .4), 45, .62, .5), rim = lin('rim', '#ffffff', '#ffffff', 45, .95, .25);
    const bl = blur('frost', o.blur ?? 1.5), warm = lin('warm', c2, mix(c2, c1, .45), 45);
    if (solidOpen) {
      add('Back-Shape', 'body', S(q.o!, ink('Back-Shape', back), sw * 2), q.g && P(q.g, back));
      const disc = 'M9 15.500a6.500 6.500 0 1 1 13 0a6.500 6.500 0 1 1-13 0Z', cl = clip('front', disc);
      add('Glass-Plate', 'secondary', `<g${cl}><path d="${disc}" fill="#fff" data-ink=""/><g${bl}>${S(q.o!, back, sw * 2.2)}</g><path d="${disc}" fill="${ink('Glass-Plate', tint)}" data-ink=""/></g>`);
      add('Highlight', 'detail', S('M9.400 15.500a6.100 6.100 0 1 1 12.200 0a6.100 6.100 0 1 1-12.200 0Z', ink('Highlight', rim), .7));
    } else {
      const nested = !!q.s && !q.x && contains(q), hasS = !!q.s && !nested, front = hasS ? q.s! : q.b!;
      const blob = 'M12.500 7.800a5.700 5.700 0 1 1 11.400 0a5.700 5.700 0 1 1-11.400 0Z';
      const behind = hasS ? F(q.b!, ink('Back-Shape', back), .8) : P(blob, ink('Back-Shape', warm));
      // The loose disc goes to the very back, otherwise it hides strokes such as the plus of "add user". A real body still covers them.
      const loose = [q.o && S(q.o, ink('Accent', hasS ? dark(c1, .1) : c1), sw * 1.35), q.g && P(q.g, hasS ? back : c1)];
      if (hasS) add('Back-Shape', 'body', ...loose, G(behind, cutTop())); else add('Back-Shape', 'body', G(behind, cutTop()), ...loose);
      const cl = clip('front', front);
      const wash = hasS ? tint : lin('wash', light(c1, .5), c1, 45, .62, .82);
      add('Glass-Plate', 'secondary', G(`${hasS ? `<g transform="translate(0 .7)"${blur('drop', .7)}>${P(front, dark(c1, .4), ' opacity=".28"')}</g>` : ''}<g${cl}><path d="${front}" fill="#fff" fill-rule="evenodd" data-ink=""/><g${bl}>${behind}</g><path d="${front}" fill="${ink('Glass-Plate', wash)}" fill-rule="evenodd" data-ink=""/></g>`, cutTop()));
      add('Highlight', 'secondary', G(`<g${cl}>${S(front, ink('Highlight', rim), 1.3)}</g>`, cutTop()));
      add('Secondary-Shape', 'secondary', nested && G(F(q.s!, ink('Secondary-Shape', lin('inset', '#ffffff', '#ffffff', 45, 1, .72)), .4), cutTop()));
      // White marks belong on the plate. The plate has no outline to cover round line ends, so keep them inside it.
      // Marks over a pale second plate turn dark, marks over the saturated body stay white.
      const pale = q.s ? flatten(q.s) : null, onPale = (x: string) => { if (!pale) return false; const p = flatten(x).flatMap((k) => k.pts); return inside(pale, p.reduce((a, v) => a + v[0], 0) / p.length, p.reduce((a, v) => a + v[1], 0) / p.length); };
      const tone2 = (d: string | undefined, paint: (d: string, col: string) => string) => { if (!d) return ''; if (q.x || !pale) return paint(d, ink('Details', q.x ? dark(c1, .25) : '#ffffff')); const l = splitSubs(d), a = l.filter((x) => !onPale(x)).join(''), b = l.filter(onPale).join(''); return (a && paint(a, ink('Details', '#ffffff'))) + (b && paint(b, ink('Details', dark(c1, .2)))); };
      const marks = tone2(q.d, S) + tone2(q.f, P);
      add('Details', 'detail', (q.d || q.f) && G(q.x ? marks : `<g${clip('marks', q.b!, q.s ? `<path d="${q.s}"/>` : '')}>${marks}</g>`, cutTop()));
      if (q.k && q.o) { layers[0].markup = layers[0].markup.replace(S(q.o, ink('Accent', hasS ? dark(c1, .1) : c1), sw * 1.35), ''); add('Accent', 'detail', S(q.o, ink('Accent', dark(c1, .1)), sw * 1.35)); }
    }
  } else if (style === 'soft') {
    const base = light(c1, .52), body = grad ?? lin('main', light(c1, .74), base, 60), deep = mix(c1, '#000000', .06), sec = lin('sec', '#ffffff', light(c2, .55), 60);
    const sh = blur('shadow', 1.3), inn = blur('inner', .8);
    if (solidOpen) {
      add('Shadow', 'body', `<g transform="translate(0 1.600)" opacity=".42"${sh}>${S(q.o!, ink('Shadow', c1), sw * 2)}</g>`);
      add('Main-Shape', 'body', S(q.o!, ink('Main-Shape', body), sw * 2.2));
      add('Inner-Glow', 'secondary', `<g transform="translate(-.3 -.45)">${S(q.o!, ink('Inner-Glow', '#ffffff'), sw * .6, ' opacity=".75"')}</g>`);
      add('Marks', 'detail', q.g && P(q.g, ink('Marks', body)));
    } else {
      add('Shadow', 'body', G(`<g transform="translate(0 1.700)" opacity=".45"${sh}>${F(q.b!, ink('Shadow', c1), 0)}</g>`, cutTop()));
      add('Accent', 'detail', q.o && S(q.o, ink('Accent', mix(base, c1, .45)), sw * 1.3), q.g && P(q.g, ink('Accent', mix(base, c1, .45))));
      add('Main-Shape', 'body', G(F(q.b!, ink('Main-Shape', body), .8), cutTop()));
      const c = clip('in', q.b!);
      add('Inner-Glow', 'body', G(`<g${c}><g${inn}><g transform="translate(-.7 -1)">${S(q.b!, c1, 1.6, ' opacity=".5"')}</g><g transform="translate(.8 1)">${S(q.b!, ink('Inner-Glow', '#ffffff'), 1.6)}</g></g></g>`, cutTop()));
      add('Secondary-Shape', 'secondary', q.s && G(`<g transform="translate(0 .7)" opacity=".4"${blur('sdrop', .6)}>${F(q.s, c1, 0)}</g>${F(q.s, ink('Secondary-Shape', sec), .5)}`, cutTop()));
      add('Details', 'detail', (q.d || q.f) && G((q.d ? S(q.d, ink('Details', deep)) : '') + (q.f ? P(q.f, ink('Details', deep)) : ''), cutTop()));
      if (q.k) { const i = layers.findIndex((l) => l.name === 'Accent'); if (i >= 0) layers.push(layers.splice(i, 1)[0]); }
    }
  } else if (style === '3d') {
    const face = grad ?? lin('face', light(c1, .34), c1, 45), side = dark(c1, .42), sec = lin('sec', light(c2, .4), c2, 45), side2 = dark(c2, .38);
    const N = 7, ex = (m: (i: number) => string, dx = .27, dy = .4) => Array.from({ length: N }, (_, i) => `<g transform="translate(${f((N - i) * dx)} ${f((N - i) * dy)})">${m(i)}</g>`).join('');
    const shift = (s: string) => `<g transform="translate(.1 -.4) scale(.92)">${s}</g>`;
    if (solidOpen) {
      add('Extrusion', 'body', shift(ex(() => S(q.o!, ink('Extrusion', side), sw * 2)) + (q.g ? ex(() => P(q.g!, side)) : '')));
      add('Face', 'body', shift(S(q.o!, ink('Face', face), sw * 2) + (q.g ? P(q.g, face) : '')));
      add('Edge-Light', 'secondary', shift(`<g transform="translate(-.45 -.45)">${S(q.o!, ink('Edge-Light', '#ffffff'), sw * .35, ' opacity=".65"')}</g>`));
    } else {
      const m = cutTop(); const accent = q.o || q.g ? shift(ex(() => (q.o ? S(q.o, side, sw * 1.35) : '') + (q.g ? P(q.g, side) : '')) + (q.o ? S(q.o, ink('Accent', face), sw * 1.35) : '') + (q.g ? P(q.g, face) : '')) : '';
      if (!q.k) add('Accent', 'detail', accent);
      add('Extrusion', 'body', shift(ex(() => G(F(q.b!, ink('Extrusion', side), .8), m))));
      add('Face', 'body', shift(G(F(q.b!, ink('Face', face), .8), m)));
      const c = clip('edge', q.b!);
      add('Edge-Light', 'body', shift(G(`<g${c}><g transform="translate(.35 .35)">${S(q.b!, ink('Edge-Light', '#ffffff'), .9, ' opacity=".6"')}</g></g>`, m)));
      add('Secondary-Shape', 'secondary', q.s && shift(`<g transform="translate(-.5 -.75)">${G(Array.from({ length: 4 }, (_, i) => `<g transform="translate(${f((4 - i) * .22)} ${f((4 - i) * .32)})">${F(q.s!, side2, .6)}</g>`).join('') + F(q.s, ink('Secondary-Shape', sec), .6), m)}</g>`));
      const dc = q.x ? dark(c2, .6) : '#ffffff';
      add('Details', 'detail', (q.d || q.f) && shift(`<g transform="translate(${q.s ? '-.5 -.75' : '0 0'})">${G((q.d ? `<g transform="translate(.25 .4)">${S(q.d, side, sw, ' opacity=".45"')}</g>` + S(q.d, ink('Details', dc)) : '') + (q.f ? P(q.f, ink('Details', dc)) : ''), m)}</g>`));
      if (q.k) add('Accent', 'detail', accent);
    }
  }
  for (const l of layers) l.name = layerName(glyph.id, l.name, !!glyph.base);
  return { layers, defs, c1, c2 };
}
export const partsOf = (layers: Layer[]) => new Set<Part>(layers.map((l) => l.part));

/** Wraps the drawn pieces a motion aims at, so each can move alone. Returns the names of the pieces found. */
function isolate(layers: Layer[], q: Shape, mo: Motion, uid: string, found: Set<string>): Layer[] {
  const want = new Set(mo.tracks.map((t) => t.part).filter((x) => /^[bsdofg]\d+$/.test(x))); if (!want.size) return layers;
  const map = new Map<string, string>(); for (const k of ['g', 'f', 'o', 'd', 's', 'b'] as const) if (q[k]) splitSubs(q[k]!).forEach((x, i) => map.set(x, `${k}${i}`));
  // Glass clips its front plate to a fixed outline, so moving the fill inside it would show nothing.
  return layers.map((l) => (/(Glass-Plate|Highlight)$/.test(l.name) && /clip-path/.test(l.markup) ? l : { ...l, markup: l.markup.replace(/<path d="([^"]+)"([^>]*)\/>/g, (all, d: string, rest: string) => { const l2 = splitSubs(d), names = l2.map((x) => map.get(x)); if (names.some((n) => !n) || !names.some((n) => want.has(n!))) return all; return l2.map((x, i) => { const n = names[i]!, p = `<path d="${x}"${rest}/>`; if (!want.has(n)) return p; found.add(n); return `<g class="${uid}-${n}">${p}</g>`; }).join(''); }) }));
}
const dashed = (mk: string, v: number) => mk.replace(/ pathLength="1"/g, ` pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${f(1 - v)}"`).replace(/ data-ink=""/g, ` fill-opacity="${f(v)}" stroke-opacity="${f(v)}"`);
/** Render a complete SVG document string. */
export function renderIcon(glyph: Pick<Glyph, 'id' | 'name' | 'category' | 'shape' | 'base'>, o: RenderOptions = {}): string {
  const uid = (o.uid ?? `lm-${glyph.id}`).replace(/[^\w-]/g, ''), built = buildLayers(glyph, { ...o, uid });
  let { layers, defs } = built;
  if (o.order?.length) { const rank = o.order.map((n) => roleOf(glyph.id, n)); layers = [...layers].sort((a, b) => { const i = rank.indexOf(roleOf(glyph.id, a.name)), j = rank.indexOf(roleOf(glyph.id, b.name)); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); }); }
  const edit = (n: string) => o.layers?.[n] ?? o.layers?.[roleOf(glyph.id, n)];
  const has = new Set<string>(partsOf(layers)), mo = o.motion ?? null; if (mo) layers = isolate(layers, clean(glyph.shape), mo, uid, has);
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
  if (o.shadow) { defs += `<filter id="${uid}-ds" filterUnits="userSpaceOnUse" ${FULL}><feDropShadow dx="0" dy="${f(o.shadow * .5)}" stdDeviation="${f(o.shadow * .5)}" flood-color="#0b0b24" flood-opacity=".32"/></filter>`; body = `<g filter="url(#${uid}-ds)">${body}</g>`; }
  if (o.blur && (o.style ?? 'line') !== 'glass') { defs += `<filter id="${uid}-bl" filterUnits="userSpaceOnUse" ${FULL}><feGaussianBlur stdDeviation="${f(o.blur)}"/></filter>`; body = `<g filter="url(#${uid}-bl)">${body}</g>`; }
  if (o.rotate) body = `<g transform="rotate(${f(o.rotate)} 12 12)">${body}</g>`;
  const pad = o.padding ?? 0, vb = `${f(-pad)} ${f(-pad)} ${f(24 + pad * 2)} ${f(24 + pad * 2)}`;
  const bg = safeColor(o.background, '');
  const rect = bg ? `<g id="${uid}-Container"><rect x="${f(-pad)}" y="${f(-pad)}" width="${f(24 + pad * 2)}" height="${f(24 + pad * 2)}" rx="${f(o.radius ?? 0)}" fill="${bg}"/></g>` : '';
  const size = o.size ?? 24;
  return `<svg${o.xmlns === false ? '' : ' xmlns="http://www.w3.org/2000/svg"'} id="${uid}" width="${f(size)}" height="${f(size)}" viewBox="${vb}" fill="none"${mo ? ' overflow="visible"' : ''}${o.opacity !== undefined && o.opacity < 1 ? ` opacity="${f(o.opacity)}"` : ''}${o.title ? ` role="img" aria-label="${esc(o.title)}"` : ' aria-hidden="true"'}>${css ? `<style>${css}</style>` : ''}${defs ? `<defs>${tidyAttrs(defs)}</defs>` : ''}${rect}${tidyAttrs(body)}</svg>`;
}
const tidyAttrs = (s: string) => s.replace(/(\d\.\d*?)0+(?=[\s)"a-zA-Z-])/g, '$1').replace(/(\d)\.(?=[\s)"a-zA-Z-])/g, '$1');
