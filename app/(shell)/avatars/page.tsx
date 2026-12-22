import { Avatars } from '@/components/pages/avatars';
export const metadata = { title: 'Avatars' };
export default async function Page({ searchParams }: { searchParams: Promise<{ open?: string }> }) { return <Avatars open={(await searchParams).open ?? ''} />; }
