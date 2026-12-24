import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { entries } from '@/catalog';
import { compositions } from '@/catalog/compositions';
import type { AnyValues } from '@/demos/kit';
import { Stage } from '@/site/stage';

export const metadata: Metadata = { title: 'Preview', robots: { index: false } };
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params, q = await searchParams, e = entries.find((x) => x.id === id) ?? compositions.find((x) => x.id === id);
  if (!e) notFound();
  let v: AnyValues = {};
  try { const j: unknown = JSON.parse(String(q.v ?? '{}')); if (j && typeof j === 'object') v = Object.fromEntries(Object.entries(j).filter(([, x]) => ['string', 'number', 'boolean'].includes(typeof x))) as AnyValues; } catch { /* the usual settings */ }
  /* A screen brings its own main landmark. */
  const Box = id === 'app-shell' || ('kind' in e && e.kind === 'screen' && e.module !== 'screens-showcase') ? 'div' : 'main';
  return <Box id="preview"><h1 className="sr-only">{e.name}</h1><Stage id={id} module={e.module} start={v} theme={typeof q.theme === 'string' ? q.theme : undefined} look={q.style === 'classic' ? 'classic' : 'clean'} still={q.still === '1'} open={q.open === '1'} backdrop={q.ground === 'gradient' ? 'gradient' : 'solid'} glow={q.glow === '1'} /></Box>;
}
