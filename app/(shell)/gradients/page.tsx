import { Gradients } from '@/components/pages/gradients';
import { GRADIENT_MAP, GRADIENTS, SETS } from '@/lib/gradients';
type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (typeof v === 'string' ? v : '');
export async function generateMetadata({ searchParams }: { searchParams: Search }) { const g = GRADIENT_MAP.get(one((await searchParams).open)); return g ? { title: `${g.name}, animated gradient`, description: SETS[g.set].note } : { title: 'Animated gradients', description: `${GRADIENTS.length} live backgrounds to recolor and take along as picture, film or code.` }; }
export default async function Page({ searchParams }: { searchParams: Search }) { const p = await searchParams; return <Gradients params={Object.fromEntries(Object.entries(p).map(([k, v]) => [k, one(v)]))} />; }
