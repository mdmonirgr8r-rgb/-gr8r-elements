'use client';
import Link from 'next/link';
import { GLYPH_MAP, MOTION_MAP, renderIcon, type RenderOptions } from '@gr8rstudio/core';
import { avatarSvg, parseAvatar, AVATAR_STYLES } from '@/lib/content/avatars';
import { AVATAR_MAP } from '@/lib/avatars/meta';
import { GRADIENT_MAP, SETS } from '@/lib/gradients';
import { ILLUSTRATION_MAP, illustrationSvg } from '@/lib/content/illustrations';
import { GLASS_MAP } from '@/lib/content/glass-icons';
import { PACK_MAP } from '@/lib/content/pack-icons';
import { MODEL_MAP } from '@/lib/content/models';
import { PALETTES } from '@/lib/content/palettes';
import { AGENTIC } from '@/lib/content/agentic';
import { SNIPPETS } from '@/lib/content/components';
import { TEMPLATES } from '@/lib/content/templates';
import type { Ref } from '@/lib/client/app';
import { I, Svg } from '../ui';
export const svgUri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
export interface Resolved { name: string; type: string; href: string; art: React.ReactNode }
/** One place that knows how every kind of saved item looks and where it lives. */
export function resolve({ kind, id }: Ref, o: RenderOptions = {}): Resolved | null {
  const img = (src: string, cover = false) => <img src={src} alt="" loading="lazy" className={cover ? 'h-full w-full object-cover' : 'max-h-[84%] max-w-[84%]'} />; // eslint-disable-line
  switch (kind) {
    case 'icon': { const g = GLYPH_MAP.get(id); return g ? { name: g.name, type: 'Icon', href: `/icons?icon=${id}`, art: <Svg aria-hidden html={renderIcon(g, { ...o, size: 40, uid: `t-${id}`, xmlns: false })} /> } : null; }
    case 'illustration': { const i = ILLUSTRATION_MAP.get(id); return i ? { name: i.name, type: 'Illustration, no longer in the library', href: '/gradients', art: img(svgUri(illustrationSvg(i, i.tones, 't-', 480)), true) } : null; }
    case 'avatar': { const v = AVATAR_MAP.get(id); if (v) return { name: v.name, type: 'Avatar', href: `/avatars?open=${id}`, art: img(`/avatars/still/${id}.webp`) }; const a = parseAvatar(id); return a ? { name: `${AVATAR_STYLES[a.style]} avatar`, type: 'Avatar', href: `/avatars?open=${id}`, art: img(svgUri(avatarSvg(a, 240)), true) } : null; }
    case 'gradient': { const g = GRADIENT_MAP.get(id); return g ? { name: g.name, type: `${SETS[g.set].name} gradient`, href: `/gradients?open=${id}`, art: img(`/gradients/${id}.webp`, true) } : null; }
    case '3d': { const m = MODEL_MAP.get(id) ?? GLASS_MAP.get(id) ?? PACK_MAP.get(id); return m ? { name: m.name, type: GLASS_MAP.has(id) ? '3D glass icon' : PACK_MAP.has(id) ? '3D icon' : '3D asset', href: `/3d?open=${id}`, art: img(`/3d/${id}.webp`) } : null; }
    case 'motion': { const m = MOTION_MAP.get(id as never); return m ? { name: m.name, type: 'Motion', href: `/motion?preset=${id}`, art: <I n="planet" size={36} style="duotone" color="#F2553D" /> } : null; }
    case 'palette': { const p = PALETTES.find((x) => x.id === id); return p ? { name: p.name, type: 'Palette', href: `/design#${id}`, art: <span className="flex h-full w-full">{p.colors.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}</span> } : null; }
    case 'component': { const a = AGENTIC.find((x) => x.id === id); if (a) return { name: a.name, type: 'Agentic component', href: `/components/${a.slug}`, art: <I n="component" size={36} style="duotone" color="#8C5BEE" /> }; const c = SNIPPETS.find((x) => x.id === id); return c ? { name: c.name, type: 'HTML piece, no longer in the library', href: '/components', art: <I n="component" size={36} style="duotone" color="#8C5BEE" /> } : null; }
    case 'template': { const t = TEMPLATES.find((x) => x.id === id); return t ? { name: t.name, type: 'Template', href: `/graphics?open=${id}`, art: <I n="template" size={36} style="duotone" color="#F2553D" /> } : null; }
  }
}
export function ItemCard({ item, actions, o }: { item: Ref; actions?: React.ReactNode; o?: RenderOptions }) { const r = resolve(item, o); if (!r) return null; return <div className="group relative min-w-0"><Link href={r.href} className="block rounded-lg"><span className="grid aspect-[4/3] place-items-center overflow-hidden rounded-lg border border-line bg-raised transition-colors group-hover:border-line-strong">{r.art}</span><span className="mt-2 flex items-baseline justify-between gap-2"><span className="truncate text-sm font-medium">{r.name}</span><span className="shrink-0 text-xs text-muted">{r.type}</span></span></Link>{actions && <div className="absolute top-2 right-2 flex gap-0.5">{actions}</div>}</div>; }
