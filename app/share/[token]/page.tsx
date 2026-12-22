import { notFound } from 'next/navigation';
import { Shared } from '@/components/pages/shared';
import { q } from '@/lib/server/db';
import type { Ref } from '@/lib/client/app';
export const metadata = { title: 'Shared collection', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params, [c] = await q<{ id: string; name: string }>('select id,name from collections where share_token = $1', [token]); if (!c) notFound();
  return <Shared name={c.name} items={await q<Ref>('select kind, item_id as id from collection_items where collection_id = $1 order by position', [c.id])} />;
}
