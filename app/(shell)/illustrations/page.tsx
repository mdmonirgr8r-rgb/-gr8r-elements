import { Illustrations } from '@/components/pages/illustrations';
export const metadata = { title: 'Illustrations' };
export default async function Page({ searchParams }: { searchParams: Promise<{ open?: string }> }) { return <Illustrations open={(await searchParams).open ?? ''} />; }
