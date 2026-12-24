'use client';
import { useState } from 'react';
import { Icon } from '@/components/gr8r/icon';
import { NumberRoll } from '@/components/gr8r/metric';
import { cn } from '@/lib/gr8r/utils';

export interface SpendReceiptProps { /** For whom or for what. */ title: string; /** For example a date or a run. */ note?: string; groups: readonly { id: string; label: string; rows: readonly { id: string; label: string; /** How many, for example "214 pages". */ amount?: string; value: number }[] }[]; format?: (n: number) => string; /** The last line, under the sum. */ footer?: string; className?: string }
const FILL = ['bg-g-data-1', 'bg-g-data-2', 'bg-g-data-3', 'bg-g-data-6', 'bg-g-data-5', 'bg-g-data-4'];
/** What work cost, printed like a receipt. Fold a group to see only its sum. */
export function SpendReceipt({ title, note, groups, format = (n) => `$${n.toFixed(2)}`, footer, className }: SpendReceiptProps) {
  const [closed, setClosed] = useState<string[]>([]), of = (g: SpendReceiptProps['groups'][number]) => g.rows.reduce((n, r) => n + r.value, 0), sum = groups.reduce((n, g) => n + of(g), 0), dots = 'mx-1.5 min-w-3 flex-1 translate-y-[-3px] border-b border-dotted border-g-line-strong';
  return (
    <section aria-label={title} className={cn('min-w-0 drop-shadow-[0_1px_1px_rgb(0_0_0/.12)] drop-shadow-[0_10px_18px_rgb(0_0_0/.08)]', className)}>
      <div className="animate-g-print rounded-t-[10px] bg-g-surface px-6 pt-6 pb-8 text-g-ink [mask-composite:intersect] [mask-image:linear-gradient(#000_calc(100%-7px),transparent_0),conic-gradient(from_-45deg_at_bottom,transparent,#000_1deg_89deg,transparent_90deg)] [mask-position:0_0,50%_100%] [mask-repeat:no-repeat,repeat-x] [mask-size:100%_100%,14px_100%]" style={{ maskComposite: 'add' }}>
        <header className="text-center"><h3 className="text-g-label">{title}</h3>{note && <p className="mt-0.5 text-g-caption text-g-muted">{note}</p>}</header>
        <div aria-hidden className="mt-5 flex h-8 gap-px">{groups.flatMap((g, k) => g.rows.flatMap((r) => Array.from({ length: Math.max(r.value > 0 ? 1 : 0, Math.round((r.value / (sum || 1)) * 46)) }, (_, i) => <span key={`${r.id}${i}`} className={cn('transition-opacity duration-(--g-duration-base)', FILL[k % 6], closed.includes(g.id) && 'opacity-30')} style={{ flex: [2, 1, 3, 1, 2, 4, 1][(i + k * 3) % 7] }} />)))}</div>
        <div className="mt-5 grid gap-4 text-g-body-sm">{groups.map((g, k) => { const open = !closed.includes(g.id); return <div key={g.id}><button type="button" aria-expanded={open} onClick={() => setClosed(open ? [...closed, g.id] : closed.filter((c) => c !== g.id))} className="-mx-1.5 flex w-[calc(100%+12px)] cursor-pointer items-center rounded-g-sm px-1.5 py-0.5 text-left font-medium outline-none hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus"><span aria-hidden className={cn('mr-2 size-2 rounded-[2px]', FILL[k % 6])} />{g.label}<Icon name="chevron-down" size={13} className={cn('ml-1 text-g-muted transition-transform duration-(--g-duration-base)', !open && '-rotate-90')} /><span className="ml-auto tabular-nums">{format(of(g))}</span></button>
          <div className={cn('grid transition-[grid-template-rows] duration-(--g-duration-base) ease-g-out motion-reduce:transition-none', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}><ul inert={!open} className="overflow-hidden">{g.rows.map((r) => <li key={r.id} className="flex items-baseline pt-1.5 text-g-muted"><span className="truncate">{r.label}</span>{r.amount && <span className="ml-1.5 shrink-0 text-g-caption">{r.amount}</span>}<span aria-hidden className={dots} /><span className="shrink-0 tabular-nums">{format(r.value)}</span></li>)}</ul></div></div>; })}</div>
        <div className="mt-5 flex items-baseline justify-between border-t-2 border-double border-g-line-strong pt-4"><span className="text-g-label">Total</span><NumberRoll value={sum} format={format} className="text-g-h3" /></div>{footer && <p className="mt-3 text-center text-g-caption text-g-muted">{footer}</p>}
      </div>
    </section>
  );
}
