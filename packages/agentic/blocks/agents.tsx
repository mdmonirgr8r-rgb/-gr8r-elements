'use client';
import { useEffect, useState } from 'react';
import { AgentAvatar } from '@/components/gr8r/agent-avatar';
import { AgentFleet, AgentMonitor } from '@/components/gr8r/agent-boards';
import { AgentSequence } from '@/components/gr8r/agent-maps';
import { AgentProfile } from '@/components/gr8r/agent-profile';
import { AgentSteering } from '@/components/gr8r/agent-records';
import { AgentStatus } from '@/components/gr8r/agent-status';
import { AgentLanes, AgentTimeSplit } from '@/components/gr8r/agent-time';
import { AgentTimeline } from '@/components/gr8r/agent-timeline';
import { BreakdownChart, CompactBreakdown, TrendChart } from '@/components/gr8r/analytics-more';
import { Avatar } from '@/components/gr8r/avatar';
import { Button, IconButton } from '@/components/gr8r/button';
import { Card } from '@/components/gr8r/card';
import { AgentMessage, UserMessage } from '@/components/gr8r/chat';
import { BlockedOnYou } from '@/components/gr8r/human-gates';
import { DesktopSidebar } from '@/components/gr8r/navigation';
import { Progress } from '@/components/gr8r/progress';
import { PromptInput, PromptSuggestions } from '@/components/gr8r/prompt-input';
import { RunControls, RunTransit, WorkflowRunTimeline } from '@/components/gr8r/run-time';
import { Switch } from '@/components/gr8r/switch';
import { Segmented } from '@/components/gr8r/tabs';
import { ComputerUse } from '@/components/gr8r/tool-access';
import { ToolInput, ToolOutput } from '@/components/gr8r/tool-call';
import { TreeView } from '@/components/gr8r/tree-view';
import { checker, coder, planner, runs, scout, searchCall, steps, team, writer } from '@/demos/data';
import { cn } from '@/lib/gr8r/utils';
import { Account, Brand } from '@/screens/shared';
const box = 'h-[560px] w-full max-w-[280px] overflow-hidden rounded-g-lg border border-g-line bg-g-surface [&>*]:h-full [&>*]:w-full';
export function AgentOpsSidebar() {
  return <div className={box}><DesktopSidebar current="#runs" header={<Brand name="Operations" />} footer={<Account />} groups={[{ items: [{ href: '#runs', label: 'Runs', icon: 'activity', badge: 4 }, { href: '#queue', label: 'Queue', icon: 'list', badge: 12 }, { href: '#failed', label: 'Failed', icon: 'alert-triangle', badge: 2 }] }, { label: 'Agents', items: team.map((a) => ({ href: `#${a.id}`, label: a.name, icon: a.icon })) }]} /></div>;
}
export function AutomationSidebar() {
  return <div className={box}><div className="flex flex-col"><header className="flex items-center justify-between border-b border-g-line px-4 py-3"><h3 className="text-g-h6">Automations</h3><IconButton size="sm" variant="ghost" icon="plus" label="New automation" /></header><div className="min-h-0 flex-1 overflow-y-auto">{[['When a file arrives', 'Read it and name it', true], ['Every weekday at 07:30', 'Morning summary', true], ['When a run fails', 'Look for the cause', true], ['On the 1st', 'Price report', false]].map(([w, t, on]) => <div key={String(w)} className="border-b border-g-line px-4 py-3"><Switch label={t as string} hint={w as string} defaultChecked={!!on} /></div>)}</div><p className="border-t border-g-line p-4 text-g-caption text-g-muted">3 on, 41 runs today</p></div></div>;
}
export function PlatformSidebar() {
  return <div className={box}><DesktopSidebar current="#models" header={<Brand name="Platform" />} footer={<div className="p-2"><CompactBreakdown title="Tokens today" parts={[{ id: 'a', label: 'Read', value: 182000 }, { id: 'b', label: 'Written', value: 31000 }]} /></div>} groups={[{ label: 'Build', items: [{ href: '#models', label: 'Models', icon: 'cpu' }, { href: '#tools', label: 'Tools', icon: 'wrench' }, { href: '#prompts', label: 'Prompts', icon: 'file-text' }, { href: '#evals', label: 'Evals', icon: 'unit-test' }] }, { label: 'Run', items: [{ href: '#logs', label: 'Logs', icon: 'terminal' }, { href: '#keys', label: 'Keys', icon: 'key' }, { href: '#limits', label: 'Limits', icon: 'gauge' }] }]} /></div>;
}
export function ResearchSidebar() {
  return <div className={box}><div className="flex flex-col overflow-y-auto p-3"><h3 className="px-1.5 pt-1 pb-3 text-g-h6">Storage report</h3><TreeView label="Research" defaultOpen={['q', 's']} items={[{ id: 'q', label: 'Questions', icon: 'compass', children: [{ id: 'q1', label: 'How much was built', meta: 'done' }, { id: 'q2', label: 'Which technology', meta: '11 / 24' }, { id: 'q3', label: 'What it cost' }] }, { id: 's', label: 'Sources', icon: 'bookmark', children: [{ id: 's1', label: 'Annual outlook', icon: 'file-text' }, { id: 's2', label: 'In practice', icon: 'file-text' }, { id: 's3', label: 'prices.csv', icon: 'table' }] }, { id: 'n', label: 'Notes', icon: 'edit', meta: '6' }]} /><div className="mt-auto px-1.5 pt-6 pb-2"><Progress label="Pages read" value={29} max={42} valueText="29 of 42" size="sm" /></div></div></div>;
}
export function SupportSidebar() {
  const [at, setAt] = useState('a');
  return <div className={box}><div className="flex flex-col"><div className="border-b border-g-line p-3"><Segmented label="Show" className="w-full" size="sm" options={[{ value: 'open', label: 'Open 3' }, { value: 'all', label: 'All' }]} /></div><ul className="flex-1 overflow-y-auto">{[['a', 'Anna Reuter', 'Where is my invoice?', 'waiting', '2 min'], ['b', 'Lars Holm', 'Change our address', 'running', '4 min'], ['c', 'Lea Brandt', 'The file does not open', 'error', '11 min']].map(([id, n, t, s, w]) => <li key={id}><button type="button" aria-current={at === id || undefined} onClick={() => setAt(id)} className={cn('flex w-full cursor-pointer gap-3 border-b border-g-line px-3 py-3 text-left outline-none hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset', at === id && 'bg-g-hover')}><Avatar name={n} size={32} /><span className="min-w-0 flex-1"><span className="flex justify-between text-g-label">{n}<span className="text-g-caption font-normal text-g-muted">{w}</span></span><span className="block truncate text-g-body-sm text-g-muted">{t}</span><AgentStatus size="sm" status={s as 'waiting'} className="mt-1">{{ waiting: 'Needs you', running: 'Echo answers', error: 'Could not help' }[s]}</AgentStatus></span></button></li>)}</ul></div></div>;
}
/** One agent at a glance. */
export function AgentOverview() {
  return <section className="@container"><div className="grid items-start gap-4 @3xl:grid-cols-[2fr_3fr]"><AgentProfile agent={scout} stats={[{ label: 'Runs', value: '1,284' }, { label: 'Finished', value: '96%' }, { label: 'Usual time', value: '42 s' }]} actions={<Button size="sm" icon="play">Start a run</Button>} /><div className="grid gap-4"><TrendChart title="Finished runs" labels={Array.from({ length: 14 }, (_, i) => `${i + 1} Mar`)} values={[42, 44, 41, 47, 49, 46, 52, 51, 71, 55, 57, 54, 60, 61]} /><AgentTimeSplit parts={[{ label: 'Model answers', ms: 98000 }, { label: 'Tools', ms: 46000 }, { label: 'Waiting for you', ms: 31000 }]} /></div></div></section>;
}
export function RunInspector() {
  const [at, setAt] = useState('s2'), s = steps.find((x) => x.id === at);
  return <Card flush title="Run 48" actions={<RunControls status="running" step={3} steps={5} onPause={() => {}} onResume={() => {}} onStop={() => {}} className="border-0 bg-transparent p-0" />}><div className="grid @2xl:grid-cols-[260px_minmax(0,1fr)]"><div className="border-b border-g-line p-4 @2xl:border-r @2xl:border-b-0"><AgentTimeline density="compact" steps={steps} selected={at} onSelect={(x) => setAt(x.id)} /></div><div className="grid min-w-0 content-start gap-4 p-4"><h4 className="text-g-h6">{s?.title}</h4><ToolInput value={searchCall.input} /><ToolOutput value={searchCall.output} /></div></div></Card>;
}
export function WorkflowMonitor() {
  return <section className="grid gap-4"><RunTransit name="Weekly report" stops={[{ id: 'a', label: 'Brief', status: 'success', at: '16:00' }, { id: 'b', label: 'Sources', status: 'success', at: '16:04' }, { id: 'c', label: 'Check', status: 'running', at: '16:11', note: '2 m late' }, { id: 'd', label: 'Write', status: 'idle', at: '16:14' }, { id: 'e', label: 'You', status: 'idle', at: '16:22' }]} /><WorkflowRunTimeline runs={[48, 47, 46].map((n, i) => { const a = 4000, b = a + (i === 1 ? 29000 : 14000), c = b + 9000; return { id: `${n}`, label: `Run ${n}`, steps: [{ id: `${n}a`, label: 'Plan', from: 0, to: a, status: 'success' as const }, { id: `${n}b`, label: 'Read', from: a, to: b, status: i === 1 ? 'warning' as const : 'success' as const }, { id: `${n}c`, label: 'Write', from: b, to: c, status: i ? 'success' as const : 'running' as const }] }; })} /></section>;
}
export function RevenueChat() {
  const [asked, setAsked] = useState('Which region grew the most?'), south = asked.includes('region');
  return <Card flush className="mx-auto max-w-2xl"><div className="grid gap-5 p-5"><UserMessage>{asked}</UserMessage><AgentMessage agent={{ ...planner, name: 'Ledger', icon: 'line-chart' }}>{south ? 'The **South**, by 35%. Two large customers started in February.' : 'The West lost 5%. One contract ended in January and was not renewed.'}</AgentMessage><BreakdownChart title={south ? 'Growth by region' : 'The West by month'} good="up" format={(n) => `$${n}K`} parts={south ? [{ id: 'n', label: 'North', value: 182, before: 160 }, { id: 'w', label: 'West', value: 141, before: 148 }, { id: 's', label: 'South', value: 96, before: 71 }] : [{ id: 'j', label: 'January', value: 43, before: 50 }, { id: 'f', label: 'February', value: 48, before: 49 }, { id: 'm', label: 'March', value: 50, before: 49 }]} /><PromptSuggestions onPick={setAsked} items={['Why did the West shrink?', 'Which region grew the most?'].filter((x) => x !== asked)} /></div><div className="border-t border-g-line p-3"><PromptInput onSend={setAsked} placeholder="Ask about your revenue" /></div></Card>;
}
export function AgentGallery() {
  const [at, setAt] = useState('');
  return <section className="@container"><h3 className="mb-4 text-g-h4">Choose who joins your team</h3><ul className="grid gap-4 @lg:grid-cols-2 @3xl:grid-cols-3">{team.map((a) => <li key={a.id} className={cn('flex flex-col rounded-g-lg border bg-g-surface p-5', at === a.id ? 'border-g-accent' : 'border-g-line')}><AgentAvatar agent={a} size={52} decorative /><p className="mt-4 text-g-h5">{a.name}</p><p className="mt-1 flex-1 text-g-body-sm text-g-muted">{a.description ?? a.role}</p><Button className="mt-5" variant={at === a.id ? 'primary' : 'secondary'} aria-pressed={at === a.id} icon={at === a.id ? 'check' : 'plus'} onClick={() => setAt(at === a.id ? '' : a.id)}>{at === a.id ? 'In your team' : 'Add to the team'}</Button></li>)}</ul></section>;
}
/** A control room for many agents. */
export function MissionControl() {
  return <section className="@container grid gap-4"><div className="grid items-start gap-4 @3xl:grid-cols-[3fr_2fr]"><AgentFleet units={Array.from({ length: 72 }, (_, i) => ({ id: `u${i}`, name: `Agent ${i + 1}`, group: ['Research', 'Support', 'Code'][i % 3], status: i % 29 === 4 ? 'error' as const : i % 11 === 3 ? 'waiting' as const : i % 5 === 0 ? 'idle' as const : 'running' as const, load: 0.3 + ((i * 37) % 70) / 100 }))} /><BlockedOnYou onAnswer={() => {}} items={[{ id: 'a', agent: checker, question: 'Send the report to 14 people?', waited: 760000, holds: 'two other steps', answers: ['Send it', 'Not yet'] }]} /></div><AgentMonitor rows={[{ agent: scout, status: 'running', doing: 'Reading page 4 of 6', pulse: [2, 4, 3, 7, 6, 9, 8, 11], rate: '11 / min' }, { agent: coder, status: 'thinking', doing: 'Looking for the cause', pulse: [5, 4, 6, 2, 1, 3, 2, 2], rate: '2 / min' }]} onStop={() => {}} /></section>;
}
export function MissionTimeline() {
  return <section className="grid gap-4"><AgentLanes now={34000} lanes={[{ agent: planner, work: [{ id: 'p', label: 'Plan', from: 0, to: 6000 }] }, { agent: scout, work: [{ id: 's1', label: 'Search', from: 6000, to: 15000 }, { id: 's2', label: 'Read sources', from: 16000, to: 34000, status: 'running' }] }, { agent: coder, work: [{ id: 'f', label: 'Load figures', from: 7000, to: 22000 }] }, { agent: checker, work: [{ id: 'v', label: 'Check', from: 24000, to: 34000, status: 'waiting' }] }]} /><AgentSequence agents={[planner, scout, checker, writer]} messages={[{ id: '1', from: 'planner', to: 'scout', label: 'Find sources' }, { id: '2', from: 'scout', to: 'planner', label: '6 kept', reply: true }, { id: '3', from: 'planner', to: 'checker', label: 'Check 24 claims' }]} /></section>;
}
/** Watch an agent work, and talk to it at the same time. */
export function LiveSession() {
  const [p, setP] = useState(false), [n, setN] = useState(1);
  useEffect(() => { if (p) return; const t = setInterval(() => setN((x) => (x + 1) % 4), 2200); return () => clearInterval(t); }, [p]);
  return <section className="@container"><div className="grid items-start gap-4 @3xl:grid-cols-[3fr_2fr]"><ComputerUse agent={scout} status={p ? 'paused' : 'running'} title="example.com/projects" current={n} onTakeOver={() => setP(true)} actions={[{ id: 'a', label: 'Looks', kind: 'look' }, { id: 'b', label: 'Types “storage”', kind: 'type', x: 30, y: 16 }, { id: 'c', label: 'Clicks Search', kind: 'click', x: 74, y: 16 }, { id: 'd', label: 'Opens a project', kind: 'click', x: 40, y: 44 }]} screen={<div className="grid h-full content-start gap-3 bg-g-surface p-[5%]"><div className="flex gap-2"><span className="flex h-8 flex-1 items-center rounded-g-sm border border-g-line-strong px-2.5 text-g-caption">{n > 0 && 'storage'}</span><span className="grid h-8 w-20 place-items-center rounded-g-sm bg-g-inverse text-g-caption text-g-on-inverse">Search</span></div>{n > 1 && ['Project North, 120 MW', 'Harbor storage, 80 MW'].map((t) => <div key={t} className="rounded-g-sm border border-g-line p-2.5 text-g-caption">{t}</div>)}</div>} /><AgentSteering agent={scout} status={p ? 'paused' : 'running'} doing={p ? 'You have the mouse' : 'Looks for projects'} onPause={() => setP(!p)} quick={['Only from 2025', 'Finish now']} /></div></section>;
}
