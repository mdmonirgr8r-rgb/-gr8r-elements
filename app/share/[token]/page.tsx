import { notFound } from 'next/navigation';
import { Shared } from '@/components/pages/shared';
import { col } from '@/lib/server/db';
import type { Ref } from '@/lib/client/app';
export const metadata = { title: 'Shared collection', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params, c = await (await col('collections')).findOne({ share_token: token }); if (!c) notFound();
  return <Shared name={c.name} items={c.items as Ref[]} />;
}
