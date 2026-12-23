'use client';
import { useState } from 'react';
import { AgentBadge } from '@/components/gr8r/agent-status';
import { Avatar } from '@/components/gr8r/avatar';
import { Badge } from '@/components/gr8r/badge';
import { Button, IconButton } from '@/components/gr8r/button';
import { Card } from '@/components/gr8r/card';
import { Collapsible } from '@/components/gr8r/collapsible';
import { Combobox } from '@/components/gr8r/combobox';
import { CommandMenu } from '@/components/gr8r/command-menu';
import { Dialog, DialogClose } from '@/components/gr8r/dialog';
import { EmptyState, ErrorState } from '@/components/gr8r/empty-state';
import { ErrorBoundary } from '@/components/gr8r/error-boundary';
import { Icon } from '@/components/gr8r/icon';
import { Field, Input, Textarea } from '@/components/gr8r/input';
import { Dropdown, Menu } from '@/components/gr8r/menu';
import { Navigation } from '@/components/gr8r/navigation';
import { Pagination } from '@/components/gr8r/pagination';
import { Popover } from '@/components/gr8r/popover';
import { Progress } from '@/components/gr8r/progress';
import { Select } from '@/components/gr8r/select';
import { Skeleton } from '@/components/gr8r/skeleton';
import { Switch } from '@/components/gr8r/switch';
import { Table } from '@/components/gr8r/table';
import { Segmented, Tabs } from '@/components/gr8r/tabs';
import { toast, Toaster } from '@/components/gr8r/toast';
import { Tooltip } from '@/components/gr8r/tooltip';
import { longText, runs } from '@/demos/data';
import { bool, demo, num, pick, text } from '@/demos/kit';

function Broken(): never { throw new Error('steps is undefined'); }
export default {
  button: demo({ label: text('Run the agent'), variant: pick(['primary', 'secondary', 'accent', 'ghost', 'danger']), size: pick(['md', 'sm', 'lg']), icon: pick(['play', 'plus', 'trash', 'send']), loading: bool(), disabled: bool() }, (v) => <Button variant={v.variant} size={v.size} icon={v.icon} loading={v.loading} disabled={v.disabled}>{v.label}</Button>, { states: { Loading: { loading: true }, Disabled: { disabled: true } } }),
  'icon-button': demo({ icon: pick(['settings', 'more', 'close', 'copy']), variant: pick(['ghost', 'secondary', 'primary', 'accent', 'danger']), size: pick(['md', 'sm', 'lg']), loading: bool(), disabled: bool() }, (v) => <IconButton icon={v.icon} label="Settings" variant={v.variant} size={v.size} loading={v.loading} disabled={v.disabled} />, { states: { Loading: { loading: true }, Disabled: { disabled: true } } }),
  input: demo({ label: text('Name of the agent'), placeholder: text('For example Scout'), error: text(''), hint: text('People see it in every message'), disabled: bool() }, (v) => <Field label={v.label} hint={v.hint || undefined} error={v.error || undefined}><Input placeholder={v.placeholder} disabled={v.disabled} /></Field>, { width: 360, states: { Error: { error: 'Another agent has this name' }, Disabled: { disabled: true } } }),
  textarea: demo({ label: text('Instructions'), rows: num(3, 1, 10), disabled: bool() }, (v) => <Field label={v.label}><Textarea rows={v.rows} disabled={v.disabled} placeholder="What should the agent do, and what should it never do?" /></Field>, { width: 460, states: { Disabled: { disabled: true } } }),
  select: demo({ label: text('Model'), disabled: bool(), size: pick(['md', 'sm']) }, (v) => <Field label={v.label}><Select size={v.size} disabled={v.disabled} defaultValue="large" options={[{ value: 'large', label: 'Large', hint: 'For hard questions' }, { value: 'small', label: 'Small', hint: 'Fast and cheap' }]} /></Field>, { width: 300, states: { Disabled: { disabled: true } } }),
  combobox: demo({ label: text('Tool'), loading: bool(), disabled: bool() }, (v) => <Field label={v.label}><Combobox loading={v.loading} disabled={v.disabled} options={[{ value: 'search', label: 'Search the web', icon: 'search' }, { value: 'files', label: 'Read files', icon: 'file' }, { value: 'mail', label: 'Send mail', icon: 'mail', hint: 'Asks first' }, { value: 'sql', label: 'Query the database', icon: 'database', keywords: 'sql' }]} /></Field>, { width: 320, states: { Loading: { loading: true }, Disabled: { disabled: true } } }),
  dropdown: demo({ align: pick(['start', 'end', 'center']) }, (v) => <Dropdown align={v.align} label="Agent" trigger={<Button iconEnd="chevron-down">Actions</Button>} items={[{ label: 'Rename', icon: 'edit' }, { label: 'Copy', icon: 'copy', shortcut: 'Ctrl D' }, { separator: true }, { label: 'Delete', icon: 'trash', danger: true }]} />),
  dialog: demo({ title: text('Rename the agent'), size: pick(['md', 'sm', 'lg', 'xl']) }, (v) => <Dialog size={v.size} title={v.title} description="The old name stays in earlier messages." trigger={<Button>Rename</Button>} footer={<><DialogClose asChild><Button>Cancel</Button></DialogClose><DialogClose asChild><Button variant="primary">Save the name</Button></DialogClose></>}><Field label="Name"><Input defaultValue="Scout" /></Field></Dialog>),
  popover: demo({ side: pick(['bottom', 'top', 'right', 'left']) }, (v) => <Popover side={v.side} label="Limits" trigger={<Button icon="gauge">Limits</Button>}><p className="text-g-label">Limits of this run</p><p className="mt-1 text-g-muted">At most 20 steps and 2 dollars. The agent stops and asks when it gets there.</p></Popover>),
  tooltip: demo({ text: text('Runs again with the same input'), side: pick(['top', 'right', 'bottom', 'left']) }, (v) => <Tooltip content={v.text} side={v.side}><Button icon="refresh">Repeat</Button></Tooltip>),
  tabs: demo({ look: pick(['tabs', 'segmented']) }, (v) => v.look === 'tabs' ? <Tabs label="Run" items={[{ value: 'steps', label: 'Steps', count: 5, content: 'Five steps, three are done.' }, { value: 'tools', label: 'Tools', count: 3, content: 'Three tools were called.' }, { value: 'cost', label: 'Cost', content: 'This run cost 8 cents.' }]} /> : <Segmented label="Period" options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />, { width: 460, states: { Segmented: { look: 'segmented' } } }),
  badge: demo({ text: text('Beta'), tone: pick(['neutral', 'accent', 'success', 'waiting', 'error', 'running', 'thinking', 'idle']), variant: pick(['soft', 'outline']) }, (v) => <Badge tone={v.tone} variant={v.variant}>{v.text}</Badge>, { width: 240, states: { 'Long text': { text: longText } } }),
  avatar: demo({ name: text('Mira Solberg'), size: num(40, 20, 96) }, (v) => <Avatar name={v.name} size={v.size} />),
  card: demo({ title: text('Limits'), description: text('For every run of this agent') }, (v) => <Card title={v.title} description={v.description || undefined} actions={<Button size="sm">Change</Button>} footer="Changed two days ago"><p className="text-g-body-sm text-g-muted">At most 20 steps and 2 dollars.</p></Card>, { width: 420, states: { 'Without description': { description: '' } } }),
  table: demo({ empty: bool(), click: bool(true) }, (v) => <Card title="Runs" flush><Table caption="Runs of this week" rowKey={(r) => r.id} onRowClick={v.click ? () => {} : undefined} rows={runs.slice(0, v.empty ? 0 : 3)} columns={[{ key: 'name', label: 'Run', sort: (r) => r.name }, { key: 'status', label: 'State', render: (r) => <AgentBadge status={r.status} /> }, { key: 'cost', label: 'Cost', align: 'end', sort: (r) => r.cost, render: (r) => `$${r.cost.toFixed(2)}` }]} /></Card>, { width: 640, states: { Empty: { empty: true } } }),
  menu: demo({ label: text('Right click, or hold on a phone') }, (v) => <Menu items={[{ label: 'Open', icon: 'expand' }, { label: 'Copy link', icon: 'link' }, { separator: true }, { label: 'Stop the run', icon: 'stop', danger: true }]}><div className="grid h-32 w-72 max-w-full place-items-center rounded-g-lg border border-dashed border-g-line-strong text-g-body-sm text-g-muted">{v.label}</div></Menu>),
  toast: demo({ title: text('The report was sent'), description: text('14 people get it now'), tone: pick(['success', 'neutral', 'running', 'waiting', 'error']) }, (v) => <><Button onClick={() => toast({ title: v.title, description: v.description || undefined, tone: v.tone })}>Show a message</Button><Toaster /></>),
  progress: demo({ value: num(64, 0, 100), label: text('Reading files'), tone: pick(['accent', 'running', 'success', 'waiting', 'error']), known: bool(true) }, (v) => <Progress label={v.label} value={v.known ? v.value : undefined} tone={v.tone} />, { width: 360, states: { 'End not known': { known: false }, Done: { value: 100, tone: 'success' } } }),
  skeleton: demo({ lines: num(3, 1, 8), avatar: bool(true) }, (v) => <Skeleton lines={v.lines} avatar={v.avatar} />, { width: 420 }),
  'empty-state': demo({ title: text('No agents yet'), text: text('An agent needs a name, a task and the tools it may use.') }, (v) => <EmptyState icon="ai-agent" title={v.title} action={<Button variant="primary" icon="plus">Create an agent</Button>}>{v.text}</EmptyState>, { width: 480 }),
  'error-state': demo({ message: text('The server did not answer. Your changes are still here.'), detail: text('504 Gateway Timeout'), retrying: bool() }, (v) => <ErrorState message={v.message} detail={v.detail || undefined} retrying={v.retrying} onRetry={() => {}} />, { width: 480, states: { 'Trying again': { retrying: true } } }),
  'command-menu': demo({ placeholder: text('What do you want to do?') }, (v) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button icon="search" onClick={() => setOpen(true)}>Find an action</Button>
        <CommandMenu open={open} onOpenChange={setOpen} placeholder={v.placeholder} commands={[{ id: 'run', label: 'Run the agent', group: 'Agent', icon: 'play', onSelect: () => {} }, { id: 'stop', label: 'Stop everything', group: 'Agent', icon: 'stop', onSelect: () => {} }, { id: 'logs', label: 'Open the logs', group: 'Go to', icon: 'terminal', onSelect: () => {} }]} />
      </>
    );
  }),
  navigation: demo({ current: pick(['#runs', '#agents', '#logs']), collapsed: bool() }, (v) => <Navigation current={v.current} collapsed={v.collapsed} groups={[{ items: [{ href: '#runs', label: 'Runs', icon: 'activity', badge: <Badge>3</Badge> }, { href: '#agents', label: 'Agents', icon: 'ai-agent' }] }, { label: 'Developers', items: [{ href: '#logs', label: 'Logs', icon: 'terminal' }] }]} />, { width: 240, states: { 'Icons only': { collapsed: true } } }),
  pagination: demo({ pages: num(12, 1, 40), page: num(4, 1, 40) }, (v) => <Pagination pages={v.pages} defaultPage={Math.min(v.page, v.pages)} />, { width: 480, states: { 'First page': { page: 1 }, 'One page': { pages: 1, page: 1 } } }),
  switch: demo({ label: text('Ask before sending mail'), hint: text('The agent stops and shows you the text'), on: bool(true), disabled: bool() }, (v) => <Switch label={v.label} hint={v.hint || undefined} defaultChecked={v.on} disabled={v.disabled} />, { width: 380, states: { Off: { on: false }, Disabled: { disabled: true } } }),
  collapsible: demo({ summary: text('3 of 5 steps'), open: bool(true) }, (v) => <Collapsible defaultOpen={v.open} summary={v.summary}><p className="pt-2 text-g-body-sm text-g-muted">The plan is ready, the sources are read, and the claims are being checked.</p></Collapsible>, { width: 380, states: { Closed: { open: false } } }),
  'error-boundary': demo({ name: text('The workflow') }, (v) => <ErrorBoundary name={v.name}><Broken /></ErrorBoundary>, { width: 480 }),
  icon: demo({ name: pick(['ai-agent', 'brain', 'workflow', 'plug', 'shield-check', 'terminal']), size: num(40, 12, 96) }, (v) => <Icon name={v.name} size={v.size} label="Example" />),
};
