import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CodeBlock } from '@/components/gr8r/code-block';
import { I, PageHead } from '@/components/ui';
import { examples } from '@/examples/list';
import { byId } from '@/lib/site/registry';
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => examples.map((e) => ({ id: e.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const { id } = await params; return { title: examples.find((e) => e.id === id)?.name }; }
export default async function Page({ params }: P) {
  const { id } = await params, e = examples.find((x) => x.id === id); if (!e) notFound();
  return <><Link href="/components" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><I n="arrow-left" size={14} />Components</Link><PageHead title={e.name} note={e.description} />
    <div className={e.phone ? 'mx-auto max-w-[390px]' : ''}><iframe src={`/preview/screen/${id}`} title={`${e.name}, running`} className={`w-full rounded-lg border border-line bg-white ${e.phone ? 'h-[760px]' : 'h-[820px]'}`} /></div>
    <p className="hint mt-3">Sample data, no AI and no network. <a href={`/preview/screen/${id}`} target="_blank" className="font-medium text-accent-deep hover:underline">Open it alone</a></p>
    <h2 className="mt-10 mb-3 text-base font-semibold">Made of</h2><ul className="flex flex-wrap gap-2">{e.components.map((c) => <li key={c}><Link href={`/components/${c}`} className="btn btn-line btn-sm">{byId.get(c)?.name}</Link></li>)}</ul>
    <h2 className="mt-10 mb-3 text-base font-semibold">Source</h2><CodeBlock lang="tsx" title={`${id}.tsx`} code={readFileSync(join(process.cwd(), 'packages/agentic/examples', `${id}.tsx`), 'utf8')} maxHeight={640} /></>;
}
