import { Assets3D } from '@/components/pages/assets-3d';
import { GLASS_MAP } from '@/lib/content/glass-icons';
import { MODEL_MAP } from '@/lib/content/models';
export const metadata = { title: '3D Assets' };
export default async function Page({ searchParams }: { searchParams: Promise<{ open?: string; set?: string }> }) { const { open = '', set } = await searchParams; return <Assets3D key={`${set}${open}`} start={set === 'models' || MODEL_MAP.has(open) ? 'models' : set === 'glass' || GLASS_MAP.has(open) ? 'icons' : 'pack'} open={open} />; }
