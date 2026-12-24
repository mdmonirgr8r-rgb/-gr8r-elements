'use client';
import { useState } from 'react';
import { AgentAvatar } from '@/components/gr8r/agent-avatar';
import { Card } from '@/components/gr8r/card';
import { SERIES } from '@/components/gr8r/chart';
import { StatusGlyph } from '@/components/gr8r/agent-status';
import { TimeTrack } from '@/components/gr8r/time-track';
import { STATUS, TONE, type Agent, type AgentStatus as Status } from '@/lib/gr8r/types';
import { cn, formatDuration } from '@/lib/gr8r/utils';

export interface Work { id: string; label: string; from: number; to: number; status?: Status }
export interface AgentLanesProps { lanes: readonly { agent: Agent; work: readonly Work[] }[]; /** Milliseconds since the start. */ now?: number; onSelect?: (id: string) => void; className?: string }
/** Who worked when. Work at the same time stands above each other, and waiting is the empty part. */
export function AgentLanes({ lanes, now, onSelect, className }: AgentLanesProps) {
  return <Card title="Lanes" className={className}><TimeTrack label="Work of each agent over time" mark={now === undefined ? undefined : { at: now, label: 'Now' }} onSelect={onSelect && ((_, b) => onSelect(b))} rows={lanes.map((l) => ({ id: l.agent.id, name: l.agent.name, label: <span className="flex items-center gap-2"><AgentAvatar agent={l.agent} size={20} decorative />{l.agent.name}</span>, bars: l.work.map((w) => ({ id: w.id, from: w.from, to: w.to, label: w.label, tone: STATUS[w.status ?? 'success'].tone })) }))} /></Card>;
}
export interface AgentTimingProps { steps: readonly { id: string; label: string; from: number; to: number; status?: Status; depth?: number }[]; className?: string }
/** How long each step took, and which one the others waited for. */
export function AgentTiming({ steps, className }: AgentTimingProps) {
  const max = steps.reduce((a, s) => (s.to - s.from > a.to - a.from ? s : a), steps[0]), end = Math.max(...steps.map((s) => s.to));
  return <Card title={`${formatDuration(end)} in all`} description={max && `${max.label} took the longest, ${formatDuration(max.to - max.from)}`} className={className}><TimeTrack dense labelWidth={180} label="Time of each step" rows={steps.map((s) => ({ id: s.id, label: s.label, depth: s.depth, value: formatDuration(s.to - s.from), bars: [{ id: s.id, from: s.from, to: s.to, tone: STATUS[s.status ?? 'success'].tone, strong: s === max }] }))} /></Card>;
}
export interface AgentTimeSplitProps { parts: readonly { label: string; ms: number }[]; title?: string; className?: string }
/** What the time of a run was spent on. */
export function AgentTimeSplit({ parts, title = 'Where the time went', className }: AgentTimeSplitProps) {
  const [on, setOn] = useState(-1), all = parts.reduce((a, p) => a + p.ms, 0) || 1;
  return <Card title={title} actions={<span className="text-g-label tabular-nums">{formatDuration(all)}</span>} className={className}><div aria-hidden className="flex h-8 gap-0.5 overflow-hidden rounded-g-sm">{parts.map((p, i) => <span key={p.label} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(-1)} className={cn('h-full transition-opacity duration-(--g-duration-fast)', SERIES.bg[i % 6], on >= 0 && on !== i && 'opacity-30')} style={{ width: `${(p.ms / all) * 100}%` }} />)}</div><ul className="mt-3 grid gap-x-8 gap-y-1.5 @sm:grid-cols-2">{parts.map((p, i) => <li key={p.label} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(-1)} className={cn('flex items-center gap-2 text-g-body-sm transition-opacity duration-(--g-duration-fast)', on >= 0 && on !== i && 'opacity-50')}><span aria-hidden className={cn('size-2.5 rounded-[3px]', SERIES.bg[i % 6])} /><span className="min-w-0 flex-1 truncate">{p.label}</span><span className="text-g-muted tabular-nums">{formatDuration(p.ms)}</span><span className="w-9 text-right font-medium tabular-nums">{Math.round((p.ms / all) * 100)}%</span></li>)}</ul></Card>;
}
export interface Flame { id: string; label: string; ms: number; status?: Status; children?: readonly Flame[] }
export interface AgentFlameGraphProps { root: Flame; className?: string }
/** What called what, and how long each took. Press a part to make it the whole width. */
export function AgentFlameGraph({ root, className }: AgentFlameGraphProps) {
  const [path, setPath] = useState<readonly string[]>([]), find = (n: Flame, id: string): Flame | undefined => (n.id === id ? n : n.children?.map((c) => find(c, id)).find(Boolean)), top = path.length ? find(root, path[path.length - 1])! : root;
  const draw = (n: Flame, total: number, depth: number): React.ReactNode => <li key={n.id} className="min-w-0" style={{ width: depth ? `${(n.ms / total) * 100}%` : '100%' }}><button type="button" title={`${n.label}, ${formatDuration(n.ms)}`} aria-label={`${n.label}, ${formatDuration(n.ms)}`} onClick={() => setPath(n === top ? path.slice(0, -1) : [...path, n.id])} className={cn('mb-0.5 flex h-7 w-full cursor-pointer items-center justify-between gap-2 overflow-hidden rounded-[3px] px-1.5 text-left text-g-data whitespace-nowrap outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-g-focus pointer-coarse:h-10', TONE[STATUS[n.status ?? 'running'].tone].soft, TONE[STATUS[n.status ?? 'running'].tone].text)}><span className="truncate">{n.label}</span>{n.ms / top.ms > 0.2 && <span className="tabular-nums opacity-80">{formatDuration(n.ms)}</span>}</button>{n.children && <ul className="flex gap-px">{n.children.map((c) => draw(c, n.ms, depth + 1))}</ul>}</li>;
  return <Card title="Flame graph" description={path.length ? `Inside ${top.label}` : 'The whole run'} className={className} actions={path.length > 0 && <button type="button" onClick={() => setPath([])} className="cursor-pointer rounded-g-sm px-2 py-1 text-g-caption font-medium outline-none hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus pointer-coarse:py-3">Show the whole run</button>}><ul key={top.id} className="animate-g-in">{draw(top, top.ms, 0)}</ul></Card>;
}
export interface RoadmapItem { id: string; title: string; from: number; to: number; status: Status; group: string }
export interface AgentRoadmapProps { /** Names of the periods, for example weeks. */ periods: readonly string[]; items: readonly RoadmapItem[]; /** Number of the period that is on, from 0. Parts of one are allowed. */ now?: number; onSelect?: (id: string) => void; className?: string }
/** What agents will work on over weeks. */
export function AgentRoadmap({ periods, items, now, onSelect, className }: AgentRoadmapProps) {
  return <Card title="Roadmap" className={className}><TimeTrack label="Plan by period" end={periods.length} axis={periods.map((label, at) => ({ at, label }))} format={(n) => periods[Math.min(periods.length - 1, Math.floor(n))]} mark={now === undefined ? undefined : { at: now, label: 'Today' }} onSelect={onSelect && ((_, b) => onSelect(b))} rows={[...new Set(items.map((i) => i.group))].map((g) => ({ id: g, label: g, bars: items.filter((i) => i.group === g).map((i) => ({ id: i.id, from: i.from, to: i.to, label: i.title, tone: STATUS[i.status].tone, ghost: i.status === 'idle' })) }))} /></Card>;
}
export interface AgentSwimlaneCardProps { title: string; phases: readonly string[]; lanes: readonly { agent: Agent; /** One state for each phase. Leave out what the agent has no part in. */ states: readonly (Status | undefined)[] }[]; className?: string }
/** A small table of who does what in which phase. */
export function AgentSwimlaneCard({ title, phases, lanes, className }: AgentSwimlaneCardProps) {
  return <Card title={title} flush className={className}><div className="overflow-x-auto" tabIndex={0} role="region" aria-label={title}><table className="w-full border-collapse text-g-caption"><thead><tr><td />{phases.map((p) => <th key={p} scope="col" className="px-2 pt-3 pb-2 font-normal text-g-muted">{p}</th>)}</tr></thead><tbody>{lanes.map((l) => <tr key={l.agent.id} className="border-t border-g-line"><th scope="row" className="w-32 px-4 py-2.5 text-left font-medium"><span className="flex items-center gap-2"><AgentAvatar agent={l.agent} size={22} decorative />{l.agent.name}</span></th>{phases.map((p, i) => { const s = l.states[i], before = i > 0 && l.states[i - 1]; return <td key={p} className="relative min-w-16 px-2 text-center">{s && before && <span aria-hidden className="absolute top-1/2 right-1/2 h-px w-full bg-g-line-strong" />}{s ? <StatusGlyph status={s} label={STATUS[s].label} className="relative ring-4 ring-g-surface" /> : <span className="sr-only">No part</span>}</td>; })}</tr>)}</tbody></table></div></Card>;
}
