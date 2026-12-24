/** Reads an element of the preview. Every number and value here comes from the browser: rectangles and computed styles, nothing else. */
export interface Box { x: number; y: number; w: number; h: number }
export interface Sides { t: number; r: number; b: number; l: number }
export interface Row { name: string; value: string; /** The CSS property, when it is one. */ css?: string; swatch?: string }
export interface Info { name: string; /** The tag or role, and the words on it. */ kind: string; words: string; box: Box; padding: Sides; margin: Sides; border: Sides; gaps: Box[]; gap: string; font: string; groups: { title: string; rows: Row[] }[] }
const n = (v: string) => parseFloat(v) || 0, px = (v: number) => `${+v.toFixed(2)}px`;
const sides = (s: CSSStyleDeclaration, k: string, end = ''): Sides => ({ t: n(s.getPropertyValue(`${k}-top${end}`)), r: n(s.getPropertyValue(`${k}-right${end}`)), b: n(s.getPropertyValue(`${k}-bottom${end}`)), l: n(s.getPropertyValue(`${k}-left${end}`)) });
export const isVector = (e: Element): e is SVGGraphicsElement => 'ownerSVGElement' in e && !!(e as SVGElement).ownerSVGElement;
export const rect = (e: Element): Box => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
/** A name people recognize: the role or tag, and what is written on it. */
export function nameOf(e: Element) { const label = e.getAttribute('aria-label') ?? (e.children.length === 0 ? e.textContent?.trim() : ''), tag = e.getAttribute('role') ?? e.tagName.toLowerCase(); return label ? `${tag} “${label.length > 28 ? `${label.slice(0, 28)}…` : label}”` : tag; }
const clear = (v: string) => v === 'rgba(0, 0, 0, 0)' || v === 'transparent';
/** #1b1b1b in place of rgb(27, 27, 27). Other color spaces stay as the browser writes them. */
export function hex(v: string) { const m = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(v); return m ? `#${[m[1], m[2], m[3]].map((x) => (+x).toString(16).padStart(2, '0')).join('')}${m[4] ? Math.round(+m[4] * 255).toString(16).padStart(2, '0') : ''}` : v; }
export function read(e: Element, win: Window): Info {
  const s = win.getComputedStyle(e), box = rect(e), padding = sides(s, 'padding'), margin = sides(s, 'margin'), border = sides(s, 'border', '-width'), flow = /flex|grid/.test(s.display), g = (name: string, css: string, skip?: string[]): Row[] => { const v = s.getPropertyValue(css); return !v || skip?.includes(v) ? [] : [{ name, value: v, css }]; }, color = (name: string, css: string): Row[] => { const v = s.getPropertyValue(css); return clear(v) ? [] : [{ name, value: hex(v), css, swatch: v }]; };
  const kids = flow ? [...e.children].filter((c) => win.getComputedStyle(c).position !== 'absolute').map(rect).filter((r) => r.w && r.h) : [], gaps: Box[] = [];
  for (let i = 1; i < kids.length; i++) { const a = kids[i - 1], b = kids[i], dx = b.x - a.x - a.w, dy = b.y - a.y - a.h; if (dx > 0.5 && b.y < a.y + a.h) gaps.push({ x: a.x + a.w, y: box.y + padding.t, w: dx, h: box.h - padding.t - padding.b }); else if (dy > 0.5) gaps.push({ x: box.x + padding.l, y: a.y + a.h, w: box.w - padding.l - padding.r, h: dy }); }
  const holder = (() => { for (let p = e.parentElement; p; p = p.parentElement) if (win.getComputedStyle(p).containerType !== 'normal') return p; return null; })(), parent = e.parentElement && rect(e.parentElement), all = (x: Sides) => `${px(x.t)} ${px(x.r)} ${px(x.b)} ${px(x.l)}`, has = (x: Sides) => x.t || x.r || x.b || x.l;
  const vector: Row[] = isVector(e) ? (() => { let b: DOMRect | null = null; try { b = e.getBBox(); } catch { /* not drawn */ } return [...(b ? [{ name: 'Drawn size', value: `${+b.width.toFixed(1)} × ${+b.height.toFixed(1)}` }] : []), ...color('Fill', 'fill'), ...color('Stroke', 'stroke'), ...g('Stroke width', 'stroke-width'), ...g('Dashes', 'stroke-dasharray', ['none'])]; })() : [];
  const groups = [
    { title: 'Layout', rows: [...g('Display', 'display'), ...(/flex/.test(s.display) ? [...g('Direction', 'flex-direction'), ...g('Wrap', 'flex-wrap', ['nowrap'])] : []), ...(/grid/.test(s.display) ? g('Columns', 'grid-template-columns') : []), ...(flow ? [...g('Align', 'align-items', ['normal']), ...g('Justify', 'justify-content', ['normal']), ...g('Gap', 'gap', ['normal'])] : []), ...g('Overflow', 'overflow', ['visible'])] },
    { title: 'Dimensions', rows: [{ name: 'Width', value: px(box.w), css: 'width' }, { name: 'Height', value: px(box.h), css: 'height' }, ...g('Min width', 'min-width', ['0px', 'auto']), ...g('Max width', 'max-width', ['none']), ...g('Min height', 'min-height', ['0px', 'auto']), ...g('Max height', 'max-height', ['none'])] },
    { title: 'Spacing', rows: [...(has(padding) ? [{ name: 'Padding', value: all(padding), css: 'padding' }] : []), ...(has(margin) ? [{ name: 'Margin', value: all(margin), css: 'margin' }] : [])] },
    { title: 'Typography', rows: isVector(e) ? [] : [{ name: 'Family', value: s.fontFamily.split(',')[0].replace(/"/g, ''), css: 'font-family' }, ...g('Size', 'font-size'), ...g('Weight', 'font-weight'), ...g('Line height', 'line-height'), ...g('Letter spacing', 'letter-spacing', ['normal']), ...g('Align', 'text-align', ['start']), ...color('Color', 'color')] },
    { title: 'Appearance', rows: [...color('Background', 'background-color'), ...g('Image', 'background-image', ['none']), ...g('Opacity', 'opacity', ['1'])] },
    { title: 'Vector', rows: vector },
    { title: 'Border', rows: [...(has(border) ? [{ name: 'Width', value: all(border), css: 'border-width' }, ...color('Color', 'border-top-color'), ...g('Style', 'border-top-style')] : []), ...g('Radius', 'border-radius', ['0px'])] },
    { title: 'Effects', rows: [...g('Shadow', 'box-shadow', ['none']), ...g('Filter', 'filter', ['none']), ...g('Transform', 'transform', ['none'])] },
    { title: 'Position', rows: [{ name: 'X, Y', value: `${Math.round(box.x)}, ${Math.round(box.y)}` }, ...(parent ? [{ name: 'In its parent', value: `${Math.round(box.x - parent.x)}, ${Math.round(box.y - parent.y)}` }] : []), ...g('Position', 'position', ['static']), ...g('Z index', 'z-index', ['auto'])] },
    { title: 'Responsive', rows: [{ name: 'Screen', value: `${win.innerWidth}px wide` }, ...(holder ? [{ name: 'Measures', value: `${Math.round(rect(holder).w)}px container` }] : []), ...g('Grow, shrink, basis', 'flex', ['0 1 auto'])] },
    { title: 'Animation', rows: [...g('Name', 'animation-name', ['none']), ...(s.animationName !== 'none' ? [...g('Duration', 'animation-duration'), ...g('Easing', 'animation-timing-function')] : []), ...(s.transitionDuration.split(',').some((d) => n(d) > 0) ? [...g('Transition', 'transition-property'), ...g('Takes', 'transition-duration'), ...g('Easing', 'transition-timing-function')] : [])] },
  ].filter((x) => x.rows.length);
  return { name: nameOf(e), kind: e.getAttribute('role') ?? e.tagName.toLowerCase(), words: nameOf(e).match(/“(.*)”/)?.[1] ?? '', box, padding, margin, border, gaps, gap: s.gap, font: s.fontSize, groups };
}
export const toCss = (i: Info) => i.groups.flatMap((g) => g.rows).filter((r) => r.css).map((r) => `${r.css}: ${r.value};`).join('\n');
