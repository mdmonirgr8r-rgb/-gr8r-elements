'use client';
import Link from 'next/link';
import { local, type Ref } from '@/lib/client/app';
import { FavoriteButton } from '../library/marks';
import { ItemCard } from '../library/thumb';
import { Empty, PageHead } from '../ui';
/** What was opened in this browser. Nothing of it is sent anywhere. */
export function Recent() {
  const comps = local.use((s) => s.recentComponents), icons = local.use((s) => s.recent), faces = local.use((s) => s.recentAvatars), clear = () => local.set({ recent: [], recentComponents: [], recentAvatars: [] }), row = (title: string, items: Ref[], grid: string) => items.length > 0 && <section className="mb-10"><h2 className="mb-3 text-base font-semibold">{title}</h2><div className={grid}>{items.map((r) => <ItemCard key={r.kind + r.id} item={r} actions={<FavoriteButton item={r} name="this item" className="bg-canvas/80" />} />)}</div></section>;
  return <><PageHead title="Recently viewed" note="Kept in this browser only.">{(comps.length > 0 || icons.length > 0 || faces.length > 0) && <button className="btn btn-line btn-sm" onClick={clear}>Clear the list</button>}</PageHead>{!comps.length && !icons.length && !faces.length && <Empty icon="clock" title="Nothing opened yet">Components, icons and avatars that you open are listed here.<div className="mt-4"><Link href="/components" className="btn btn-dark btn-sm">Browse components</Link></div></Empty>}{row('Components', comps.map((id) => ({ kind: 'component', id })), 'grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4')}{row('Avatars', faces.map((id) => ({ kind: 'avatar', id })), 'grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-6')}{row('Icons', icons.map((id) => ({ kind: 'icon', id })), 'grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-6')}</>;
}
