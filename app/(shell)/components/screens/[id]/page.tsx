import { CompositionPage, compositionMeta } from '@/components/gallery/composition-page';
import { SCREENS } from '@/lib/content/agentic';
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => SCREENS.map((c) => ({ id: c.id }));
export async function generateMetadata({ params }: P) { return compositionMeta('screen', (await params).id); }
export default async function Page({ params }: P) { return <CompositionPage kind="screen" id={(await params).id} />; }
