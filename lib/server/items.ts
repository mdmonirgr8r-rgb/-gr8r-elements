import { z } from 'zod';
import { GLYPH_MAP, MOTION_MAP } from '@gr8rstudio/core';
import { ILLUSTRATION_MAP } from '@/lib/content/illustrations';
import { GLASS_MAP } from '@/lib/content/glass-icons';
import { PACK_MAP } from '@/lib/content/pack-icons';
import { MODEL_MAP } from '@/lib/content/models';
import { AGENTIC } from '@/lib/content/agentic';
import { SNIPPETS } from '@/lib/content/components';
import { PALETTES } from '@/lib/content/palettes';
import { AVATAR_MAP } from '@/lib/avatars/meta';
import { GRADIENT_MAP } from '@/lib/gradients';
import { TEMPLATES } from '@/lib/content/templates';
export const KINDS = ['icon', 'illustration', 'motion', '3d', 'avatar', 'gradient', 'component', 'palette', 'template'] as const;
const has = (l: readonly { id: string }[]) => { const s = new Set(l.map((x) => x.id)); return (id: string) => s.has(id); };
/** 3D extrusions of an icon are stored as "icon:<id>". The avatars of the first library encoded their parts as numbers, and are still valid. */
const EXISTS: Record<(typeof KINDS)[number], (id: string) => boolean> = {
  icon: (id) => GLYPH_MAP.has(id), motion: (id) => (MOTION_MAP as Map<string, unknown>).has(id), illustration: (id) => ILLUSTRATION_MAP.has(id), '3d': (id) => MODEL_MAP.has(id) || GLASS_MAP.has(id) || PACK_MAP.has(id) || (id.startsWith('icon:') && GLYPH_MAP.has(id.slice(5))),
  avatar: (id) => AVATAR_MAP.has(id) || /^\d+(-\d+)+$/.test(id), gradient: (id) => GRADIENT_MAP.has(id), component: has([...SNIPPETS, ...AGENTIC]), palette: has(PALETTES), template: has(TEMPLATES),
};
export const item = z.object({ kind: z.enum(KINDS), id: z.string().max(120) }).refine((i) => EXISTS[i.kind](i.id), { error: 'That asset is not in the library' });
/** Each asset once, at its first place. */
export const unique = <T extends { kind: string; id: string }>(l: T[]) => [...new Map(l.map((i) => [`${i.kind}:${i.id}`, { kind: i.kind, id: i.id }])).values()];
