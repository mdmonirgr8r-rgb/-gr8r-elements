'use client';
import { useControlled } from '@/lib/gr8r/hooks';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { cn } from '@/lib/gr8r/utils';

export type Surface = 'page' | 'phone' | 'corner' | 'mail' | 'terminal' | 'voice';
export interface SurfaceStageProps { label: string; /** The same two sentences are shown everywhere. */ question: string; answer: string; options: readonly { id: string; surface: Surface; title: string; note: string }[]; value?: string; defaultValue?: string; onValueChange?: (id: string) => void; className?: string }
const FORM: Record<Surface, { icon: IconName; w: string; h: string; r: number; x: string; y: string }> = { page: { icon: 'monitor', w: '88%', h: '84%', r: 12, x: '6%', y: '8%' }, phone: { icon: 'smartphone', w: '44%', h: '100%', r: 28, x: '28%', y: '9%' }, corner: { icon: 'message', w: '56%', h: '66%', r: 18, x: '39%', y: '29%' }, mail: { icon: 'mail', w: '78%', h: '74%', r: 6, x: '11%', y: '13%' }, terminal: { icon: 'terminal', w: '86%', h: '64%', r: 10, x: '7%', y: '18%' }, voice: { icon: 'microphone', w: '74%', h: '34%', r: 60, x: '13%', y: '33%' } };
/** Where an agent will meet people. One conversation changes its form when you choose another place. */
export function SurfaceStage({ label, question, answer, options, value, defaultValue, onValueChange, className }: SurfaceStageProps) {
  const [now, set] = useControlled(value, defaultValue ?? options[0]?.id ?? '', onValueChange), o = options.find((x) => x.id === now) ?? options[0], s = o?.surface ?? 'page', f = FORM[s], move = (d: number) => { const i = options.findIndex((x) => x.id === now); set(options[(i + d + options.length) % options.length].id); };
  return (
    <section aria-label={label} className={cn('g-plate @container min-w-0 overflow-hidden text-g-ink', className)}>
      <div className="grid @xl:grid-cols-[minmax(0,220px)_minmax(0,1fr)]">
        <div role="radiogroup" aria-label={label} className="grid content-start gap-0.5 p-2.5 @max-xl:grid-cols-2 @xl:border-r @xl:border-g-line" onKeyDown={(e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); move(d); requestAnimationFrame(() => (e.target as HTMLElement).closest('[role=radiogroup]')?.querySelector<HTMLElement>('[aria-checked=true]')?.focus()); } }}>{options.map((x) => <button key={x.id} type="button" role="radio" aria-checked={x.id === now} tabIndex={x.id === now ? 0 : -1} onClick={() => set(x.id)} className={cn('flex cursor-pointer items-start gap-3 rounded-g-md px-3 py-2.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset', x.id === now ? 'bg-g-hover' : 'hover:bg-g-raised')}><Icon name={FORM[x.surface].icon} size={16} className={cn('mt-0.5 shrink-0', x.id === now ? 'text-g-accent' : 'text-g-muted')} /><span className="min-w-0"><span className="block text-g-body-sm font-medium">{x.title}</span><span className="block text-g-caption text-g-muted">{x.note}</span></span></button>)}</div>
        <div role="img" aria-label={`The agent on: ${o?.title}`} className="relative h-80 overflow-hidden bg-g-well @xl:h-full">
          {/* What stands around it: the lines of a page that is not ours. */}
          <span className={cn('absolute inset-0 grid content-start gap-3 p-7 transition-opacity duration-(--g-duration-slow)', s === 'corner' ? 'opacity-100' : 'opacity-0')}><span className="h-4 w-2/5 rounded-g-xs bg-g-line-strong" />{[0.9, 0.82, 0.94, 0.5, 0.88, 0.7].map((w, k) => <span key={k} className="h-2 rounded-g-full bg-g-line" style={{ width: `${w * 100}%` }} />)}</span>
          <div className={cn('absolute overflow-hidden border shadow-g-2 transition-[left,top,width,height,border-radius,background-color,color] duration-500 ease-[cubic-bezier(.3,1.1,.4,1)] motion-reduce:transition-none', s === 'terminal' ? 'border-transparent bg-g-inverse text-g-on-inverse' : 'border-g-line bg-g-surface')} style={{ left: f.x, top: f.y, width: f.w, height: f.h, borderRadius: f.r }}>
            <div key={s} className="flex h-full animate-g-in flex-col">
              {s === 'voice' ? <span className="flex h-full items-center gap-4 px-7"><span className="grid size-11 shrink-0 place-items-center rounded-g-full bg-g-accent text-g-on-accent"><Icon name="microphone" size={18} /></span><span className="flex h-10 flex-1 items-center justify-between">{Array.from({ length: 26 }, (_, i) => <span key={i} className="w-[3px] animate-g-wave rounded-g-full bg-g-ink" style={{ height: `${22 + 68 * Math.abs(Math.sin(i * 1.3) * Math.cos(i * 0.41))}%`, animationDelay: `${i * -70}ms` }} />)}</span></span>
                : s === 'terminal' ? <span className="grid gap-3 p-5 font-g-mono text-g-caption"><span><span className="text-g-success-bar">$ </span>ask &quot;{question}&quot;</span><span className="opacity-80">{answer}</span><span aria-hidden className="h-4 w-2 animate-g-blink bg-current" /></span>
                  : s === 'mail' ? <span className="grid gap-3 p-5 text-g-body-sm"><span className="border-b border-g-line pb-3"><span className="block font-medium">Re: {question}</span><span className="text-g-caption text-g-muted">To you, just now</span></span><span>{answer}</span><span className="text-g-muted">Scout</span></span>
                    : <><span className={cn('flex shrink-0 items-center gap-2 border-b border-g-line px-4 text-g-caption font-medium', s === 'phone' ? 'h-12 justify-center pt-1.5' : 'h-9')}>{s === 'page' ? <><span className="size-2 rounded-g-full bg-g-line-strong" /><span className="size-2 rounded-g-full bg-g-line-strong" /><span className="mx-auto h-4 w-2/5 rounded-g-full bg-g-hover" /></> : 'Scout'}</span><span className={cn('grid content-start gap-3 p-4', s === 'page' && 'mx-auto w-4/5 pt-6')}><span className="max-w-[85%] justify-self-end rounded-[14px] rounded-br-[4px] bg-g-ink px-3 py-2 text-g-caption text-g-surface">{question}</span><span className="max-w-[92%] rounded-[14px] rounded-bl-[4px] bg-g-hover px-3 py-2 text-g-caption">{answer}</span></span></>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
