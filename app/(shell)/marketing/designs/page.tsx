import { Emails } from '@/components/email/pages/designs';
export const metadata = { title: 'All emails' };
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) { const q = (await searchParams).q ?? ''; return <Emails key={q} view="all" find={q} />; }
