import Link from 'next/link';
import { notFound } from 'next/navigation';
import { compositions } from '@/catalog/compositions';
import { byId, registry, withPictures } from '@/lib/site/registry';
import { siteUrl } from '@/lib/server/site-url';
import { I, PageHead } from '../ui';
import { CompositionDetail } from './compositions';
const get = (kind: string, id: string) => compositions.find((c) => c.kind === kind && c.id === id);
export const compositionMeta = (kind: string, id: string) => { const c = get(kind, id); return c ? { title: c.name, description: c.description } : {}; };
export async function CompositionPage({ kind, id }: { kind: 'block' | 'screen'; id: string }) {
  const c = get(kind, id), d = registry.compositions[id]; if (!c || !d) notFound();
  const list = compositions.filter((x) => x.kind === kind && x.group === c.group), at = list.findIndex((x) => x.id === id), near = [...list.slice(at + 1), ...list.slice(0, at)].slice(0, 6);
  return <><nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1.5 text-sm text-muted"><Link href="/components" className="hover:text-ink">Components</Link><I n="chevron-right" size={12} /><Link href={`/components/${kind}s`} className="hover:text-ink">{kind === 'block' ? 'Blocks' : 'Screens'}</Link></nav><PageHead title={c.name} note={c.description} /><CompositionDetail near={near} c={c} source={withPictures(d.source, await siteUrl())} parts={d.parts.flatMap((p) => { const i = byId.get(p); return i ? [{ id: i.id, name: i.name }] : []; })} /></>;
}
