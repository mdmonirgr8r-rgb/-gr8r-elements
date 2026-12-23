import { redirect } from 'next/navigation';
import { Overview } from '@/components/email/pages/overview';
export const metadata = { title: 'Email Studio' };
/** Saved links to a social graphic keep working. */
export default async function Page({ searchParams }: { searchParams: Promise<{ open?: string }> }) { const { open } = await searchParams; if (open) redirect(`/graphics?open=${encodeURIComponent(open)}`); return <Overview />; }
