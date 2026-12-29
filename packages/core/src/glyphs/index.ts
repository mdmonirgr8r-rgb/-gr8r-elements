import type { Authored, Glyph, Shape } from '../types';
import { c, place, r, shift } from '../geom';
import { bounds, ease, splitSubs } from '../path';
import { A } from './a';
import { B } from './b';
import { C } from './c';
import { ASSIGN } from './assign';
import { CLOCKS, PLAY, PLAY_MARK, VOICE } from './play';
import { TOO_CLOSE } from './clash';
import { D } from './d';
import { E } from './e';
import { F } from './f';
import { G } from './g';
import { FRAMES } from './frames';
import { HOST_CLASS } from './hosts';
import { INNER, MARKS, type Mark } from './marks';
import { SNUG } from './snug';
import { settled, statused, statusParts, twoHands } from '../pair/drawn';
import { swell, type Drawing } from '../pair/kit';
import { move, round } from '../pair/path';
import { AWAY, FRAME, MARK, PATCH, REDRAW } from '../pair/redraw';
import { SIZES } from '../pair/sizes';

const VERSION = '3.0.0';
/** Wording and motion of the first statuses. Their drawing comes from the shared symbols, like every other status. */
const BADGE: Record<string, { tags: string; verb: string; anim: string }> = {
  plus: { tags: 'add new create', verb: 'with an add badge', anim: 'twist:o' },
  minus: { tags: 'remove subtract', verb: 'with a remove badge', anim: 'slide:o:1' },
  check: { tags: 'done verified approved success', verb: 'with a confirmed badge', anim: 'draw:o' },
  x: { tags: 'cancel delete error failed', verb: 'with a failed badge', anim: 'shake:o' },
  alert: { tags: 'warning attention important', verb: 'with a warning badge', anim: 'flash:o' },
  up: { tags: 'upload send increase', verb: 'with an upload badge', anim: 'go-u:o' },
  down: { tags: 'download receive save', verb: 'with a download badge', anim: 'go-d:o' },
  lock: { tags: 'secure private protected', verb: 'with a lock badge', anim: 'pulse:g' },
};
const HOSTS: Record<string, string> = {
  folder: 'plus minus check x alert up down lock', file: 'plus minus check x alert up down lock',
  calendar: 'plus minus check x alert', mail: 'plus minus check x alert', cloud: 'plus check x alert up down lock',
  database: 'plus minus check x alert up down lock', message: 'plus check x alert', user: 'minus check x alert up down lock',
  image: 'plus minus check x up down', bell: 'plus minus check x', bookmark: 'plus minus check x', cart: 'plus minus check x',
  bag: 'plus minus check x', 'map-pin': 'plus minus check x', server: 'plus minus check x alert up down lock',
  smartphone: 'plus check x alert up down lock', laptop: 'check x alert lock', package: 'plus minus check x up down',
  book: 'plus minus check x', clipboard: 'plus check x', globe: 'plus check x alert lock', home: 'plus check x lock',
  video: 'plus check x', music: 'plus minus check x', tag: 'plus minus check x', 'credit-card': 'plus minus check x lock',
  clock: 'plus check x alert', heart: 'plus minus check x', wallet: 'plus check x', key: 'plus check x',
};
const SPELL: Record<string, string> = { wifi: 'Wi-Fi', tshirt: 'T-shirt', 'printer-3d': '3D Printer', 'e-reader': 'E-reader', 'u-turn': 'U-turn', 'i-beam': 'I-beam', 'x-ray': 'X-ray' };
const title = (id: string) => SPELL[id] ?? id.split('-').map((w) => (/^(ai|qr|vr|id|tv|usb|nfc|dna|cpu|ufo|api|rss|cctv|atm|sim|ram|ev|vpn)$/.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))).join(' ');

/** Statuses that make sense for each kind of thing. Hosts are listed in hosts.ts, which `npm run hosts` measures. */
const STATUS: Record<string, string> = {
  data: 'plus minus check x alert lock up down refresh search edit link share star heart clock question gear user dollar play pause code right left',
  item: 'plus minus check x alert lock up down refresh search edit link share star heart clock question gear user dollar',
  device: 'plus minus check x alert lock refresh search gear question info bolt wifi link pause play star heart clock user up down',
  place: 'plus minus check x alert lock search star heart clock question user dollar key', vehicle: 'plus minus check x alert lock clock search refresh bolt dollar star heart question gear user',
  product: 'plus minus check x star heart search dollar percent question alert clock', living: 'plus minus check x heart star search alert question',
};
const SAY: Record<string, string> = { plus: 'add', minus: 'remove', check: 'confirmed', x: 'failed or cancelled', alert: 'needs attention', lock: 'locked', up: 'upload', down: 'download', refresh: 'sync or renew', search: 'search', edit: 'edit', link: 'link', share: 'share', star: 'favorite', heart: 'liked', clock: 'scheduled or recent', question: 'help', info: 'details', gear: 'settings', user: 'personal or assigned', dollar: 'price or cost', play: 'start', pause: 'paused', code: 'developer', right: 'export', left: 'import', bolt: 'fast or charging', wifi: 'connected', percent: 'discount', key: 'access' };
/** Where a symbol's pieces sit once they are added to a drawing that already has marks of its own. */
const aim = (verb: string, [n, k]: [number, number], d: string, f: string, d0: number, f0: number) => `${verb}:${[n && `${d}${d0}-${d0 + n - 1}`, k && `${f}${f0}-${f0 + k - 1}`].filter(Boolean).join('+')}`;
/** Artwork is put together when it is first needed, so ten thousand icons load as quickly as a few hundred. */
const lazy = (g: Omit<Glyph, 'shape'>, make: () => Shape): Glyph => { let q: Shape | undefined; return Object.defineProperty(g, 'shape', { enumerable: true, configurable: true, get: () => (q ??= make()) }) as Glyph; };
/**
 * Drawings that would lose what makes them recognisable when a status takes the lower right corner: a stand, a stem, a second wheel.
 * They step back a little instead. Scale, then where the left and top edge of the drawing go.
 */
const FIT: Record<string, [number, number, number]> = Object.fromEntries(`umbrella .84 2.500 2.500|wine .92 2.800 2.800|lamp .86 2.500 2.800|microphone .88 2.600 2.500|studio-mic .88 2.600 2.500|sofa .8 2.500 4.500|medal .88 2.800 2.800|landmark .84 2.500 2.800|bank .86 2.500 2.800|truck .8 2.500 5|ambulance .8 2.500 5|trophy .86 2.500 2.800|hammer .92 3 3|hot-air-balloon .88 3 2.300|music .84 2.600 3|template .84 2.600 3|id-badge .92 3 2.500|map-pin .92 3 2.500|bicycle .82 2.500 4.500|tractor .86 2.500 3.500|excavator .86 2.500 3.500|pagoda .86 2.500 2.300|video .86 2.500 5|atm .9 2.500 2.800|sim-card .92 3 2.500|passport .92 3 2.500|lightbulb .92 3 2.500|smart-bulb .86 2.500 2.500|robot .86 2.500 2.500|chatbot .9 2.500 2.500|ring .9 3.500 2.300|gamepad .86 2.500 5|film-roll .8 2.500 3.500|gift .92 2.600 2.500|monitor .86 2.500 3|speaker .94 3 2.500|smoke-detector .86 2.500 3|soccer-ball .92 2.600 2.600|basketball .92 2.600 2.600|circuit-board .92 2.600 2.600|camera .9 2.600 3.500|target .92 2.600 2.600|burger .9 2.500 3|video-doorbell .92 4 2.500|binder .92 2.600 2.600|gift-card .92 2.500 4.500|plane-ticket .9 2.500 4.500|radio .92 2.500 3|vr-headset .88 2.500 5.500|key .9 2.600 3|cookie .92 2.600 2.600|money-bag .92 2.800 2.500|robot-vacuum .92 2.500 2.500|turntable .92 2.600 3|amplifier .92 2.600 3|hard-drive .92 3 2.500|washing-machine .92 3 2.500|watch .9 3 2.500|frying-pan .92 2.500 3|donut .92 2.600 2.600|train .9 3 2.500|tram .9 3 2.500|bus .9 2.600 3|car .88 2.500 4|taxi .88 2.500 2.500|camper-van .88 2.500 4.500|submarine .88 2.500 3|cargo-ship .88 2.500 3|bulldozer .88 2.500 3.500|robot-arm .9 2.500 3|barcode-scanner .9 2.500 3|blueprint .9 2.500 4|photo-album .9 2.500 4|polaroid .92 3 2.500|scroll .9 2.500 2.800|component .9 2.500 2.500|candle .92 4 2.500|suitcase .92 3 2.500|bed .88 2.500 3.500`.split('|').map((x) => { const [id, ...n] = x.split(' '); return [id, n.map(Number)]; })) as never;
/** Small parts that a status would leave as half a hook, and that the drawing reads well without. */
const LEAVE: Record<string, 's' | 'd'> = { wallet: 's', 'printer-3d': 'd' };
/** What a drawing shows moves out of the corner the status takes. */
const ASIDE: Record<string, Partial<Shape>> = {
  'file-image': { d: 'M13.200 3V6.300A2.500 2.500 0 0 0 15.700 8.800H19M7.700 14.200L8.900 12.500a.8 .8 0 0 1 1.300 0L11.400 14.200', f: c(8.900, 8.800, 1.200) },
  mail: { d: 'M4.150 7.700l6.350 3.800a2.900 2.900 0 0 0 3 0l6.350-3.800' },
  barn: { d: 'M10.500 8.500h3M6.800 21v-5.300a1.200 1.200 0 0 1 1.200-1.200h2.800' },
  bicycle: { b: c(5.300, 12.800, 3.500), s: c(16.900, 12.800, 3.500), o: 'M5.300 12.800 8.500 5.300h5.900l2.500 7.500M8.500 5.300 11.700 12.800H5.300M11.700 12.800l2.700-7.500L13.500 1.800H16M7 3.300h3' },
  'film-roll': { d: 'M17.300 11.200v0M17.300 14.800v0M3 10h9', o: 'M5.200 6V2.500h4.600V6' },
  'power-bank': { d: 'M12 5.500l-2.600 4h4.200l-2.600 4', f: undefined }, parking: { d: 'M8 14.800V6.900h3.400a2.550 2.550 0 0 1 0 5.100H8' }, 'sim-card': { s: r(7.500, 8.800, 6, 6, 1.500), d: 'M7.500 11.800h6' },
  castle: { d: 'M6.600 21v-3.800a2.100 2.100 0 0 1 4.200 0V21M7 10.500h1.500M15.500 10.500H17' }, garage: { d: 'M6 21v-7.300h5V21M6 17.300h5' },
  door: { f: c(9.300, 12.300, 1.200) }, boombox: { s: c(7.700, 14.900, 2.200) }, warehouse: { s: r(5.500, 16.300, 4.700, 4.700, .800) + r(5.500, 11.600, 4.700, 4.700, .800) },
  coin: { d: 'M12.400 7.900c-.300-.800-1.150-1.200-2.200-1.200-1.250 0-2.200.600-2.200 1.700 0 2.500 4.550 1.100 4.550 3.600 0 1.100-1 1.700-2.350 1.700-1.200 0-2-.500-2.350-1.300M10.200 5.500v1.200M10.200 13.700v1.200' },
  thermostat: { d: 'M6.110 14.750A6.500 6.500 0 1 1 18.110 9.780M12.300 11.100l1.900-2.200', f: c(11.200, 12.300, 1.500) },
  skyscraper: { d: 'M9.500 11h1.500M13 11h1.500M9.500 14.500h1.500M13 14.500h1.500' },
  'photo-album': { d: 'M6 4v16M10 13.500l2-2.500 1.500 1.500 1-1 2 2' }, 'vending-machine': { d: 'M7 17.500h5M8.500 8v0M11.500 8v0M8.500 11v0M11.500 11v0' }, tractor: { s: undefined, o: 'M6.500 10V4H13l1.500 6.500h5a1.500 1.500 0 0 1 1.500 1.500v1.200M17.500 10.500V7' },
  store: { d: undefined }, cottage: { d: undefined }, hospital: { d: 'M12 7v5M9.500 9.500h5' }, 'id-badge': { f: c(9.800, 11.900, 1.600), d: 'M7 17.300a2.800 3 0 0 1 5.600 0' }, 'gift-card': { d: 'M2.500 11.500h19M8.500 5v14M8.500 11.500l-2.300 2.700M8.500 11.500l2.300 2.700' },
  certificate: { s: 'M6.500 17.400A2.900 2.900 0 1 1 10.700 17.400V21.500L8.600 20.200 6.500 21.500Z', f: c(8.600, 15.400, 1), d: 'M6.500 7.700h9' },
};
export const behind = (id: string, whole: Shape): Shape => {
  const q: Shape = LEAVE[id] ? { ...whole, [LEAVE[id]]: undefined } : ASIDE[id] ? { ...whole, ...ASIDE[id] } : whole, fit = FIT[id]; if (!fit) return q; const [k, left, top] = fit, l = [q.b, q.s, q.o, q.g].filter(Boolean).flatMap((d) => splitSubs(d!).map(bounds)), x = left - Math.min(...l.map((b) => b[0])) * k, y = top - Math.min(...l.map((b) => b[1])) * k;
  return { ...q, ...Object.fromEntries((['b', 's', 'd', 'o', 'f', 'g'] as const).filter((n) => q[n]).map((n) => [n, place(q[n]!, x, y, k)])) };
};
/** The authored drawing: a redrawn one where there is one, else the first drawing with its corrections. */
const own = new Map<string, Shape>();
const bare = (q: Shape): Drawing => { const { u, ho, hg, ...rest } = q; void u; void ho; void hg; return rest as Drawing; };
const drawing = (id: string): Drawing => REDRAW[id] ?? { ...bare(own.get(id)!), ...PATCH[id] };
const hands = (id: string, q: Shape): Shape => (CLOCKS.has(id) ? twoHands(q) : q), full = (id: string): Shape => hands(id, settled(drawing(id)));
/** The same drawing when a status takes its corner: what it shows moves aside. */
const hosts = new Map<string, Shape>();
const hosted = (id: string): Shape => { let q = hosts.get(id); if (!q) hosts.set(id, q = hands(id, settled(AWAY[id] ? { ...drawing(id), ...AWAY[id] } : bare(behind(id, drawing(id)))))); return q; };
/** A blank object ready to take a symbol, and where the symbol goes. */
export interface Frame { shape: Drawing; readonly drawn: Shape; /** How the grid moved and scaled the object. What sits in it goes along. */ by: [number, number, number]; at: [number, number, number]; free: boolean }
const blanks = new Map<string, Frame>();
export const frameOf = (fr: (typeof FRAMES)[number]): Frame => { let f = blanks.get(fr.id); if (!f) { const x = FRAME[fr.id], shape = swell(x?.shape ?? (fr.shape as Drawing)); let drawn: Shape | undefined; const by: Frame['by'] = [0, 0, 1]; blanks.set(fr.id, f = { shape, by, get drawn() { return (drawn ??= settled(shape, (...v) => { by.splice(0, 3, ...v); })); }, at: (x?.at ?? fr.at) as [number, number, number], free: !!(fr.free || x?.free) }); } return f; };
/** A symbol as it is drawn inside a frame: strokes, solid parts, and its size against the others. */
export const markOf = (id: string): { d?: string; f?: string; k: number; move: string } => { const m = marks.get(id)!, x = MARK[id], i = INNER[id]; return { d: x ? x.d : i ? undefined : m.d, f: x ? x.f : i ? i[1] : m.f, k: x?.k ?? 1, move: i ? i[0] : m.move }; };
const fits = new Map(SIZES.split('|').filter(Boolean).flatMap((l) => { const [frame, rest] = l.split(': '), w = rest.split(' '); return w.flatMap((x, i): [string, [number, number, number]][] => { if (i % 2) return []; const [k, a = 0, b = 0] = w[i + 1].split(',').map(Number); return [[`${frame}-${x}`, [k, a, b]]]; }); }));
const framed = (fr: (typeof FRAMES)[number], mark: string): Shape => {
  const F = frameOf(fr), m = markOf(mark), [x, y, most] = F.at, [k, dx, dy] = fits.get(`${fr.id}-${mark}`) ?? [Math.round((snug.get(`${fr.id}-${mark}`) ?? most * m.k) * 100) / 100, 0, 0], D = F.free ? 'o' : 'd', S = F.free ? 'g' : 'f', d = move(m.d, x + dx, y + dy, k), f = move(m.f, x + dx, y + dy, k), both = (a?: string, b?: string) => [a, b].filter(Boolean).join('') || undefined;
  if (F.free) return settled({ ...F.shape, [D]: both(F.shape[D], d), [S]: both(F.shape[S], f) });
  const q = F.drawn; return { ...q, [D]: both(q[D], move(round(d, .6), ...F.by)), [S]: both(q[S], move(round(f, .5), ...F.by)) };
};
/** An object behind a status. One made of strokes alone remembers all of them, so it keeps its weight. */
const standing = (h: Shape, key: string): Shape => { const q = statused(h, key); return h.o && !h.b && !h.s ? { ...q, all: h.o } : q; };
/** How a status moves when its object has moved. */
const answer = (key: string, move: string) => (key === 'lock' ? 'shackle:o' : aim(PLAY_MARK[key] ?? move, statusParts(key), 'o', 'g', 0, 0));
const said = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !/^(that|with|about|shows|made)$/.test(w));
const marks = new Map(MARKS.map((m) => [m.id, m]));
/** Symbols that need a little more room in a frame than the rest. */
export const snug = new Map(SNUG.split('|').filter(Boolean).flatMap((l) => { const [frame, rest] = l.split(': '), w = rest.split(' '); return w.flatMap((x, i): [string, number][] => (i % 2 ? [] : [[`${frame}-${x}`, +w[i + 1]]])); }));
function compose(out: Glyph[], byId: Map<string, Glyph>) {
  const add = (g: Glyph) => { if (byId.has(g.id)) return; byId.set(g.id, g); out.push(g); };
  for (const g of out) byId.set(g.id, g);
  const count = (d?: string) => (d ? splitSubs(d).length : 0);
  for (const fr of FRAMES) { const F = frameOf(fr), D = F.free ? 'o' : 'd', S = F.free ? 'g' : 'f', d0 = count(F.shape[D]), f0 = count(F.shape[S]), title0 = fr.name.toLowerCase().split(' '), kin = fr.category.toLowerCase().split(/[^a-z]+/).filter(Boolean), not = new Set((fr.not ?? '').split(' ')); for (const m of MARKS) {
    if (!fr.g.includes(m.g) || not.has(m.id) || CLASH.has(`${fr.id}-${m.id}`)) continue; const x = markOf(m.id), tags = [...new Set([...m.tags.split(' '), ...m.topic.toLowerCase().split(' ').filter((w) => w.length > 2), ...title0])];
    add(lazy({ id: `${fr.id}-${m.id}`, name: `${fr.name} ${title(m.id)}`, category: fr.category, tags, keywords: [...new Set([m.id, ...tags, ...m.place.toLowerCase().split(' '), ...kin, ...said(fr.say(m))])], description: `${fr.say(m)}.`, anim: aim(PLAY_MARK[m.id] ?? x.move, [count(x.d), count(x.f)], D, S, d0, f0), sound: m.sound, version: '3.0.0', kind: 'pair', frame: fr.id }, () => framed(fr, m.id)));
  } }
  for (const [kind, ids] of Object.entries(HOST_CLASS)) for (const id of ids.split(' ')) { const h = byId.get(id); if (!h) throw new Error(`Unknown host ${id}`); for (const key of (STATUS[kind] ?? '').split(' ').filter(Boolean)) {
    if (CLASH.has(`${id}-${key}`) || byId.has(`${id}-${key}`)) continue; const m = marks.get(key)!, tags = [...h.tags.slice(0, 3), ...m.tags.split(' ')];
    add(lazy({ id: `${id}-${key}`, name: `${h.name} ${title(key)}`, category: h.category, tags, keywords: [...new Set([...id.split('-'), key, ...tags, ...SAY[key].split(' ')])], description: `${h.name}: ${SAY[key]}.`, anim: `${h.anim}>${answer(key, m.move)}`, sound: h.sound, version: '3.0.0', base: id, kind: 'badge' }, () => standing(hosted(id), key)));
  } }
}
/** Pairs that would repeat a drawing the library already has. Found by the near-duplicate scan. */
const CLASH = new Set<string>([...TOO_CLOSE.split(' '), ...'coin-dollar money-bag-dollar banknote-dollar piggy-bank-dollar receipt-dollar invoice-dollar user-user lock-lock key-key heart-heart terminal-code window-code-code id-badge-user passport-user calendar-clock punch-clock-clock watch-clock postage-stamp-gear postage-stamp-up postage-stamp-down puzzle-gear flag-gear cookie-edit cookie-link cookie-up cookie-down globe-dollar bell-dollar monitor-sparkle square-sparkle seal-sparkle bottle-virus'.split(' ')]);

function build(): Glyph[] {
  const out: Glyph[] = [];
  const groups: Record<string, Authored[]> = { ...A, ...B, ...C };
  for (const [k, v] of [...Object.entries(D), ...Object.entries(E), ...Object.entries(F), ...Object.entries(G)]) groups[k] = [...(groups[k] ?? []), ...v];
  for (const [category, list] of Object.entries(groups))
    for (const [id, tagStr, shape, ownMove, ownSound] of list) {
      const [move, heard] = ASSIGN.get(id) ?? [ownMove, ownSound], sound = VOICE.get(id) ?? heard, anim = PLAY.get(id) ?? move; if (!anim || !sound) throw new Error(`${id} needs a motion and a sound`);
      const tags = tagStr.split(' '); own.set(id, shape);
      out.push(lazy({
        id, name: title(id), category, tags, keywords: [...new Set([...id.split('-'), ...tags, ...category.toLowerCase().split(/[^a-z]+/).filter(Boolean)])],
        description: `${title(id)} icon for ${category.toLowerCase()} interfaces. Works for ${tags.slice(0, 3).join(', ')}.`,
        anim, sound, version: VERSION, kind: 'glyph',
      }, () => full(id)));
    }
  const byId = new Map(out.map((g) => [g.id, g]));
  for (const [hostId, badges] of Object.entries(HOSTS)) {
    const h = byId.get(hostId);
    if (!h) throw new Error(`Unknown host ${hostId}`);
    for (const key of badges.split(' ')) {
      const b = BADGE[key];
      const id = `${hostId}-${key}`;
      if (byId.has(id)) continue;
      const tags = [...h.tags.slice(0, 3), ...b.tags.split(' ')];
      out.push(lazy({ id, name: `${h.name} ${title(key)}`, category: h.category, tags, keywords: [...new Set([...id.split('-'), ...tags])], description: `${h.name} icon ${b.verb}.`, anim: `${h.anim}>${answer(key, b.anim.split(':')[0])}`, sound: h.sound, version: '3.0.0', base: hostId, kind: 'badge' }, () => standing(hosted(hostId), key)));
    }
  }
  compose(out, byId);
  return out;
}
export const GLYPHS: Glyph[] = build();
export const GLYPH_MAP = new Map(GLYPHS.map((g) => [g.id, g]));
export const CATEGORIES = [...new Set(GLYPHS.map((g) => g.category))];
