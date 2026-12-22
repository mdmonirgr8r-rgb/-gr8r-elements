import { contrast, darkOf, luma, paint, safeUrl, type EmailDoc } from './schema';
import { colWidth, secBg, typeOf } from './look';
import { words } from './sanitize';
import { KNOWN_TAGS, PLATFORM_NAMES, TAG, translate, type Platform } from './tags';
export interface Issue { level: 'error' | 'warn' | 'tip'; text: string; fix?: string; id?: string }
const known = new Set<string>(KNOWN_TAGS.map((t) => t.id)), blank = (u: string) => !u || u === '#' || /^https?:\/\/$/.test(u), sample = (u: string) => /^https?:\/\/(www\.)?example\.(com|org)/i.test(u);
/** Checks that can be made without sending anything. Errors block a campaign, warnings do not. */
export function validate(d: EmailDoc, o: { bytes?: number; platform?: Platform; origin?: string } = {}): Issue[] {
  const out: Issue[] = [], add = (level: Issue['level'], text: string, fix?: string, id?: string) => out.push({ level, text, fix, id }), marketing = d.kind === 'marketing'; let unsub = false, cta = 0, samples = 0; const tags = new Set<string>(); let photos = 0, chars = 0, h1 = 0;
  if (!d.sections.length) add('error', 'The email is empty.', 'Add a section or start from a template.');
  if (!d.subject.trim()) add('error', 'The subject line is empty.', 'Write it under Email, Inbox.'); else if (d.subject.length > 70) add('tip', `The subject is ${d.subject.length} characters. Phones cut it off near 40.`);
  if (!d.preheader.trim()) add('warn', 'There is no preheader.', 'Without one, inboxes show the first words of the email.');
  if (!d.sender.name.trim() || !d.sender.email.trim()) add('warn', 'Sender name or address is missing.', 'Add both under Email, Inbox. A campaign cannot go out without them.');
  const href = (u: string | undefined, what: string, id: string) => { if (u === undefined) return; if (/\{\{\s*unsubscribe_url/.test(u)) unsub = true; if (blank(u)) add('warn', `${what} has no link.`, 'Add an address in the panel on the right.', id); else if (!safeUrl(u)) add('error', `${what} has a link that is not allowed.`, 'Use https, mailto or a merge tag.', id); else if (sample(u)) samples++; else if (/^http:\/\//i.test(u)) add('tip', `${what} links to an address without https.`, undefined, id); };
  const scan = (s: string, id: string) => { for (const m of s.matchAll(TAG)) tags.add(m[1]); if (/\{\{(?![^{}]*\}\})/.test(s) || /(^|[^}])\}\}(?!\})/.test(s.replace(TAG, ''))) add('error', 'A merge tag is not closed.', 'Write tags like {{first_name|there}}.', id); for (const m of s.matchAll(/\{\{([^{}]*)\}\}/g)) if (!m[0].match(TAG)) add('error', `"${m[0]}" is not a valid merge tag.`, 'Use lower case letters and underscores, for example {{order_number}}.', id); for (const m of s.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)) href(m[1].replace(/&amp;/g, '&'), `"${words(m[2]).slice(0, 40) || 'A text link'}"`, id); };
  scan(d.subject, ''); scan(d.preheader, '');
  for (const s of d.sections) {
    if (s.when && !known.has(s.when.tag)) tags.add(s.when.tag); if (s.stack === 'keep' && s.cols.length > 2 && s.cols.some((c, i) => colWidth({ ...d.theme, width: 375 }, s, i) < 80 && c.blocks.some((b) => b.type === 'text' && words(b.html).length > 60))) add('warn', `"${s.name || 'A section'}" keeps ${s.cols.length} columns on phones and the text gets very narrow.`, 'Set On phones to Stack.', s.id);
    s.cols.forEach((c, ci) => { const under = c.bg || secBg(s) || 'canvas'; for (const b of c.blocks) {
      if ('html' in b) { scan(b.html, b.id); chars += words(b.html).length; if (!words(b.html) && b.type !== 'html') add('tip', `A ${b.type === 'heading' ? 'heading' : 'paragraph'} is empty.`, 'Write something or delete it.', b.id); }
      if (b.type === 'table') b.rows.flat().forEach((x) => { scan(x, b.id); chars += x.length; });
      if (b.type === 'heading' && (b.level ?? 1) === 1) h1++;
      if (b.type === 'image') { photos++; if (!b.src) add('error', 'An image has no picture.', 'Choose one or delete the block.', b.id); if (!b.alt.trim() && !b.decorative) add('warn', 'An image has no alt text.', 'Describe it, or mark it as decorative. Many inboxes hide images at first.', b.id); if (b.href !== undefined) href(b.href, 'An image', b.id); if (/\.(webp|avif|svg)(\?|$)/i.test(b.src)) add('warn', 'An image uses a format that Outlook does not show.', 'Use JPG, PNG or GIF.', b.id); if (/\.gif(\?|$)/i.test(b.src) && !b.still) add('tip', 'A GIF has no still image.', 'Outlook on Windows shows its first frame.', b.id); }
      if (b.type === 'button') { cta++; href(b.href, `The button "${b.label}"`, b.id); if (!b.label.trim()) add('error', 'A button has no label.', undefined, b.id); }
      if (b.type === 'menu') b.items.forEach((i) => href(i.href, `The menu item "${i.label}"`, b.id)); if (b.type === 'social') b.items.forEach((i) => href(i.href, 'A social link', b.id)); if (b.type === 'logo' && b.href !== undefined) href(b.href, 'The logo', b.id);
      if (b.type === 'countdown' && Date.parse(b.to) < Date.now()) add('warn', 'The countdown has already ended.', 'Pick a later time.', b.id);
      if (['heading', 'text', 'logo', 'menu'].includes(b.type)) { const y = typeOf(d.theme, b), fg = paint(d.theme, y.color), bg = paint(d.theme, b.bg || under); if (!s.img && fg && bg) { const r = contrast(fg, bg), need = y.size >= 24 || (y.size >= 18.5 && y.weight >= 700) ? 3 : 4.5; if (r < need) add('warn', `Text contrast is ${r.toFixed(1)} to 1, below ${need}.`, 'Use a darker or lighter color.', b.id); } if (y.size < 12) add('tip', `Text at ${y.size} px is hard to read on a phone.`, undefined, b.id); }
    } if (s.cols.length > 1 && colWidth(d.theme, s, ci) < 60) add('warn', `Column ${ci + 1} in "${s.name || 'a section'}" is under 60 px wide.`, undefined, s.id); });
  }
  if (marketing && d.sections.length && !unsub) add('error', 'There is no unsubscribe link.', 'Add the Unsubscribe or Footer block. Marketing email needs one by law in most countries.');
  if (samples) add('warn', `${samples} ${samples === 1 ? 'link still points' : 'links still point'} to example.com.`, 'Replace them before you send.');
  const odd = [...tags].filter((t) => !known.has(t)); if (odd.length) add('tip', `Custom merge tags: ${odd.join(', ')}.`, 'Make sure your sending platform has fields with these names.');
  if (o.platform && o.platform !== 'html') { const miss = translate([...tags].map((t) => `{{${t}}}`).join(' ') + (unsub ? '{{unsubscribe_url}}' : ''), o.platform).missing; if (miss.length) add(miss.includes('unsubscribe_url') ? 'warn' : 'tip', `${PLATFORM_NAMES[o.platform]} has no tag for ${miss.map((m) => m.replace(/_/g, ' ')).join(', ')}.`, 'Replace it with your own link.'); }
  if (photos && chars < 120) add('tip', 'Almost everything is in images.', 'Add some text, so the email makes sense when images are blocked.'); if (cta > 3) add('tip', `There are ${cta} buttons.`, 'One clear action usually works better.'); if (h1 > 1) add('tip', `There are ${h1} first level headings.`, 'Keep one, and use H2 for the rest.');
  const dk = darkOf(d.theme); if (luma(d.theme.colors.paper) > .25 && contrast(dk.ink, dk.paper) < 4.5) add('warn', 'Text contrast is low in dark mode.');
  if (o.bytes) { const kb = Math.round(o.bytes / 1024); if (o.bytes > 102 * 1024) add('error', `The HTML is ${kb} KB. Gmail cuts emails off at about 102 KB.`, 'Remove sections or shorten the text.'); else if (o.bytes > 85 * 1024) add('warn', `The HTML is ${kb} KB, close to the 102 KB where Gmail cuts emails off.`); }
  if (o.origin && /localhost|127\.0\.0\.1/.test(o.origin) && photos) add('warn', 'Images are on this computer, so nobody else can see them.', 'Set APP_URL to your public address before you export or send.');
  const rank = { error: 0, warn: 1, tip: 2 }; return out.sort((a, b) => rank[a.level] - rank[b.level]);
}
