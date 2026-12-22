'use client';
import { useEffect, useId, useRef, useState, type ReactNode, type ComponentProps } from 'react';
import Link from 'next/link';
import { GLYPH_MAP, renderIcon, type RenderOptions } from '@gr8rstudio/core';
import { app, dismiss } from '@/lib/client/app';
import { sound } from '@/lib/audio/manager';
/** Interface icon drawn by the same engine as the library. */
export function I({ n, size = 16, ...o }: { n: string; size?: number } & Omit<RenderOptions, 'size'>) {
  const uid = 'i' + useId().replace(/[^\w]/g, ''), g = GLYPH_MAP.get(n);
  if (!g) throw new Error(`Unknown icon ${n}`);
  return <span className="svg-host inline-block shrink-0" style={{ width: size, height: size }} aria-hidden dangerouslySetInnerHTML={{ __html: renderIcon(g, { stroke: size < 18 ? 1.9 : 1.6, ...o, size, uid, xmlns: false }) }} />;
}
export const Svg = ({ html, className = '', ...p }: { html: string } & ComponentProps<'span'>) => <span className={`svg-host inline-block ${className}`} {...p} dangerouslySetInnerHTML={{ __html: html }} />;
export function Segmented<T extends string | number>({ label, value, options, onChange, className = '' }: { label: string; value: T; options: readonly (readonly [T, ReactNode, string?])[]; onChange: (v: T) => void; className?: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const at = Math.max(0, options.findIndex(([v]) => v === value));
  const go = (i: number) => { const k = (i + options.length) % options.length; onChange(options[k][0]); refs.current[k]?.focus(); };
  return <div role="radiogroup" aria-label={label} className={`flex h-8 items-center rounded-md bg-subtle p-0.5 ${className}`} onKeyDown={(e) => { if (/Right|Down/.test(e.key)) { e.preventDefault(); go(at + 1); } if (/Left|Up/.test(e.key)) { e.preventDefault(); go(at - 1); } }}>
    {options.map(([v, l, t], i) => <button key={v} ref={(el) => { refs.current[i] = el; }} role="radio" aria-checked={v === value} aria-label={t} title={t} tabIndex={i === at ? 0 : -1} onClick={() => { onChange(v); sound.play('click'); }} className={`flex h-7 min-w-7 flex-1 items-center justify-center whitespace-nowrap rounded-[6px] px-2.5 text-xs font-medium transition-colors ${v === value ? 'bg-canvas text-ink shadow-chip' : 'text-muted hover:text-ink'}`}>{l}</button>)}
  </div>;
}
export function Slider({ label, value, min, max, step = 1, unit = '', onChange, onCommit, hideLabel }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void; onCommit?: () => void; hideLabel?: boolean }) {
  const id = useId();
  return <div className={hideLabel ? 'flex items-center' : 'grid grid-cols-[84px_1fr_60px] items-center gap-2'}>
    <label htmlFor={id} className={hideLabel ? 'sr-only' : 'text-xs text-muted'}>{label}</label>
    <input id={id} type="range" min={min} max={max} step={step} value={value} style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as never} onChange={(e) => onChange(+e.target.value)} onPointerUp={onCommit} onKeyUp={onCommit} />
    {!hideLabel && <NumberBox label={`${label} value`} value={value} min={min} max={max} step={step} unit={unit} onChange={(v) => { onChange(v); onCommit?.(); }} />}
  </div>;
}
export function NumberBox({ label, value, min, max, step = 1, unit, onChange, className = '' }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void; className?: string }) {
  const [t, setT] = useState<string | null>(null);
  const commit = () => { const v = parseFloat(t ?? ''); if (t !== null && !Number.isNaN(v)) onChange(Math.min(max, Math.max(min, Math.round(v / step) * step))); setT(null); };
  return <span className={`flex h-7 items-center rounded-sm border border-line bg-canvas focus-within:outline-2 focus-within:outline-accent ${className}`}><input aria-label={label} inputMode="decimal" className="w-full min-w-0 bg-transparent px-1.5 text-right text-xs tabular-nums outline-none" value={t ?? String(+value.toFixed(2))} onChange={(e) => setT(e.target.value)} onFocus={(e) => e.target.select()} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (/ArrowUp|ArrowDown/.test(e.key)) { e.preventDefault(); onChange(+Math.min(max, Math.max(min, value + (e.key === 'ArrowUp' ? step : -step))).toFixed(3)); } }} />{unit && <span className="pr-1.5 text-2xs text-muted">{unit}</span>}</span>;
}
export function Switch({ label, checked, onChange, disabled }: { label: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return <label className={`flex min-h-8 items-center justify-between gap-3 text-sm ${disabled ? 'text-muted' : ''}`}>{label}<button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)} className={`relative h-5 w-9 rounded-full transition-colors disabled:opacity-50 ${checked ? 'bg-accent' : 'bg-[#8f8f8f]'}`}><span className="absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-150" style={{ transform: checked ? 'translateX(16px)' : undefined }} /></button></label>;
}
export function ColorField({ label, value, onChange, onClear, auto, empty = 'Auto' }: { label: string; auto?: string; empty?: string; value: string; onChange: (v: string) => void; onClear?: () => void }) {
  const [t, setT] = useState<string | null>(null), shown = value || auto || '#171717';
  const commit = () => { let v = (t ?? '').trim(); if (v && v[0] !== '#') v = '#' + v; if (/^#[0-9a-f]{3}$/i.test(v)) v = '#' + [...v.slice(1)].map((c) => c + c).join(''); if (/^#[0-9a-f]{6}$/i.test(v)) onChange(v); setT(null); };
  return <div className="grid grid-cols-[84px_1fr] items-center gap-2"><span className="text-xs text-muted">{label}</span><span className="flex h-7 items-center rounded-sm border border-line focus-within:outline-2 focus-within:outline-accent"><input type="color" data-empty={(!value && empty === 'None') || undefined} aria-label={`${label} picker`} value={shown} onChange={(e) => onChange(e.target.value)} className="ml-0.5 h-6 w-6 shrink-0 cursor-pointer appearance-none rounded border-0 bg-transparent p-0 [&::-webkit-color-swatch]:rounded [&::-webkit-color-swatch]:border-black/10 data-empty:opacity-25 [&::-webkit-color-swatch-wrapper]:p-0.5" /><input aria-label={`${label} hex`} className="w-full min-w-0 bg-transparent px-2 font-mono text-xs uppercase outline-none" placeholder={empty} value={t ?? value} onChange={(e) => setT(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()} />{onClear && value && <button className="mr-0.5 grid h-6 w-6 place-items-center rounded text-muted hover:text-ink" aria-label={`Reset ${label.toLowerCase()}`} onClick={onClear}><I n="close" size={12} /></button>}</span></div>;
}
export function Popover({ label, trigger, children, align = 'right', className = '', width = 280, triggerClass = 'btn btn-line btn-sm', title }: { label: string; trigger: ReactNode; children: ReactNode | ((close: () => void) => ReactNode); align?: 'left' | 'right'; className?: string; width?: number; triggerClass?: string; title?: string }) {
  const [open, set] = useState(false), box = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), [shift, setShift] = useState(0), pop = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const r = pop.current!.getBoundingClientRect(); setShift(r.left < 8 ? 8 - r.left : r.right > innerWidth - 8 ? innerWidth - 8 - r.right : 0);
    pop.current!.querySelector<HTMLElement>('[autofocus],input,button,[tabindex="0"]')?.focus({ preventScroll: true });
    const down = (e: PointerEvent) => !box.current?.contains(e.target as Node) && set(false), key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); set(false); btn.current?.focus(); } };
    addEventListener('pointerdown', down); addEventListener('keydown', key, true); return () => { removeEventListener('pointerdown', down); removeEventListener('keydown', key, true); setShift(0); };
  }, [open]);
  return <div ref={box} className={`relative ${className}`} onBlur={(e) => { if (open && e.relatedTarget && !box.current?.contains(e.relatedTarget)) set(false); }}><button ref={btn} type="button" className={triggerClass} aria-label={label} title={title ?? label} aria-haspopup="dialog" aria-expanded={open} onClick={() => { set(!open); sound.play('click'); }}>{trigger}</button>
    {open && <div ref={pop} role="dialog" tabIndex={-1} aria-label={label} className={`outline-none menu pop-in absolute top-full z-50 mt-1.5 max-h-[min(70vh,560px)] max-w-[calc(100vw-16px)] overflow-y-auto ${align === 'right' ? 'right-0' : 'left-0'}`} style={{ width, marginLeft: shift, marginRight: -shift, '--origin': `top ${align}` } as never}>{typeof children === 'function' ? children(() => { set(false); btn.current?.focus(); }) : children}</div>}</div>;
}
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-label={title} className={`m-auto w-[calc(100vw-24px)] rounded-xl bg-canvas p-0 text-ink shadow-pop ${open ? 'pop-in' : ''} ${wide ? 'max-w-[720px]' : 'max-w-[440px]'}`} style={{ '--origin': 'center' } as never}>{open && <div className="p-5"><div className="mb-4 flex items-center justify-between"><h2 className="text-base font-semibold">{title}</h2><button className="btn btn-ghost btn-icon -mr-1.5" aria-label="Close" onClick={onClose}><I n="close" /></button></div>{children}</div>}</dialog>;
}
export function Toasts() {
  const list = app.use((s) => s.toasts);
  return <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[100] flex flex-col items-center gap-2 px-4" aria-live="polite" aria-atomic="false">{list.map((t) => <div key={t.id} role={t.tone === 'bad' ? 'alert' : undefined} className="toast pointer-events-auto flex max-w-[480px] items-center gap-2.5 rounded-lg bg-ink py-2.5 pr-2 pl-3 text-sm text-white shadow-pop"><span className={t.tone === 'ok' ? 'text-[#5fe0b4]' : t.tone === 'bad' ? 'text-[#ff9d8f]' : 'text-white/70'}><I n={t.tone === 'ok' ? 'circle-check' : t.tone === 'bad' ? 'alert-triangle' : 'info'} /></span><span>{t.text}</span>{t.action && (t.action.href ? <Link href={t.action.href} onClick={() => dismiss(t.id)} className="rounded px-1.5 py-0.5 font-medium underline underline-offset-2">{t.action.label}</Link> : <button className="rounded px-1.5 font-medium underline underline-offset-2" onClick={() => { t.action!.run?.(); dismiss(t.id); }}>{t.action.label}</button>)}<button className="grid h-6 w-6 place-items-center rounded text-white/70 hover:text-white" aria-label="Dismiss" onClick={() => dismiss(t.id)}><I n="close" size={12} /></button></div>)}</div>;
}
export function PageHead({ title, note, children }: { title: string; note?: ReactNode; children?: ReactNode }) { return <header className="flex flex-wrap items-end justify-between gap-4 pb-6"><div className="min-w-0"><h1 className="text-[26px] leading-8 font-semibold tracking-[-0.022em]">{title}</h1>{note && <p className="mt-1.5 max-w-[62ch] text-[14px] leading-6 text-muted">{note}</p>}</div>{children && <div className="flex flex-wrap items-center gap-2">{children}</div>}</header>; }
export const Empty = ({ icon, title, children }: { icon: string; title: string; children?: ReactNode }) => <div className="grid place-items-center rounded-lg border border-dashed border-line-strong px-6 py-14 text-center"><I n={icon} size={40} style="glass" /><p className="mt-4 text-sm font-medium">{title}</p>{children && <div className="mt-1.5 max-w-[46ch] text-sm text-muted">{children}</div>}</div>;
export function Chips<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) { return <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">{options.map((o) => <button key={o} aria-pressed={o === value} onClick={() => { onChange(o); sound.play('click'); }} className={`h-8 rounded-full border px-3 text-xs font-medium transition-colors ${o === value ? 'border-accent bg-accent text-white' : 'border-line hover:border-line-strong hover:bg-raised'}`}>{o}</button>)}</div>; }
export function CodeBlock({ code, label = 'Copied' }: { code: string; label?: string }) { return <div className="relative my-3"><pre className="code max-h-[420px] pr-14" tabIndex={0}><code>{code}</code></pre><button className="btn btn-line btn-icon absolute top-2 right-2" aria-label="Copy code" onClick={async () => { const { copyText } = await import('@/lib/export'); copyText(code, label); }}><I n="copy" size={14} /></button></div>; }
