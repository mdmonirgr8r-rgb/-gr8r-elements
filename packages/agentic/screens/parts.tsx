'use client';
import { useState } from 'react';
import { AgentAvatar } from '@/components/gr8r/agent-avatar';
import { AgentStatus } from '@/components/gr8r/agent-status';
import { Badge } from '@/components/gr8r/badge';
import { Button } from '@/components/gr8r/button';
import { Card } from '@/components/gr8r/card';
import { CostWaterline } from '@/components/gr8r/cost-waterline';
import { GrowthRings } from '@/components/gr8r/growth-rings';
import { RhythmMap } from '@/components/gr8r/rhythm-map';
import { RunScore } from '@/components/gr8r/run-score';
import { ScoreComets } from '@/components/gr8r/score-comets';
import { SourceArc } from '@/components/gr8r/source-arc';
import { SpendReceipt } from '@/components/gr8r/spend-receipt';
import { arcClaims, arcSources, checker, coder, growthRings, planner, releaseNames, releaseScores, runCosts, scoreVoices, scout, spendRows, writer } from '@/demos/data';
import type { Agent, AgentStatus as Status } from '@/lib/gr8r/types';
import { cn, formatDuration } from '@/lib/gr8r/utils';

/* Parts that several pages of the sample product share. Each is one component with the data of the product. */
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export function WeekPulse({ title = 'The week, hour by hour', days = 5 }: { title?: string; days?: number }) {
  return <RhythmMap title={title} description="Tool calls of all agents" unit="calls" days={DAYS.slice(0, days)} values={DAYS.slice(0, days).map((_, d) => Array.from({ length: 24 }, (_, h) => Math.round(42 * Math.max(0.03, (d > 4 ? 0.3 : 0.8 + (d % 3) * 0.1) * (0.6 * Math.exp(-((h - 9) ** 2) / 5) + 0.95 * Math.exp(-((h - 15.5) ** 2) / 9))))))} />;
}
export const VersionBalance = () => <ScoreComets title="What each release changed" description="Ten tests, score from 0 to 100" releases={releaseNames} tests={releaseScores} target={70} defaultRelease={5} />;
export const LastRun = ({ title = 'Run 48' }: { title?: string }) => <RunScore title={title} description="How much storage was added in 2025?" voices={scoreVoices} defaultAt={0.52} />;
export function SpendLimit() { const [saved, setSaved] = useState(0.8); return <CostWaterline title="How much one run may cost" description="148 runs of Scout, from the cheapest to the dearest" runs={runCosts} max={2} saved={saved} onSave={setSaved} />; }
export const Reached = () => <GrowthRings title="Scout, ring by ring" unit="reports" rings={growthRings} />;
export const MonthSpend = () => <SpendReceipt title="Scout and Verity" note="1 to 12 March" groups={spendRows} footer="38 reports. $4.83 each." />;
export function Threads({ title = 'What the report rests on' }: { title?: string }) {
  return <Card title={title} actions={<Badge>34 read</Badge>}><SourceArc label={title} sources={arcSources} claims={arcClaims} /></Card>;
}
const DONE: { id: string; title: string; note: string; agent: Agent; status: Status; ms: number; cost: string; art: string }[] = [
  { id: 'a', title: 'Prices by region', note: 'A table with six regions, two sources each', agent: scout, status: 'success', ms: 254000, cost: '$0.31', art: '/library/images/waves.webp' },
  { id: 'b', title: 'Plan for the board', note: 'Four pages, one decision to make', agent: writer, status: 'success', ms: 412000, cost: '$0.44', art: '/library/images/stairs.webp' },
  { id: 'c', title: 'Import in parts', note: 'Three files changed, 42 tests passed', agent: coder, status: 'success', ms: 721000, cost: '$0.62', art: '/library/images/facade.webp' },
];
/** Work that is done, with a picture, a result and what it took. */
export function Finished({ title = 'Finished this week', columns = 3 }: { title?: string; columns?: 2 | 3 }) {
  return <section aria-label={title}><h3 className="mb-3 text-g-label">{title}</h3><ul className={cn('grid gap-3 @lg/main:grid-cols-2', columns === 3 && '@3xl/main:grid-cols-3')}>{DONE.slice(0, columns).map((d) => <li key={d.id}><a href="/preview/agents-run-detail" className="g-panel group h-full rounded-[18px] outline-none focus-visible:ring-2 focus-visible:ring-g-focus"><span className="block h-28 overflow-hidden"><img src={d.art} alt="" className="size-full object-cover transition-transform duration-500 ease-g-out group-hover:scale-105 motion-reduce:transform-none" /></span><span data-bar className="block px-2 pt-2 pb-1.5"><span className="block text-g-label">{d.title}</span><span className="mt-0.5 block text-g-caption text-g-muted">{d.note}</span><span className="mt-2.5 flex items-center gap-2 text-g-caption text-g-muted"><AgentAvatar agent={d.agent} size={20} decorative />{d.agent.name}<span className="ml-auto tabular-nums">{formatDuration(d.ms)}, {d.cost}</span></span></span></a></li>)}</ul></section>;
}
/** Answers that people gave. Each one can be taken back for a while. */
export function Answered() {
  const [back, setBack] = useState<string[]>([]), A = [{ id: 'a', agent: checker, what: 'Send the price table to Jonas', by: 'You', when: '08:52', yes: true }, { id: 'b', agent: coder, what: 'Delete the test database', by: 'You', when: '08:31', yes: false }, { id: 'c', agent: planner, what: 'Start the research with two agents', by: 'Jonas', when: 'Yesterday', yes: true }, { id: 'd', agent: scout, what: 'Read the mail of the energy team', by: 'You', when: 'Yesterday', yes: true }];
  return <Card flush title="Answered" description="The last two days"><ul className="divide-y divide-g-line">{A.map((a) => <li key={a.id} className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3"><AgentAvatar agent={a.agent} size={28} /><span className="min-w-0 flex-1 basis-44"><span className="block text-g-body-sm font-medium">{a.what}</span><span className="block text-g-caption text-g-muted">{a.by}, {a.when}</span></span>{back.includes(a.id) ? <span role="status" className="text-g-caption text-g-muted">Taken back</span> : <><AgentStatus size="sm" status={a.yes ? 'success' : 'cancelled'}>{a.yes ? 'Allowed' : 'Not allowed'}</AgentStatus><Button size="sm" variant="ghost" onClick={() => setBack([...back, a.id])}>Take back</Button></>}</li>)}</ul></Card>;
}
const LIVE = [{ agent: scout, text: 'Reads page 4 of 6', to: 0.64 }, { agent: writer, text: 'Writes section 2', to: 0.32 }];
/** What runs now, at the foot of the navigation on every page. */
export function LiveNow() {
  return <a href="/preview/agents-orchestration" className="g-plate mx-1 mb-2 block p-3 outline-none hover:bg-g-raised! focus-visible:ring-2 focus-visible:ring-g-focus"><span className="flex items-center gap-1.5 text-g-caption text-g-muted"><span aria-hidden className="size-1.5 animate-g-pulse rounded-g-full bg-g-success-bar" />Two at work</span><span className="mt-2 grid gap-2.5">{LIVE.map((l) => <span key={l.agent.id} className="flex min-w-0 items-center gap-2"><AgentAvatar agent={l.agent} size={24} decorative /><span className="min-w-0 flex-1"><span className="block truncate text-g-caption font-medium">{l.text}</span><span aria-hidden className="mt-1 block h-1 overflow-hidden rounded-g-full bg-g-line"><span className="block h-full origin-left animate-g-grow rounded-g-full bg-g-ink" style={{ width: `${l.to * 100}%` }} /></span></span></span>)}</span></a>;
}
