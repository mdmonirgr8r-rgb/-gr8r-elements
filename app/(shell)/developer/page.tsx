import { headers } from 'next/headers';
import { Developer } from '@/components/pages/developer';
export const metadata = { title: 'Developer' };
export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) { const h = await headers(), host = h.get('x-forwarded-host') ?? h.get('host'), proto = h.get('x-forwarded-proto') ?? 'http'; return <Developer origin={process.env.APP_URL || `${proto}://${host}`} tab={(await searchParams).tab ?? ''} />; }
