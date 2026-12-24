'use client';
import { Fragment, useRef, useState } from 'react';
import { Button } from '@/components/gr8r/button';
import { random, rgba, useCanvas } from '@/lib/gr8r/canvas';
import { cn } from '@/lib/gr8r/utils';

/** Words between the phrases are plain text. A phrase knows its place in the picture and what else it could be. */
export type PromptPart = string | { id: string; text: string; /** Middle and size in the picture, from 0 to 1. */ spot: { x: number; y: number; r: number }; options?: readonly string[] };
export interface PromptMapProps { parts: readonly PromptPart[]; image: string; alt: string; /** Makes a new picture and gives back its address. */ onRedraw?: (prompt: string, changed: readonly string[]) => Promise<string>; className?: string }
/** A picture and the sentence it came from. Rest on words to see where they ended up. Change one, and only that is asked for again. */
export function PromptMap({ parts, image, alt, onRedraw, className }: PromptMapProps) {
  const [over, setOver] = useState<string>(), [sel, setSel] = useState<string>(), [own, setOwn] = useState<Record<string, string>>({}), [done, setDone] = useState<Record<string, string>>({}), [src, setSrc] = useState(image), [busy, setBusy] = useState(false), [failed, setFailed] = useState(false), veil = useRef(0);
  const words = parts.filter((p) => typeof p !== 'string'), at = words.find((p) => p.id === (over ?? sel)), open = words.find((p) => p.id === sel), said = (p: { id: string; text: string }) => own[p.id] ?? done[p.id] ?? p.text, changed = words.filter((p) => own[p.id] && own[p.id] !== (done[p.id] ?? p.text)), prompt = parts.map((p) => (typeof p === 'string' ? p : said(p))).join('');
  /* While it works, the parts that change dissolve into dots. Everything else stays. */
  const ref = useCanvas(({ ctx, w, h, t, dt, color, still }) => {
    veil.current += ((busy ? 1 : 0) - veil.current) * (still ? 1 : Math.min(1, dt * 5)); if (veil.current < 0.02) return;
    const s = 9, f = random(0.37), ink = color('surface'), warm = color('aura-4');
    for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { const n = f(), near = Math.max(...changed.map((p) => 1 - Math.hypot(x / w - p.spot.x, y / h - p.spot.y) / (p.spot.r * 1.5)), 0); if (near <= 0) continue; const b = still ? 0.8 : 0.55 + 0.45 * Math.sin(t * 3.4 + n * 6.3 + x / 40), r = s * 0.62 * Math.min(1, near * 2.6) * veil.current * b; ctx.fillStyle = rgba(n > 0.72 ? warm : ink, 0.94); ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, Math.max(0.2, r), 0, 7); ctx.fill(); }
  }, { fps: 30 });
  const redraw = async () => { if (!onRedraw) return; setBusy(true); setFailed(false); try { const next = await onRedraw(prompt, changed.map((p) => p.id)); setSrc(next); setDone({ ...done, ...own }); setOwn({}); setSel(undefined); } catch { setFailed(true); } setBusy(false); };
  const s = at?.spot, look = s && !busy ? `radial-gradient(circle at ${s.x * 100}% ${s.y * 100}%, transparent ${s.r * 70}%, #000 ${s.r * 78}%)` : undefined;
  return (
    <figure className={cn('g-plate min-w-0 overflow-hidden text-g-ink', className)}>
      <div className="relative aspect-[4/3] overflow-hidden bg-g-well">
        <img src={src} alt={alt} className="size-full object-cover" />
        <span aria-hidden className={cn('absolute inset-0 bg-g-overlay transition-opacity duration-(--g-duration-base)', look ? 'opacity-100' : 'opacity-0')} style={{ maskImage: look }} />
        {words.map((p) => <button key={p.id} type="button" tabIndex={-1} aria-hidden disabled={busy} onPointerEnter={() => setOver(p.id)} onPointerLeave={() => setOver(undefined)} onClick={() => setSel(sel === p.id ? undefined : p.id)} className="absolute grid size-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center" style={{ left: `${p.spot.x * 100}%`, top: `${p.spot.y * 100}%` }}><span className={cn('block rounded-g-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/.25),0_2px_8px_rgb(0_0_0/.3)] transition-[width,height,background-color] duration-(--g-duration-base) ease-g-out', at?.id === p.id ? 'size-5 bg-g-accent' : 'size-3 bg-white/40')} /></button>)}
        <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
      </div>
      <figcaption className="p-5"><p className="text-g-h4 leading-8 font-normal text-balance">{parts.map((p, k) => (typeof p === 'string' ? <Fragment key={k}><span className="text-g-muted">{p}</span></Fragment> : <button key={p.id} type="button" disabled={busy} aria-expanded={p.options ? sel === p.id : undefined} onPointerEnter={() => setOver(p.id)} onPointerLeave={() => setOver(undefined)} onFocus={() => setOver(p.id)} onBlur={() => setOver(undefined)} onClick={() => setSel(sel === p.id ? undefined : p.id)} className={cn('cursor-pointer rounded-[5px] font-medium underline decoration-g-line-strong decoration-2 underline-offset-[5px] outline-none transition-colors hover:decoration-g-accent focus-visible:ring-2 focus-visible:ring-g-focus', at?.id === p.id && 'decoration-g-accent', changed.includes(p) && 'text-g-accent')}>{said(p)}</button>))}</p>
        <div className="mt-4 flex min-h-9 flex-wrap items-center gap-2">{busy ? <p role="status" className="g-shimmer text-g-body-sm">Only draws {changed.map(said).join(' and ')} again</p> : open?.options ? <div role="group" aria-label={`Instead of ${said(open)}`} className="flex flex-wrap gap-1.5">{[open.text, ...open.options].map((o) => <button key={o} type="button" aria-pressed={said(open) === o} onClick={() => setOwn({ ...own, [open.id]: o })} className={cn('h-8 cursor-pointer rounded-g-md border px-3 text-g-body-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-g-focus', said(open) === o ? 'border-g-ink font-medium' : 'border-g-line text-g-muted hover:border-g-line-strong hover:text-g-ink')}>{o}</button>)}</div> : <p className="text-g-body-sm text-g-muted">Choose underlined words to change them.</p>}
          {!busy && changed.length > 0 && onRedraw && <Button size="sm" className="ml-auto" icon="refresh" onClick={redraw}>Draw again</Button>}</div>{failed && <p role="alert" className="mt-2 text-g-body-sm text-g-error">No new picture arrived. Your words are still here.</p>}</figcaption>
    </figure>
  );
}
