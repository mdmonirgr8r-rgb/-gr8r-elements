import type { AnimationId, Authored, Glyph, Shape } from '../types';
import { c } from '../geom';
import { A } from './a';
import { B } from './b';
import { C } from './c';

const VERSION = '1.0.0';
/** Badges sit in a 6-unit box centred on 18,18. Hosts are cut back so the badge keeps clear space. */
const BADGE: Record<string, { o?: string; g?: string; tags: string; verb: string; anim: AnimationId }> = {
  plus: { o: 'M18 14.700v6.600M14.700 18h6.600', tags: 'add new create', verb: 'with an add badge', anim: 'pop' },
  minus: { o: 'M14.700 18h6.600', tags: 'remove subtract', verb: 'with a remove badge', anim: 'wiggle' },
  check: { o: 'M14.500 18.200l2.500 2.500 4.500-5', tags: 'done verified approved success', verb: 'with a confirmed badge', anim: 'pop' },
  x: { o: 'M15.500 15.500l5 5M20.500 15.500l-5 5', tags: 'cancel delete error failed', verb: 'with a failed badge', anim: 'wiggle' },
  alert: { o: 'M18 14.200v3.800', g: c(18, 20.700, 1), tags: 'warning attention important', verb: 'with a warning badge', anim: 'wiggle' },
  up: { o: 'M18 21.500V14.700M15 17.500l3-3 3 3', tags: 'upload send increase', verb: 'with an upload badge', anim: 'nudge-up' },
  down: { o: 'M18 14.500v6.800M15 18.500l3 3 3-3', tags: 'download receive save', verb: 'with a download badge', anim: 'nudge-down' },
  lock: { o: 'M16.300 17.500v-1.300a1.700 1.700 0 0 1 3.400 0v1.300', g: 'M15.500 17.300h5a.8.8 0 0 1 .8.8v2.600a.8.800 0 0 1-.8.800h-5a.8.8 0 0 1-.8-.800v-2.600a.8.8 0 0 1 .8-.8Z', tags: 'secure private protected', verb: 'with a lock badge', anim: 'wiggle' },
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
const title = (id: string) => id.split('-').map((w) => (/^(ai|qr|vr|id|tv|usb|nfc|dna|cpu|ufo|api|rss|cctv)$/.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))).join(' ');
/** Icons whose hover sound describes the object instead of the style family. */
const CONTEXT: Record<string, string> = { bell: 'bell-ring', alarm: 'bell-ring', heart: 'heart-beat', 'heart-pulse': 'heart-beat', camera: 'camera-shutter', lock: 'lock-click', unlock: 'lock-click', key: 'lock-click', mail: 'paper-slide', file: 'paper-slide', receipt: 'paper-slide', droplet: 'water-drop', 'cloud-rain': 'water-drop' };

function build(): Glyph[] {
  const out: Glyph[] = [];
  const groups: Record<string, Authored[]> = { ...A, ...B, ...C };
  for (const [category, list] of Object.entries(groups))
    for (const [id, tagStr, shape, anim] of list) {
      const tags = tagStr.split(' ');
      out.push({
        id, name: title(id), category, tags, keywords: [...new Set([...id.split('-'), ...tags, ...category.toLowerCase().split(/[^a-z]+/).filter(Boolean)])],
        description: `${title(id)} icon for ${category.toLowerCase()} interfaces. Works for ${tags.slice(0, 3).join(', ')}.`,
        shape, anim: anim ?? 'pop', sound: CONTEXT[id] ?? 'style', version: VERSION, kind: 'glyph',
      });
    }
  const byId = new Map(out.map((g) => [g.id, g]));
  for (const [hostId, badges] of Object.entries(HOSTS)) {
    const h = byId.get(hostId);
    if (!h) throw new Error(`Unknown host ${hostId}`);
    for (const key of badges.split(' ')) {
      const b = BADGE[key];
      const id = `${hostId}-${key}`;
      if (byId.has(id)) continue;
      const shape: Shape = { ...h.shape, k: c(18, 18, 5.300) };
      // Free-standing host strokes in the badge zone would escape the cut, so they join the masked detail layer.
      shape.d = [h.shape.d, h.shape.o].filter(Boolean).join('') || undefined;
      shape.o = b.o;
      shape.f = [h.shape.f, h.shape.g].filter(Boolean).join('') || undefined;
      shape.g = b.g;
      const tags = [...h.tags.slice(0, 3), ...b.tags.split(' ')];
      out.push({ id, name: `${h.name} ${title(key)}`, category: h.category, tags, keywords: [...new Set([...id.split('-'), ...tags])], description: `${h.name} icon ${b.verb}.`, shape, anim: b.anim, sound: h.sound, version: '1.1.0', base: hostId, kind: 'badge' });
    }
  }
  return out;
}
export const GLYPHS: Glyph[] = build();
export const GLYPH_MAP = new Map(GLYPHS.map((g) => [g.id, g]));
export const CATEGORIES = [...new Set(GLYPHS.map((g) => g.category))];
