import { Three } from '@/components/pages/three';
export const metadata = { title: '3D Assets' };
export default async function Page({ searchParams }: { searchParams: Promise<{ open?: string }> }) { return <Three open={(await searchParams).open ?? ''} />; }
