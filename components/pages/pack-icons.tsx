'use client';
import { useEffect, useRef, useState } from 'react';
import { PACK, PACK_GROUPS, PACK_MAP } from '@/lib/content/pack-icons';
import { save } from '@/lib/export';
import { fail, toast, track } from '@/lib/client/app';
import { sound } from '@/lib/audio/manager';
import type { Make, Stage } from '@/lib/three/pack-core';
import { CollectMenu, FavoriteButton } from '../library/marks';
import { Chips, I } from '../ui';
const FILES = [['PNG', 2048], ['PNG', 4096], ['WEBP', 2048], ['GLB', 0]] as const, TURN: Record<string, [number, number]> = { ArrowLeft: [-.16, 0], ArrowRight: [.16, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }, rest = () => new Promise((r) => setTimeout(r, 30));
/** The studio icon pack: a preview that turns, four files, and the list. Pictures always come from the pack's locked camera. */
export function PackIcons({ open }: { open: string }) {
  const [id, setId] = useState(PACK_MAP.has(open) ? open : PACK[0].id), [group, setGroup] = useState<(typeof PACK_GROUPS)[number] | 'All'>('All'), [state, setState] = useState<'loading' | 'ready' | 'off'>('loading'), [busy, setBusy] = useState(''), it = PACK_MAP.get(id)!;
  const cv = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null), eng = useRef<{ stage: Stage; models: Record<string, Make> } | null>(null);
  useEffect(() => {
    let dead = false;
    (async () => { try { const [{ openStage }, { MODELS }] = await Promise.all([import('@/lib/three/pack-core'), import('@/lib/three/pack-icons')]); if (dead) return; eng.current = { stage: openStage(cv.current!, box.current!), models: MODELS }; setState('ready'); } catch (e) { console.error(e); if (!dead) setState('off'); } })();
    return () => { dead = true; eng.current?.stage.dispose(); eng.current = null; };
  }, []);
  useEffect(() => { if (state === 'ready') eng.current!.stage.set(eng.current!.models[it.key], it.name); }, [it, state]);
  const pick = (v: string) => { setId(v); sound.play('click'); document.getElementById('pack-viewer')?.scrollIntoView({ block: 'nearest' }); };
  const file = async (kind: (typeof FILES)[number][0], px: number) => { const s = eng.current?.stage; if (!s || busy) return; setBusy(`${kind}${px}`); await rest(); const t = kind.toLowerCase(); try { save(kind === 'GLB' ? await s.glb() : await s.image(px, `image/${t}` as 'image/png'), kind === 'GLB' ? `${it.key}.glb` : `${it.key}-${px}.${t}`); sound.play('download'); toast(`${it.name} downloaded`); track('download', [{ kind: '3d', id }], t); } catch (e) { fail(e); } setBusy(''); };
  return <><section id="pack-viewer" aria-label="Icon pack viewer" className="mb-8 grid scroll-mt-20 overflow-hidden rounded-lg border border-line lg:grid-cols-[1fr_280px]">
      <div ref={box} className="relative h-[380px] bg-[#f4f4f4] lg:h-[540px]"><canvas ref={cv} tabIndex={0} aria-label={`${it.name}, 3D preview. Drag or use the arrow keys to turn it.`} onKeyDown={(e) => { const q = TURN[e.key]; if (q) { e.preventDefault(); eng.current?.stage.turn(...q); } }} className="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" />{state !== 'ready' && <img src={`/3d/${id}.webp`} alt={it.name} width={512} height={512} className="pointer-events-none absolute inset-0 h-full w-full object-contain" />}</div>
      <div className="grid content-start gap-4 border-line p-4 max-lg:border-t lg:border-l"><div className="flex items-start justify-between gap-2"><div><h2 className="text-base font-semibold">{it.name}</h2><p className="text-xs text-muted">{it.group}</p></div><FavoriteButton item={{ kind: '3d', id }} name={it.name} className="hover:!bg-subtle" /></div>
        <div role="group" aria-label="Save as" className="grid grid-cols-2 gap-1.5">{FILES.map(([k, px]) => <button key={k + px} className="btn btn-dark" disabled={state !== 'ready' || !!busy} aria-busy={busy === k + px} onClick={() => file(k, px)}>{k}{px ? ` ${px}` : ''}</button>)}</div>
        <p className="text-xs text-muted" role="status">{state === 'off' ? 'WebGL is not available in this browser, so this is a still preview and files cannot be made here.' : busy ? 'Making the file' : 'Pictures have a clear background and always use the fixed camera of the pack, also after you turn the object.'}</p>
        <button className="btn btn-line btn-sm" disabled={state !== 'ready'} onClick={() => eng.current?.stage.reset()}><I n="refresh" />Reset view</button><CollectMenu items={[{ kind: '3d', id }]} triggerClass="btn btn-line btn-sm w-full" trigger={<><I n="folder-plus" />Add to collection</>} /></div></section>
    <div className="mb-4"><Chips label="Group" value={group} options={['All', ...PACK_GROUPS]} onChange={setGroup} /></div>
    <ul aria-label="Icon pack" className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">{PACK.filter((p) => group === 'All' || p.group === group).map((p) => <li key={p.id} className="relative"><button className="group block w-full rounded-lg text-left" aria-pressed={p.id === id} onClick={() => pick(p.id)}><span className={`grid place-items-center rounded-lg border bg-[#f4f4f4] transition-colors ${p.id === id ? 'border-accent' : 'border-line group-hover:border-line-strong'}`}><img src={`/3d/${p.id}.webp`} alt="" width={512} height={512} loading="lazy" className="aspect-square w-full" /></span><span className="mt-2 block text-sm font-medium">{p.name}</span><span className="block text-xs text-muted">{p.group}</span></button><FavoriteButton item={{ kind: '3d', id: p.id }} name={p.name} className="absolute top-2 right-2" /></li>)}</ul></>;
}
