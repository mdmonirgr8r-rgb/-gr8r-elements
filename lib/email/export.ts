import { readFile } from 'node:fs/promises';
import { join, normalize } from 'node:path';
import { zipSync, strToU8 } from 'fflate';
import { q } from '@/lib/server/db';
import { HttpError } from '@/lib/server/http';
import { needPro } from '@/lib/server/auth';
import { EMAIL_LIMITS, type Plan } from '@/lib/plans';
import { toFigma, toFramer, toTokens } from './handoff';
import { allBlocks } from './ops';
import { PRO_BLOCKS } from './presets';
import { renderEmail } from './render';
import { visible, type EmailDoc } from './schema';
import { DIALECTS, fillSamples, translate, type Platform } from './tags';
import { toText } from './text';
export const FORMATS = ['html', 'text', 'json', 'mjml', 'zip', 'figma', 'tokens', 'framer'] as const;
export type ExportFormat = (typeof FORMATS)[number];
export interface OutFile { name: string; type: string; data: string | Uint8Array; missing?: string[]; bytes: number }
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'email';
/** Plan checks for a document that is about to leave the app. */
export function allow(d: EmailDoc, plan: Plan, format?: ExportFormat) { d = visible(d);
  const l = EMAIL_LIMITS[plan]; if (format && !(l.formats as readonly string[]).includes(format)) throw needPro(`${format === 'zip' ? 'ZIP' : format === 'mjml' ? 'MJML' : format[0].toUpperCase() + format.slice(1)} export`);
  if (!l.advanced && allBlocks(d).some((b) => PRO_BLOCKS.includes(b.type))) throw needPro('An email with a Countdown or Custom HTML block');
}
export const compile = (d: EmailDoc, origin: string, platform: Platform = 'html') => { const w = DIALECTS[platform].when; return renderEmail(d, { origin, when: w ? (s, x) => w(s.when!.tag, s.when!.is, x) : undefined }); };
/** HTML for a platform: compiled, with merge tags and conditions in its own syntax. */
export async function htmlFor(d: EmailDoc, origin: string, platform: Platform) {
  const t = translate((await compile(d, origin, platform)).html, platform), gone = new Set(t.missing), mail = d.sender.replyTo || d.sender.email, bye = platform !== 'html' && gone.has('unsubscribe_url') && mail ? `mailto:${mail}?subject=Unsubscribe` : '';
  /* A link the platform cannot fill would reach readers as a dead tag. Unsubscribing falls back to an email to the sender, and the other links are left out. */
  const fix = (s: string) => (platform === 'html' ? s : (bye ? s.replaceAll('{{unsubscribe_url}}', bye) : s).replace(/<a\b[^>]*href="\{\{(?:preferences_url|view_url)\}\}"[^>]*>[\s\S]*?<\/a>/g, '')); if (bye) gone.delete('unsubscribe_url'); const html = fix(t.text);
  return { html, missing: [...gone], bytes: Buffer.byteLength(html), subject: translate(d.subject, platform).text, preheader: translate(d.preheader, platform).text, text: fix(translate(toText(d), platform).text) };
}
/** HTML with sample values, for previews and single test sends. */
export async function htmlSample(d: EmailDoc, origin: string, dark = false) { const r = await renderEmail(d, { origin, dark }); return { ...r, html: fillSamples(r.html), subject: fillSamples(d.subject) }; }
const PUB = join(process.cwd(), 'public');
export async function imageBytes(src: string): Promise<{ data: Uint8Array; ext: string } | null> {
  const a = /^\/api\/email\/assets\/([\w-]{36})/.exec(src); if (a) { const [r] = await q<{ bytes: Uint8Array; mime: string }>('select bytes, mime from email_assets where id = $1', [a[1]]); return r ? { data: new Uint8Array(r.bytes), ext: r.mime.split('/')[1].replace('jpeg', 'jpg') } : null; }
  if (!src.startsWith('/email/')) return null; const f = normalize(join(PUB, src.split('?')[0])); if (!f.startsWith(join(PUB, 'email'))) return null; try { return { data: new Uint8Array(await readFile(f)), ext: f.split('.').pop()! }; } catch { return null; }
}
export async function exportEmail(d: EmailDoc, o: { name: string; format: ExportFormat; platform?: Platform; origin: string; section?: string }): Promise<OutFile> { if (o.format !== 'json') d = visible(d);
  const n = slug(o.name), p = o.platform ?? 'html', file = (name: string, type: string, data: string | Uint8Array, missing?: string[]): OutFile => ({ name, type, data, missing, bytes: typeof data === 'string' ? Buffer.byteLength(data) : data.length });
  switch (o.format) {
    case 'html': { const r = await htmlFor(d, o.origin, p); return file(`${n}${p === 'html' ? '' : `-${p}`}.html`, 'text/html', r.html, r.missing); }
    case 'mjml': { const r = await compile(d, o.origin, p), t = translate(r.mjml, p); return file(`${n}.mjml`, 'text/plain', t.text, t.missing); }
    case 'text': { const t = translate(toText(d), p); return file(`${n}.txt`, 'text/plain', t.text, t.missing); }
    case 'json': return file(`${n}.email.json`, 'application/json', JSON.stringify({ format: 'gr8r-email/1', name: o.name, doc: d }, null, 1));
    case 'tokens': return file(`${n}.tokens.json`, 'application/json', JSON.stringify(toTokens(d), null, 2));
    case 'framer': { const s = d.sections.find((x) => x.id === o.section) ?? d.sections.find((x) => x.cols.some((c) => c.blocks.some((b) => b.type === 'heading'))) ?? d.sections[0]; if (!s) throw new HttpError(400, 'The email is empty.', 'invalid'); const r = toFramer(d, s, o.origin); return file(`${r.name}.tsx`, 'text/plain', r.code); }
    case 'figma': { const f = toFigma(d, o.name, ''), pics: Record<string, string> = {}; for (const b of allBlocks(d)) { const src = b.type === 'image' || b.type === 'logo' ? b.src : undefined; if (src && !pics[src]) { const i = await imageBytes(src); if (i) pics[src] = Buffer.from(i.data).toString('base64'); } } return file(`${n}.figma.json`, 'application/json', JSON.stringify({ ...f, images: pics })); }
    case 'zip': {
      const files: Record<string, Uint8Array> = {}, r = await htmlFor(d, '', p); let html = r.html, k = 0; const seen = new Set<string>();
      for (const m of html.matchAll(/(?:src|background|url\(['"]?)=?"?(\/(?:email|api\/email\/assets)\/[\w./-]+)/g)) { const src = m[1]; if (seen.has(src)) continue; seen.add(src); const i = await imageBytes(src); if (!i) continue; const f = `images/${src.startsWith('/email') ? src.split('/').pop() : `image-${++k}.${i.ext}`}`; files[f] = i.data; html = html.split(src).join(f); }
      html = html.replace(/(src=")\/api\//g, `$1${o.origin}/api/`); files['index.html'] = strToU8(html); files['email.txt'] = strToU8(r.text); files['email.mjml'] = strToU8((await compile(d, o.origin, p)).mjml); files['email.json'] = strToU8(JSON.stringify({ format: 'gr8r-email/1', name: o.name, doc: d }, null, 1));
      files['README.txt'] = strToU8(`${o.name}\n\nSubject: ${d.subject}\nPreheader: ${d.preheader}\n\nindex.html   The email. Images point to the images folder.\nemail.txt    Plain text part.\nemail.mjml   MJML source.\nemail.json   Opens again in Gr8r Elements, Email Studio.\n\nMost platforms accept this ZIP as an upload. If yours does not, upload the images first and replace their addresses.\n`); return file(`${n}.zip`, 'application/zip', zipSync(files, { level: 6 }), r.missing);
    }
  }
}
