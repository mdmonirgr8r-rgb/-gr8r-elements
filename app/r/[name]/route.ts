import { registryIndex, registryItem } from '@/lib/site/registry';
import { siteUrl } from '@/lib/server/site-url';

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const m = /^([a-z0-9-]+)\.json$/.exec((await params).name),
    base = await siteUrl(),
    body = m?.[1] === 'registry' ? registryIndex(base) : m && registryItem(m[1], base);
  return body
    ? Response.json(body, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=300' } })
    : Response.json({ error: 'This registry has no item with that name.' }, { status: 404 });
}
