import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { compositions } from '@/catalog/compositions';
import { Detail, DetailHead, type DetailItem } from '@/components/gallery/detail';
import { siteUrl } from '@/lib/server/site-url';
import { byId, closure, installCommand, npmDependencies, registry, related, withPictures } from '@/lib/site/registry';

type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const i = byId.get((await params).id); return i ? { title: i.name, description: i.description } : {}; }
const CHECK: [string, RegExp][] = [['hover', /\bhover:/], ['keyboard focus', /focus-visible:|focus-within:/], ['pressed', /\bactive:|aria-pressed/], ['disabled', /disabled[:=}]/], ['loading', /loading/]];
export default async function Page({ params }: P) {
  const i = byId.get((await params).id); if (!i) notFound();
  const own = registry.files[i.path], src = own + (/gr8r\/button'/.test(own) ? registry.files['components/gr8r/button.tsx'] : ''), at = registry.items.indexOf(i), short = (x?: (typeof registry.items)[number]) => x && { id: x.id, name: x.name };
  const site = await siteUrl(), item: DetailItem = { id: i.id, ref: `agentic-${i.id}`, name: i.name, module: i.module, category: registry.categories[i.category], description: i.description, aliases: i.aliases, states: i.states, code: Object.fromEntries(Object.entries(i.code).map(([k, c]) => [k, withPictures(c, site)])), props: i.props, notes: i.notes, command: installCommand(i.id, site), importLine: `import { ${i.exports.join(', ')} } from '@/components/gr8r/${i.source}';`, path: i.path, source: own, files: closure(i.source).map((u) => u.path), packages: npmDependencies(i.source).map((n) => `${n} ${registry.versions[n]}`), interactions: CHECK.filter(([, r]) => r.test(src)).map(([n]) => n), since: i.since, interaction: i.interaction, related: related(i).map((r) => ({ id: r.id, name: r.name, description: r.description })), screens: compositions.filter((c) => c.kind === 'screen' && registry.compositions[c.id]?.parts.includes(i.id)).slice(0, 5).map((c) => ({ id: c.id, name: c.name })), prev: short(registry.items[at - 1]), next: short(registry.items[at + 1]) };
  return <><DetailHead item={item} /><Detail key={item.id} item={item} /></>;
}
