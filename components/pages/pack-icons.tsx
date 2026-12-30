'use client';
import { useEffect, useRef, useState } from 'react';
import { PACK, PACK_GROUPS, PACK_MAP } from '@/lib/content/pack-icons';
import { save } from '@/lib/export';
import { fail, toast, track } from '@/lib/client/app';
import { sound } from '@/lib/audio/manager';
import type { Look, Make, Stage } from '@/lib/three/pack-core';
import { CollectMenu, FavoriteButton } from '../library/marks';
import { Chips, ColorField, I, Segmented, Switch } from '../ui';
const LOOKS: readonly (readonly [Look, string])[] = [['', 'Original'], ['clay', 'Clay'], ['satin', 'Plastic'], ['metal', 'Metal'], ['glass', 'Glass']], GROUND = ['', '#FFFFFF', '#F1F0FE', '#FFF1EA', '#E6F7F4', '#171717'], TURN: Record<string, [number, number]> = { ArrowLeft: [-.16, 0], ArrowRight: [.16, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }, rest = () => new Promise((r) => setTimeout(r, 30));
/** The studio icon pack: a preview that turns, the same settings as the models, and the list. Pictures always come from the pack's locked camera. */
export function PackIcons({ open }: { open: string }) {
  const [id, setId] = useState(PACK_MAP.has(open) ? open : PACK[0].id), [group, setGroup] = useState<(typeof PACK_GROUPS)[number] | 'All'>('All'), [state, setState] = useState<'loading' | 'ready' | 'off'>('loading'), [busy, setBusy] = useState(''), it = PACK_MAP.get(id)!;
  const [own, setOwn] = useState<string[]>([]), [look, setLook] = useState<{ finish: Look; hex: string[] }>({ finish: '', hex: [] }), [spin, setSpin] = useState(false), [bg, setBg] = useState(''), [px, setPx] = useState(2048);
  const cv = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null), eng = useRef<{ stage: Stage; models: Record<string, Make> } | null>(null);
  useEffect(() => {
    let dead = false;
    (async () => { try { const [{ openStage }, { MODELS }] = await Promise.all([import('@/lib/three/pack-core'), import('@/lib/three/pack-icons')]); if (dead) return; eng.current = { stage: openStage(cv.current!, box.current!), models: MODELS }; setState('ready'); } catch (e) { console.error(e); if (!dead) setState('off'); } })();
    return () => { dead = true; eng.current?.stage.dispose(); eng.current = null; };
  }, []);
  useEffect(() => { if (state !== 'ready') return; const c = eng.current!.stage.set(eng.current!.models[it.key], it.name).slice(0, 2); setOwn(c); setLook({ finish: '', hex: c }); }, [it, state]);
  useEffect(() => { if (look.hex.length) eng.current?.stage.look(look.finish, look.hex); }, [look]);
  useEffect(() => { eng.current?.stage.spin(spin); }, [spin, state]);
  const pick = (v: string) => { setId(v); sound.play('click'); document.getElementById('pack-viewer')?.scrollIntoView({ block: 'nearest' }); }, color = (n: number) => (v: string) => setLook((l) => ({ ...l, hex: l.hex.map((h, i) => (i === n ? v : h)) }));
  const file = async (kind: 'glb' | 'png' | 'webp') => { const s = eng.current?.stage; if (!s || busy) return; setBusy(kind); await rest(); try { save(kind === 'glb' ? await s.glb() : await s.image(px, `image/${kind}`, bg), kind === 'glb' ? `${it.key}.glb` : `${it.key}-${px}.${kind}`); sound.play('download'); toast(`${it.name} downloaded`); track('download', [{ kind: '3d', id }], kind); } catch (e) { fail(e); } setBusy(''); };
  return <><section id="pack-viewer" aria-label="Icon pack viewer" className="mb-8 grid scroll-mt-20 overflow-hidden rounded-lg border border-line lg:grid-cols-[1fr_300px]">
      <div ref={box} className="relative h-[380px] lg:h-auto lg:min-h-[500px]" style={{ background: bg || 'radial-gradient(circle at 50% 40%, #fff, #f1f1f3)' }}><canvas ref={cv} tabIndex={0} aria-label={`${it.name}, 3D preview. Drag or use the arrow keys to turn it.`} onKeyDown={(e) => { const q = TURN[e.key]; if (q) { e.preventDefault(); eng.current?.stage.turn(...q); } }} className="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" />{state !== 'ready' && <img src={`/3d/${id}.webp`} alt={it.name} width={512} height={512} className="pointer-events-none absolute inset-0 h-full w-full object-contain" />}</div>
      <div className="grid content-start gap-3 border-line p-4 max-lg:border-t lg:border-l"><div className="flex items-center justify-between"><h2 className="text-sm font-semibold">{it.name}</h2><FavoriteButton item={{ kind: '3d', id }} name={it.name} className="hover:!bg-subtle" /></div>
        <div><p className="label">Material</p><Segmented label="Material" className="[&_button]:px-1.5" value={look.finish} options={LOOKS} onChange={(finish) => setLook((l) => ({ ...l, finish }))} /></div>
        <ColorField label="Primary" value={look.hex[0] ?? '#F4F4F2'} onChange={color(0)} /><ColorField label="Secondary" value={look.hex[1] ?? '#F4F4F2'} onChange={color(1)} />
        <Switch label="Turn slowly" checked={spin} onChange={setSpin} /><div className="flex items-center justify-between text-xs text-muted">Backdrop<div role="group" aria-label="Backdrop" className="flex">{GROUND.map((c) => <button key={c} aria-label={c || 'Transparent'} aria-pressed={bg === c} className="grid h-6 w-6 place-items-center" onClick={() => setBg(c)}><span className={`h-4 w-4 rounded-full ${c ? '' : 'checker !bg-[length:6px_6px]'} ${bg === c ? 'ring-2 ring-accent ring-offset-1' : 'ring-1 ring-black/20'}`} style={c ? { background: c } : undefined} /></button>)}</div></div>
        <div><p className="label">Export</p><Segmented label="Image size" className="[&_button]:px-1.5" value={px} options={[[512, '512'], [1024, '1024'], [2048, '2048'], [4096, '4096']]} onChange={setPx} /></div>
        <div className="grid grid-cols-3 gap-1.5">{(['glb', 'png', 'webp'] as const).map((k) => <button key={k} className={`btn btn-sm ${k === 'glb' ? 'btn-dark' : 'btn-line'}`} disabled={state !== 'ready' || !!busy} aria-busy={busy === k} onClick={() => file(k)}>{k.toUpperCase()}</button>)}</div>
        <CollectMenu items={[{ kind: '3d', id }]} triggerClass="btn btn-line btn-sm w-full" trigger={<><I n="folder-plus" />Add to collection</>} />
        <button className="btn btn-line btn-sm" disabled={state !== 'ready'} onClick={() => { setLook({ finish: '', hex: own }); setSpin(false); setBg(''); eng.current?.stage.reset(); }}><I n="refresh" />Reset</button>
        <p className="text-xs text-muted" role="status">{state === 'off' ? 'WebGL is not available in this browser, so this is a still preview and files cannot be made here.' : busy ? 'Making the file' : 'PNG and WEBP always use the front view of the pack, also after you turn the object.'}</p></div></section>
    <div className="mb-4"><Chips label="Group" value={group} options={['All', ...PACK_GROUPS]} onChange={setGroup} /></div>
    <ul aria-label="Icon pack" className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">{PACK.filter((p) => group === 'All' || p.group === group).map((p) => <li key={p.id} className="relative"><button className="group block w-full rounded-lg text-left" aria-pressed={p.id === id} onClick={() => pick(p.id)}><span className={`grid place-items-center rounded-lg border bg-[#f4f4f4] transition-colors ${p.id === id ? 'border-accent' : 'border-line group-hover:border-line-strong'}`}><img src={`/3d/${p.id}.webp`} alt="" width={512} height={512} loading="lazy" className="aspect-square w-full" /></span><span className="mt-2 block text-sm font-medium">{p.name}</span><span className="block text-xs text-muted">{p.group}</span></button><FavoriteButton item={{ kind: '3d', id: p.id }} name={p.name} className="absolute top-2 right-2" /></li>)}</ul></>;
}
