'use client';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { CommandMenu, type Command } from '@/components/gr8r/command-menu';
import { app } from '@/lib/client/app';
import { view } from '@/lib/client/theme';
import { AGENTIC, BLOCKS, SCREENS } from '@/lib/content/agentic';
import { NAV } from '@/lib/nav';
/** One search for pages, components, blocks and screens. Words that match nothing here can go on to the icons. */
export function GlobalSearch() {
  const open = app.use((s) => s.search), router = useRouter();
  const commands = useMemo<Command[]>(() => { const go = (h: string) => () => router.push(h); return [...NAV.flatMap(([, l]) => l.map(([h, label]) => ({ id: h, label, group: 'Pages', onSelect: go(h) }))), ...(['light', 'dark', 'system'] as const).map((t) => ({ id: `theme-${t}`, label: { light: 'Light theme', dark: 'Dark theme', system: 'Theme of the device' }[t], group: 'Actions', onSelect: () => view.set({ theme: t }) })), ...(['clean', 'classic'] as const).map((l) => ({ id: `look-${l}`, label: `${l === 'clean' ? 'Clean' : 'Classic'} previews`, group: 'Actions', keywords: 'style', onSelect: () => view.set({ look: l }) })), ...AGENTIC.map((c) => ({ id: c.id, label: c.name, group: 'Components', keywords: c.words, onSelect: go(`/components/${c.slug}`) })), ...BLOCKS.map((c) => ({ id: `b-${c.id}`, label: c.name, group: 'Blocks', keywords: c.description, onSelect: go(`/components/blocks/${c.id}`) })), ...SCREENS.map((c) => ({ id: `s-${c.id}`, label: c.name, group: 'Screens', keywords: c.description, onSelect: go(`/components/screens/${c.id}`) }))]; }, [router]);
  const fallback = useMemo(() => (q: string): Command => ({ id: 'icons', label: `Search icons for “${q}”`, group: 'Icons', onSelect: () => router.push(`/icons?q=${encodeURIComponent(q)}`) }), [router]);
  return <CommandMenu commands={commands} open={open} onOpenChange={(v) => app.set({ search: v })} placeholder="Search components, screens, icons and pages" fallback={fallback} />;
}
