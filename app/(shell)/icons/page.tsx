import { IconBrowser } from '@/components/icon-gallery/browser';
export const metadata = { title: 'Icons' };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) { const p = await searchParams; return <IconBrowser initial={{ q: p.q ?? '', category: p.category ?? '', style: p.style ?? '', icon: p.icon ?? '' }} />; }
