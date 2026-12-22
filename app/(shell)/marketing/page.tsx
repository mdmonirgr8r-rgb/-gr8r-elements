import { redirect } from 'next/navigation';
import { Overview } from '@/components/email/pages/overview';
export const metadata = { title: 'Marketing' };
/** Saved links to a social graphic keep working. */
export default async function Page({ searchParams }: { searchParams: Promise<{ open?: string }> }) { const { open } = await searchParams; if (open) redirect(`/marketing/graphics?open=${encodeURIComponent(open)}`); return <Overview />; }
