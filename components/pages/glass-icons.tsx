'use client';
import { useEffect, useRef, useState } from 'react';
import { GLASS, GLASS_GROUPS, type GlassIcon } from '@/lib/content/glass-icons';
import { save } from '@/lib/export';
import { fail, toast, track } from '@/lib/client/app';
import { sound } from '@/lib/audio/manager';
import type { Studio } from '@/lib/three/glass-core';
import { FavoriteButton } from '../library/marks';
import { Chips, I } from '../ui';
const SIZE = 2048, rest = () => new Promise((r) => setTimeout(r));
/** Fifty glass icons. The page shows stills; a full picture is modelled and drawn in the browser when somebody asks for it. */
export function GlassIcons({ open }: { open: string }) {
  const [group, setGroup] = useState<(typeof GLASS_GROUPS)[number] | 'All'>('All'), [busy, setBusy] = useState(''), [done, setDone] = useState(0), studio = useRef<Studio | null>(null), list = GLASS.filter((g) => group === 'All' || g.group === group);
  useEffect(() => { if (open) document.getElementById(open)?.scrollIntoView({ block: 'center' }); return () => { studio.current?.dispose(); studio.current = null; }; }, [open]);
  const picture = async (g: GlassIcon) => {
    const [{ openStudio }, { BUILD }] = await Promise.all([import('@/lib/three/glass-core'), import('@/lib/three/glass-icons')]); let s = studio.current;
    if (!s) try { s = studio.current = openStudio(document.createElement('canvas')); } catch { throw new Error('This picture needs WebGL, which this browser has turned off.'); }
    const c = s.draw(BUILD[g.key], SIZE), b = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png')); if (!b) throw new Error('The picture could not be made.'); return b;
  };
  const one = async (g: GlassIcon) => { if (busy) return; setBusy(g.id); await rest(); try { save(await picture(g), `${g.key}.png`); sound.play('download'); toast(`${g.name} downloaded`); track('download', [{ kind: '3d', id: g.id }], 'png'); } catch (e) { fail(e); } setBusy(''); };
  const many = async () => {
    if (busy) return; setBusy('all'); setDone(0);
    try { const { zipSync } = await import('fflate'), files: Record<string, Uint8Array> = {}; for (const [i, g] of list.entries()) { await rest(); files[`${g.key}.png`] = new Uint8Array(await (await picture(g)).arrayBuffer()); setDone(i + 1); } save(new Blob([zipSync(files, { level: 0 }) as BlobPart], { type: 'application/zip' }), `gr8r-glass-icons${group === 'All' ? '' : `-${group.toLowerCase()}`}.zip`); sound.play('download'); toast(`${list.length} icons downloaded`); track('download', list.map((g) => ({ kind: '3d' as const, id: g.id })), 'png'); } catch (e) { fail(e); } setBusy('');
  };
  return <section aria-label="Glass icons"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><Chips label="Group" value={group} options={['All', ...GLASS_GROUPS]} onChange={setGroup} /><button className="btn btn-line btn-sm" disabled={!!busy} onClick={many}><I n="download" />{busy === 'all' ? `${done} of ${list.length}` : `Download ${group === 'All' ? 'all' : list.length} as PNG`}</button></div>
    <ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">{list.map((g) => <li key={g.id} id={g.id} className="relative scroll-mt-24"><button className="group block w-full rounded-lg text-left" aria-busy={busy === g.id} disabled={busy === 'all'} onClick={() => one(g)}><span className={`grid place-items-center rounded-lg border bg-white transition-colors ${open === g.id ? 'border-accent' : 'border-line group-hover:border-line-strong'}`}><img src={`/3d/${g.id}.webp`} alt="" width={512} height={512} loading="lazy" className={`aspect-square w-full transition-opacity ${busy === g.id ? 'opacity-40' : ''}`} /></span><span className="mt-2 block text-sm font-medium">{g.name}</span><span className="block text-xs text-muted">{busy === g.id ? 'Making the PNG' : `With ${g.emblem}`}</span><span className="sr-only">Download as PNG</span></button><FavoriteButton item={{ kind: '3d', id: g.id }} name={g.name} className="absolute top-2 right-2" /></li>)}</ul></section>;
}
