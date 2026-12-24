'use client';
import { useMemo, useState } from 'react';
import { AgentAvatar } from '@/components/gr8r/agent-avatar';
import { AgentStatus } from '@/components/gr8r/agent-status';
import { Aura } from '@/components/gr8r/aura';
import { Button, IconButton } from '@/components/gr8r/button';
import { Icon } from '@/components/gr8r/icon';
import { useSize } from '@/lib/gr8r/hooks';
import { STATUS, TONE, type Agent } from '@/lib/gr8r/types';
import { cn, formatCost } from '@/lib/gr8r/utils';

export interface OrgMember {
  agent: Agent;
  /** Id of the agent above it. */ reportsTo?: string;
  /** What it does right now. */ task?: string;
  /** What it has spent, in dollars. */ cost?: number;
  tokens?: string;
  /** Something a person has to do, for example "Review approval". */ action?: string;
  /** Why it stopped. */ error?: string;
}
export interface AgentOrgChartProps {
  members: readonly OrgMember[];
  title?: string;
  onSelect?: (id: string) => void;
  /** Called from the details, for the member whose `action` is shown. */ onAction?: (id: string) => void;
  /** Id of the member that is open at first. */ defaultOpen?: string;
  className?: string;
}
const W = 188, H = 104, GX = 16, GY = 52;
/** Who gives work to whom. Point at one agent to follow its line, choose it to read more, fold a team to keep the overview. */
export function AgentOrgChart({ members, title = 'Agent team', onSelect, onAction, defaultOpen = '', className }: AgentOrgChartProps) {
  const [box, size] = useSize<HTMLDivElement>(), [shut, setShut] = useState<readonly string[]>([]), [open, setOpen] = useState(defaultOpen), [over, setOver] = useState(''), by = useMemo(() => new Map(members.map((m) => [m.agent.id, m])), [members]);
  const kids = (id?: string) => members.filter((m) => (id ? m.reportsTo === id : !m.reportsTo || !by.has(m.reportsTo))), below = (id: string): number => kids(id).reduce((n, k) => n + 1 + below(k.agent.id), 0);
  const plan = useMemo(() => { const at = new Map<string, { x: number; y: number }>(); let x = 0, deep = 0; const put = (m: OrgMember, d: number): number => { deep = Math.max(deep, d); const l = shut.includes(m.agent.id) ? [] : members.filter((k) => k.reportsTo === m.agent.id), mid = l.length ? l.map((k) => put(k, d + 1)) : null, X = mid ? (mid[0] + mid[mid.length - 1]) / 2 : x; if (!mid) x += W + GX; at.set(m.agent.id, { x: X, y: d * (H + GY) }); return X; }; members.filter((m) => !m.reportsTo || !by.has(m.reportsTo)).forEach((m) => put(m, 0)); return { at, w: Math.max(W, x - GX), h: (deep + 1) * (H + GY) - GY + 14 }; }, [members, shut, by]);
  const point = over || open, line = useMemo(() => { if (!point || !by.has(point)) return null; const on = new Set([point]); for (let p = by.get(point)?.reportsTo; p && by.has(p) && !on.has(p); p = by.get(p)?.reportsTo) on.add(p); const down = (id: string) => members.forEach((m) => { if (m.reportsTo === id && !on.has(m.agent.id)) { on.add(m.agent.id); down(m.agent.id); } }); down(point); return on; }, [point, by, members]);
  const list = size.width > 0 && size.width < 560, side = !list && size.width >= 760, one = by.get(open), room = size.width - 40, k = Math.min(1, room / plan.w), pick = (id: string) => { setOpen(open === id ? '' : id); if (open !== id) onSelect?.(id); }, spent = members.reduce((n, m) => n + (m.cost ?? 0), 0), waits = members.filter((m) => m.action).length, busy = members.filter((m) => STATUS[m.agent.status ?? 'idle'].live).length;
  const card = (m: OrgMember) => { const s = m.agent.status ?? 'idle', id = m.agent.id, bad = s === 'error', live = STATUS[s].live; return <button type="button" aria-pressed={open === id} onClick={() => pick(id)} onPointerEnter={() => setOver(id)} onPointerLeave={() => setOver('')} className={cn('relative flex h-[104px] w-full cursor-pointer flex-col rounded-g-lg border bg-g-surface p-2.5 text-left shadow-g-1 outline-none transition-[border-color,box-shadow,opacity] duration-(--g-duration-base) focus-visible:ring-2 focus-visible:ring-g-focus', open === id ? 'border-g-ink' : bad ? 'border-g-error/50' : m.action ? 'border-g-waiting/60' : 'border-g-line hover:border-g-line-strong')}><span className="flex w-full items-center gap-2"><AgentAvatar agent={m.agent} size={28} decorative /><span className="min-w-0 flex-1"><span className="flex items-center gap-1.5 text-g-label"><span className="truncate">{m.agent.name}</span><span aria-hidden className={cn('size-1.5 shrink-0 rounded-g-full', TONE[STATUS[s].tone].solid, live && 'animate-g-pulse')} /><span className="sr-only">{STATUS[s].label}</span></span><span className="block truncate text-g-caption text-g-muted">{m.agent.role}</span></span></span><span className="mt-1.5 line-clamp-1 text-g-caption text-g-ink">{m.task ?? 'Waits for work'}</span><span className="mt-auto flex w-full items-center justify-between gap-2 text-g-caption">{m.action ? <span className="truncate font-medium text-g-waiting">{m.action}</span> : bad ? <span className="truncate font-medium text-g-error">Needs a retry</span> : <span className="truncate font-g-mono text-g-data text-g-muted">{m.agent.model}</span>}{m.cost !== undefined && <span className="font-g-mono text-g-data tabular-nums">{formatCost(m.cost)}</span>}</span><Aura on={!!live && !m.action} /></button>; };
  const fold = (id: string) => { const n = below(id), o = !shut.includes(id); return n > 0 && <button type="button" aria-expanded={o} aria-label={`${o ? kids(id).length : `+${n}`}, ${o ? 'fold' : 'unfold'} the team of ${by.get(id)?.agent.name}`} onClick={() => setShut(o ? [...shut, id] : shut.filter((x) => x !== id))} className="inline-flex h-6 min-w-6 cursor-pointer items-center justify-center gap-0.5 rounded-g-full border border-g-line bg-g-surface px-1.5 text-[11px] text-g-muted tabular-nums outline-none hover:text-g-ink focus-visible:ring-2 focus-visible:ring-g-focus pointer-coarse:h-11 pointer-coarse:px-3">{o ? kids(id).length : `+${n}`}<Icon name="chevron-down" size={10} className={cn('transition-transform duration-(--g-duration-base)', o && 'rotate-180')} /></button>; };
  const tree = (id?: string, depth = 0): React.ReactNode => <ul className={cn('grid gap-2', depth && 'mt-2 ml-3 border-l border-g-line pl-3')}>{kids(id).map((m) => <li key={m.agent.id} className="min-w-0">{card(m)}{below(m.agent.id) > 0 && <div className="mt-1">{fold(m.agent.id)}</div>}{!shut.includes(m.agent.id) && below(m.agent.id) > 0 && tree(m.agent.id, depth + 1)}</li>)}</ul>;
  const details = one && <aside aria-label={`About ${one.agent.name}`} className={cn('flex animate-g-in flex-col gap-4 border-g-line bg-g-surface p-4 text-g-body-sm', side ? 'w-64 shrink-0 border-l' : 'border-t')}><header className="flex items-start gap-3"><AgentAvatar agent={one.agent} size={38} status={one.agent.status} decorative /><div className="min-w-0 flex-1"><h4 className="text-g-label">{one.agent.name}</h4><p className="text-g-caption text-g-muted">{one.agent.role}</p></div><IconButton size="sm" icon="close" label="Close the details" onClick={() => setOpen('')} /></header><AgentStatus status={one.agent.status ?? 'idle'} size="sm" /><dl className="grid grid-cols-3 gap-2 border-y border-g-hairline py-3 text-g-caption">{[['Team', String(below(open))], ['Tokens', one.tokens ?? '0'], ['Spent', formatCost(one.cost ?? 0)]].map(([a, b]) => <div key={a}><dd className="text-g-label tabular-nums">{b}</dd><dt className="text-g-muted">{a}</dt></div>)}</dl><div><p className="text-g-caption text-g-muted">Now</p><p className="mt-0.5">{one.task ?? 'Waits for work'}</p></div>{one.error && <p className="rounded-g-md bg-g-error-soft p-2.5 text-g-caption text-g-error">{one.error}</p>}{one.reportsTo && by.has(one.reportsTo) && <div><p className="text-g-caption text-g-muted">Reports to</p><button type="button" onClick={() => pick(one.reportsTo!)} className="mt-1 inline-flex cursor-pointer items-center gap-2 rounded-g-sm text-g-label outline-none hover:underline focus-visible:ring-2 focus-visible:ring-g-focus pointer-coarse:min-h-11"><AgentAvatar agent={by.get(one.reportsTo)!.agent} size={20} decorative />{by.get(one.reportsTo)!.agent.name}</button></div>}{(one.action || one.error) && onAction && <Button size="sm" variant="primary" icon={one.error ? 'refresh' : undefined} onClick={() => onAction(open)}>{one.action ?? 'Try again'}</Button>}</aside>;
  return (
    <section aria-label={title} className={cn('min-w-0 overflow-hidden rounded-g-xl border border-g-line bg-g-surface text-g-ink shadow-g-1', className)}>
      <header className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-g-hairline px-4 py-2.5 text-g-caption text-g-muted tabular-nums"><h3 className="mr-auto text-g-label text-g-ink">{title}</h3><span>{members.length} agents</span><span>{busy} busy</span>{waits > 0 && <span className="text-g-waiting">{waits} {waits === 1 ? 'needs' : 'need'} you</span>}{spent > 0 && <span className="font-g-mono text-g-data">{formatCost(spent)}</span>}</header>
      <div ref={box} className={cn(side && 'flex')}>
        {list ? <div className="p-3">{tree()}</div> : (
          <div className="min-w-0 flex-1 overflow-x-auto bg-[radial-gradient(var(--g-line)_1px,transparent_1px)] bg-size-[16px_16px] p-5">
            <div className="relative mx-auto" style={{ width: plan.w * Math.max(0.62, side && one ? Math.min(k, (room - 256) / plan.w) : k), height: plan.h * Math.max(0.62, side && one ? Math.min(k, (room - 256) / plan.w) : k) }}>
              <div className="absolute top-0 left-0 origin-top-left transition-transform duration-(--g-duration-slow) ease-g-out" style={{ width: plan.w, height: plan.h, transform: `scale(${Math.max(0.62, side && one ? Math.min(k, (room - 256) / plan.w) : k)})` }}>
                <svg aria-hidden width={plan.w} height={plan.h} className="absolute inset-0 overflow-visible" fill="none">
                  {members.map((m) => { const a = m.reportsTo && plan.at.get(m.reportsTo), b = plan.at.get(m.agent.id); if (!a || !b) return null; const x1 = a.x + W / 2, y1 = a.y + H, x2 = b.x + W / 2, y2 = b.y, my = y1 + GY / 2 + 4, r = Math.min(8, Math.abs(x2 - x1) / 2), g = Math.sign(x2 - x1), d = x1 === x2 ? `M${x1} ${y1}V${y2}` : `M${x1} ${y1}V${my - r}Q${x1} ${my} ${x1 + r * g} ${my}H${x2 - r * g}Q${x2} ${my} ${x2} ${my + r}V${y2}`, on = !line || (line.has(m.agent.id) && line.has(m.reportsTo!)), s = m.agent.status ?? 'idle', live = STATUS[s].live; return <g key={m.agent.id} className="transition-opacity duration-(--g-duration-base)" opacity={on ? 1 : 0.2}><path d={d} className={m.action ? 'stroke-g-waiting' : line && on ? 'stroke-g-ink' : 'stroke-g-line-strong'} strokeWidth="1.5" />{live && <path d={d} className="animate-g-beads stroke-g-running" strokeWidth="4" strokeLinecap="round" strokeDasharray="0.1 13.9" />}</g>; })}
                </svg>
                {[...plan.at].map(([id, p]) => <div key={id} className={cn('absolute transition-[left,top,opacity] duration-(--g-duration-slow) ease-g-out', over && line && !line.has(id) && 'opacity-45')} style={{ left: p.x, top: p.y, width: W }}>{card(by.get(id)!)}<span className="absolute inset-x-0 -bottom-3 z-1 grid place-items-center">{fold(id)}</span></div>)}
              </div>
            </div>
          </div>
        )}
        {details}
      </div>
    </section>
  );
}
