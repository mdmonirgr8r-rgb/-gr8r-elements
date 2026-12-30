import { notFound } from 'next/navigation';
import { Review } from '@/components/email/review';
import { col } from '@/lib/server/db';
export const metadata = { title: 'Review an email', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
export default async function Page({ params }: { params: Promise<{ token: string }> }) { const { token } = await params, d = await (await col('email_designs')).findOne({ share_token: token, deleted_at: null }, { projection: { name: 1 } }); if (!d) notFound(); return <Review token={token} name={d.name} />; }
