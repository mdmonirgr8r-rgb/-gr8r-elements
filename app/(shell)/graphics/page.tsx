import { Marketing } from '@/components/pages/marketing';
export const metadata = { title: 'Social graphics' };
export default async function Page({ searchParams }: { searchParams: Promise<{ open?: string }> }) { return <Marketing open={(await searchParams).open ?? ''} />; }
