import { Avatars } from '@/components/pages/avatars';
import { AVATAR_MAP, AVATARS } from '@/lib/avatars/meta';
type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (typeof v === 'string' ? v : '');
export async function generateMetadata({ searchParams }: { searchParams: Search }) { const a = AVATAR_MAP.get(one((await searchParams).open)); return a ? { title: `${a.name}, avatar`, description: a.note } : { title: 'Avatars', description: `${AVATARS.length} original animated avatars and AI characters.` }; }
export default async function Page({ searchParams }: { searchParams: Search }) { const p = await searchParams; return <Avatars open={one(p.open)} params={Object.fromEntries(Object.entries(p).map(([k, v]) => [k, one(v)]))} />; }
