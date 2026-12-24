'use client';
import { useState } from 'react';
import { Button } from '@/components/gr8r/button';
import { ChatInterface } from '@/components/gr8r/chat';
import { DateRangePicker } from '@/components/gr8r/date-picker';
import { AgentActivity } from '@/components/gr8r/agent-activity';
import { ExecutionAnalytics } from '@/components/gr8r/agent-analytics';
import { MetricCard } from '@/components/gr8r/metric';
import { ProjectCard } from '@/components/gr8r/notices';
import { Input } from '@/components/gr8r/input';
import { RunningNow } from '@/components/gr8r/run-time';
import { Table } from '@/components/gr8r/table';
import { AgentStatus } from '@/components/gr8r/agent-status';
import { checker, coder, planner, scout, start, team, writer } from '@/demos/data';
import type { ChatMessage } from '@/lib/gr8r/types';
import { formatDuration } from '@/lib/gr8r/utils';
import { Finished, WeekPulse } from './parts';
import { Account, App } from './shared';

const active = [{ id: 'a', title: 'Storage report', agent: scout, status: 'running' as const, doing: 'Reading page 4 of 6', ms: 42000, progress: 0.62 }, { id: 'b', title: 'Import for large files', agent: coder, status: 'thinking' as const, doing: 'Looking for the cause', ms: 128000 }, { id: 'c', title: 'Friday mail', agent: checker, status: 'waiting' as const, doing: 'Waits for your answer', ms: 760000 }];
/** Lines divide the areas. For products with a lot of data. */
export function ShellFlat() {
  return <App at="agents-hq" variant="flat" title="Good morning, Mira" description="Three runs are on, one needs you" actions={<><DateRangePicker label="" today="2026-03-12" className="[&>p]:hidden" /><Button icon="plus">New run</Button></>} aside={<AgentActivity limit={5} events={[{ id: '1', agent: scout, action: 'kept 6 of 14 pages', at: start + 600000 }, { id: '2', agent: planner, action: 'split the work into 5 tasks', at: start + 400000 }, { id: '3', agent: writer, action: 'wrote draft 1', at: start + 200000 }]} />}><div className="grid gap-4 @lg/main:grid-cols-3"><MetricCard label="Finished runs" value={1284} change={0.14} against="last week" trend={[4, 6, 5, 8, 7, 9, 12]} /><MetricCard label="Usual time" value="3.2 s" change={-0.22} lessIsBetter against="last week" trend={[9, 8, 8, 7, 6, 6, 5]} /><MetricCard label="Cost" value="$61" change={0.09} lessIsBetter against="last week" trend={[3, 4, 4, 5, 5, 6, 6]} /></div><div className="mt-4 grid items-start gap-4 @3xl/main:grid-cols-[3fr_2fr]"><ExecutionAnalytics data={[{ label: 'Mon', success: 39, failed: 3 }, { label: 'Tue', success: 56, failed: 2 }, { label: 'Wed', success: 45, failed: 6 }, { label: 'Thu', success: 69, failed: 4 }, { label: 'Fri', success: 68, failed: 1 }]} /><RunningNow runs={active} /></div><div className="mt-5 grid gap-5"><WeekPulse /></div></App>;
}
/** The navigation is a panel of its own. For products with few areas and large content. */
export function ShellFloating() {
  const [q, setQ] = useState(''), all = [['Grid batteries 2025', 'What changed in storage last year', 0.64, 'running'], ['Price tracker', 'Battery prices in six regions', 0.2, 'running'], ['Import for large files', 'Reads 200,000 rows without a stop', 0.9, 'waiting'], ['Answers in German', 'Support for customers in Germany and Austria', 1, 'success'], ['Old drafts', 'Clean up the folder reports', 0.1, 'paused'], ['Board meeting', 'Four pages and one table', 0, 'idle']] as const, list = all.filter((p) => p.join(' ').toLowerCase().includes(q.toLowerCase()));
  return <App at="folders-overview" variant="floating" title="Projects" actions={<><Input icon="search" type="search" aria-label="Search projects" placeholder="Search projects" value={q} onChange={(e) => setQ(e.target.value)} /><Button icon="plus">New project</Button></>}><ul className="grid gap-4 @xl/main:grid-cols-2 @4xl/main:grid-cols-3">{list.map(([n, d, p, s], i) => <li key={n}><ProjectCard name={n} description={d} progress={p} status={s} agents={team.slice(i % 3, (i % 3) + 3)} href="/preview/folders-detail" className="h-full" /></li>)}</ul>{!list.length && <p role="status" className="py-16 text-center text-g-body-sm text-g-muted">No project with “{q}”</p>}<div className="mt-5 grid gap-5"><Finished /></div></App>;
}
/** The page is a panel on a quiet ground. For tools where people stay in one place for long. */
export function ShellInset() {
  const rows = [{ id: 'run_48', title: 'Storage report', agent: 'Scout', status: 'running' as const, ms: 42000, cost: 0.18 }, { id: 'run_47', title: 'Import test', agent: 'Forge', status: 'error' as const, ms: 18000, cost: 0.04 }, { id: 'run_46', title: 'Friday mail', agent: 'Verity', status: 'waiting' as const, ms: 760000, cost: 0.02 }, { id: 'run_45', title: 'Morning summary', agent: 'Quill', status: 'success' as const, ms: 61000, cost: 0.13 }, { id: 'run_44', title: 'Price check', agent: 'Scout', status: 'success' as const, ms: 24000, cost: 0.07 }];
  return <App at="agents-executions" variant="inset" flush title="Runs" description="The last 24 hours" actions={<Button size="sm" variant="secondary" icon="download">Export</Button>}><div className="min-h-0 flex-1 overflow-auto p-4 md:p-6"><Table caption="Runs of the last 24 hours" rows={rows} rowKey={(r) => r.id} onRowClick={() => {}} columns={[{ key: 'title', label: 'Run', primary: true, sort: (r) => r.title }, { key: 'status', label: 'State', render: (r) => <AgentStatus size="sm" status={r.status} />, sort: (r) => r.status }, { key: 'agent', label: 'Agent', sort: (r) => r.agent }, { key: 'ms', label: 'Time', align: 'end', render: (r) => formatDuration(r.ms), sort: (r) => r.ms }, { key: 'cost', label: 'Cost', align: 'end', render: (r) => `$${r.cost.toFixed(2)}`, sort: (r) => r.cost }]} /><div className="mt-5"><WeekPulse days={3} /></div></div></App>;
}
/** A small bar on top. For one main task, such as a conversation. */
export function ShellIsland() {
  const [m, setM] = useState<ChatMessage[]>([{ id: '1', role: 'user', content: 'Which sources disagree on the total?' }, { id: '2', role: 'agent', content: 'Two of six. The **annual outlook** says 8.9 GW, the second report says 9.2 GW. The higher number counts projects that are still being built.', status: 'success' }, { id: '3', role: 'user', content: 'And which one should the board see?' }, { id: '4', role: 'agent', content: 'The lower one, **8.9 GW**. It answers their question: how much runs today. I would put the other number in a note:\n\n- 9.2 GW with projects under construction\n- 14 projects make the difference\n- Two of them have no permit yet', status: 'success' }]);
  return <App at="ai-chat-start" variant="island" footer={<Account compact />} flush><div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col"><ChatInterface className="min-h-0 flex-1" agent={scout} messages={m} suggestions={['Which one should we use?', 'Show the project list']} placeholder="Ask about the report" onSend={(t) => setM([...m, { id: `${m.length}`, role: 'user', content: t }, { id: `${m.length}a`, role: 'agent', content: 'This is an example without a model. Connect yours in `onSend`.', status: 'success' }])} /></div></App>;
}
