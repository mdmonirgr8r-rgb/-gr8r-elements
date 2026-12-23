import { words } from './sanitize';
import type { Block, Column, Section } from './schema';
export const TYPE_NAMES: Record<Block['type'], string> = { heading: 'Heading', text: 'Text', image: 'Image', button: 'Button', divider: 'Divider', spacer: 'Spacer', logo: 'Logo', menu: 'Navigation', social: 'Social links', table: 'Table', progress: 'Progress bar', countdown: 'Countdown', html: 'Custom HTML', mjml: 'Custom MJML' };
/** What a layer is for, read from what it holds and where it stands. A name given by the person always wins. */
export function blockName(b: Block, c?: Column): string {
  if (b.name) return b.name; const i = c?.blocks.findIndex((x) => x.id === b.id) ?? -1, next = c?.blocks[i + 1], prev = c?.blocks[i - 1];
  if (b.type === 'text') { if (/\{\{\s*unsubscribe_url/.test(b.html)) return 'Unsubscribe'; if (/\{\{\s*preferences_url/.test(b.html)) return 'Email preferences'; const n = words(b.html).length; if (next?.type === 'heading' && n < 60) return 'Eyebrow'; if (/<(ul|ol)>/.test(b.html)) return 'List'; if (prev?.type === 'heading') return 'Description'; return 'Text'; }
  if (b.type === 'heading') return (b.level ?? 1) === 1 ? 'Headline' : (b.level ?? 1) === 2 ? 'Heading' : 'Title'; if (b.type === 'button') return b.kind === 'link' ? 'Link' : 'Button'; if (b.type === 'image') return b.w && b.w <= 64 ? 'Icon' : b.src.endsWith('.gif') || b.still ? 'GIF' : 'Image';
  if (b.type === 'table') return b.foot ? 'Totals table' : 'Table'; return TYPE_NAMES[b.type];
}
export const blockLabel = (b: Block): string => ('html' in b ? words(b.html) : b.type === 'button' ? b.label : b.type === 'image' ? b.alt : b.type === 'logo' ? b.text : b.type === 'menu' ? b.items.map((i) => i.label).join(', ') : b.type === 'table' ? words(b.rows[0].join(' ')) : '').slice(0, 60);
export const columnName = (s: Section, i: number) => s.cols[i].name ?? (s.cols.length === 1 ? 'Column' : s.cols.length === 2 ? ['Left column', 'Right column'][i] : `Column ${i + 1}`);
