import { CompositionPage, compositionMeta } from '@/components/gallery/composition-page';
import { BLOCKS } from '@/lib/content/agentic';
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => BLOCKS.map((c) => ({ id: c.id }));
export async function generateMetadata({ params }: P) { return compositionMeta('block', (await params).id); }
export default async function Page({ params }: P) { return <CompositionPage kind="block" id={(await params).id} />; }
