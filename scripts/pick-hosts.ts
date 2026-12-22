/** Measures which drawings stay recognizable with a badge cut out of the lower right, and writes glyphs/hosts.ts. Run: npm run hosts */
import { writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { GLYPHS, renderIcon } from '../packages/core/src/index';
/** Things people add, lock, schedule, track or search for in real products. Everything else keeps its plain drawing only. */
const WANT: Record<string, string> = {
  data: 'folder file file-text file-image file-chart files clipboard archive note image mail message calendar book notebook database server server-rack cloud storage-bucket dataset receipt invoice presentation memory-card photo-album film video music camera terminal window-code package template table kanban blueprint model-cube microphone component',
  item: 'book-stack credit-card gift-card loyalty-card wallet user bell bookmark tag key map newspaper briefcase id-badge certificate passport file-cabinet binder mailbox exam-paper agenda consent-form sim-card polaroid coupon plane-ticket piggy-bank safe coin money-bag scroll palette film-roll postage-stamp punch-clock schema replication data-pipeline cookie banknote atm chatbot lightbulb rubber-stamp puzzle target flag globe',
  device: 'smartphone laptop tablet monitor keyboard mouse headphones watch printer tv speaker router vr-headset webcam cctv battery power-bank cpu hard-drive usb projector radio e-reader robot robot-arm robot-vacuum smart-bulb smart-lock thermostat smart-speaker video-doorbell smart-plug air-purifier home-hub smoke-detector ev-charger washing-machine fridge microwave oven fan lamp modem network-switch studio-mic turntable amplifier boombox gamepad console joystick arcade-machine calculator card-reader vending-machine printer-3d fax-machine lock camera-lens walkie-talkie ram ai-chip circuit-board battery-pack security-token barcode-scanner',
  place: 'home building store bank hospital school hotel factory warehouse garage map-pin landmark castle tent barn cottage skyscraper parking bridge greenhouse dome pagoda silo door',
  vehicle: 'car taxi bus train tram truck plane ship bicycle scooter sailboat submarine tractor camper-van ambulance excavator bulldozer cargo-ship rocket hot-air-balloon shipping-container',
  product: 'cart bag basket gift coffee pizza burger cake wine beer apple bread ice-cream donut egg tshirt sneaker dress jacket cap handbag ring sofa bed desk-lamp plant-pot umbrella suitcase backpack pill medicine-bottle syringe trophy medal dice soccer-ball basketball guitar wrench hammer toolbox paint-bucket candle frying-pan cooking-pot',
  living: 'paw cat fish tree leaf flower sprout bird cow pig heart',
};
const N = 48, out: Record<string, string[]> = {}, skipped: string[] = [];
const want = new Map(Object.entries(WANT).flatMap(([k, l]) => l.split(' ').map((id) => [id, k])));
for (const g of GLYPHS) { const kind = want.get(g.id); if (g.kind !== 'glyph' || !g.shape.b || !kind) continue;
  const p = new Resvg(renderIcon(g, { style: 'fill', size: N, color: '#000000' }), { font: { loadSystemFonts: false } }).render().pixels, l = new Resvg(renderIcon(g, { style: 'line', size: N, color: '#000000' }), { font: { loadSystemFonts: false } }).render().pixels, cut = (d: Uint8Array | Buffer) => { let all = 0, lost = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 100) { all++; if (Math.hypot(x / 2 - 18, y / 2 - 18) < 5.3) lost++; } return [lost / all, all]; };
  const [a] = cut(p), [b, ink] = cut(l); if (a > .25 || b > .27 || ink < 260) { skipped.push(g.id); continue; } (out[kind] ??= []).push(g.id); }
writeFileSync('packages/core/src/glyphs/hosts.ts', `/** Written by \`npm run hosts\`. Drawings that keep their shape when a status badge is cut into them. */\nexport const HOST_CLASS: Record<string, string> = {\n${Object.entries(out).map(([k, v]) => `  ${k}: '${v.join(' ')}',`).join('\n')}\n};\n`);
console.log(Object.entries(out).map(([k, v]) => `${k} ${v.length}`).join(', '), 'left out for shape:', skipped.join(' '));
