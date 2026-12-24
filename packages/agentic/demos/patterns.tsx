'use client';
import { useState } from 'react';
import { CompactExecutionCard } from '@/components/gr8r/agent-execution-card';
import { AgentTimeline, MobileAgentTimeline } from '@/components/gr8r/agent-timeline';
import { Button } from '@/components/gr8r/button';
import { CommandPalette } from '@/components/gr8r/command-menu';
import { BottomSheet, DialogClose, Drawer, MobileDialog } from '@/components/gr8r/dialog';
import { Field, Input, Textarea } from '@/components/gr8r/input';
import { DesktopSidebar, MobileNavigation } from '@/components/gr8r/navigation';
import { ResizablePanels } from '@/components/gr8r/resizable-panels';
import { FloatingActionButton, ResponsiveToolbar } from '@/components/gr8r/toolbar';
import { failedSteps, longText, scout, steps } from '@/demos/data';
import { bool, demo, num, pick, statuses, text } from '@/demos/kit';

export default {
  'desktop-sidebar': demo({ collapsed: bool() }, (v) => <div className="h-[420px] overflow-hidden rounded-g-lg border border-g-line"><DesktopSidebar collapsed={v.collapsed} current="#runs" header={<span className="text-g-label">Workspace</span>} footer={<span className="text-g-caption text-g-muted">3 agents work</span>} groups={[{ items: [{ href: '#runs', label: 'Runs', icon: 'activity' }, { href: '#agents', label: 'Agents', icon: 'ai-agent' }] }, { label: 'Developers', items: [{ href: '#logs', label: 'Logs', icon: 'terminal' }, { href: '#keys', label: 'Keys', icon: 'key' }] }]} /></div>, { width: 240, states: { 'Icons only': { collapsed: true } } }),
  'mobile-navigation': demo({ current: pick(['#chat', '#runs', '#agents']), more: bool(true) }, (v) => <MobileNavigation current={v.current} items={[{ href: '#chat', label: 'Chat', icon: 'message' }, { href: '#runs', label: 'Runs', icon: 'activity' }, { href: '#agents', label: 'Agents', icon: 'ai-agent' }]} more={v.more ? [{ label: 'Developers', items: [{ href: '#logs', label: 'Logs', icon: 'terminal' }] }] : undefined} />, { width: 390, states: { 'Without more': { more: false } } }),
  'command-palette': demo({ placeholder: text('Go to a page or run an action') }, (v) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open, or press Ctrl K</Button>
        <CommandPalette open={open} onOpenChange={setOpen} placeholder={v.placeholder} commands={[{ id: 'new', label: 'New run', icon: 'plus', onSelect: () => {} }, { id: 'runs', label: 'Runs', group: 'Go to', icon: 'activity', onSelect: () => {} }, { id: 'agents', label: 'Agents', group: 'Go to', icon: 'ai-agent', onSelect: () => {} }]} />
      </>
    );
  }),
  'bottom-sheet': demo({ title: text('Send the report?') }, (v) => <BottomSheet title={v.title} description="14 people get it at once." trigger={<Button>Open the sheet</Button>} footer={<><DialogClose asChild><Button size="lg">Not now</Button></DialogClose><DialogClose asChild><Button size="lg" variant="primary">Send it</Button></DialogClose></>}><p className="text-g-muted">Subject: Grid batteries, what changed</p></BottomSheet>),
  'mobile-dialog': demo({ title: text('New agent') }, (v) => <MobileDialog title={v.title} trigger={<Button>New agent</Button>} footer={<DialogClose asChild><Button variant="primary" size="lg">Create the agent</Button></DialogClose>}><div className="grid gap-4"><Field label="Name"><Input /></Field><Field label="Instructions"><Textarea rows={5} /></Field></div></MobileDialog>),
  drawer: demo({ side: pick(['right', 'left']), title: text('Details of the run') }, (v) => <Drawer side={v.side} title={v.title} trigger={<Button>Open the drawer</Button>}><p className="text-g-muted">Started at 09:30, three of five steps are done.</p></Drawer>),
  'resizable-panels': demo({ stackBelow: num(560, 300, 1000, 20) }, (v) => <div className="h-72 overflow-hidden rounded-g-lg border border-g-line"><ResizablePanels label="Workspace" stackBelow={v.stackBelow} panels={[{ id: 'steps', label: 'Steps', size: 40, min: 200, content: <div className="p-4"><AgentTimeline steps={steps} density="compact" /></div> }, { id: 'answer', label: 'Answer', size: 60, min: 220, content: <p className="p-4 text-g-body">Grid batteries grew faster than any other storage type last year.</p> }]} /></div>, { width: 820 }),
  'responsive-toolbar': demo({ labels: bool(true) }, (v) => <div className="rounded-g-lg border border-g-line p-1.5"><ResponsiveToolbar label="Run" actions={[{ id: 'run', label: 'Run', icon: 'play', onClick: () => {}, showLabel: v.labels }, { id: 'pause', label: 'Pause', icon: 'pause', onClick: () => {} }, { id: 'copy', label: 'Copy', icon: 'copy', onClick: () => {} }, { id: 'share', label: 'Share', icon: 'link', onClick: () => {} }, { id: 'logs', label: 'Logs', icon: 'terminal', onClick: () => {} }, { id: 'delete', label: 'Delete', icon: 'trash', onClick: () => {}, danger: true }]}><span className="min-w-0 truncate pl-2 text-g-label">Research run</span></ResponsiveToolbar></div>, { width: 560, states: { 'Icons only': { labels: false } } }),
  'floating-action-button': demo({ label: text('New run'), extended: bool() }, (v) => <div className="relative h-60 w-full rounded-g-lg border border-g-line"><FloatingActionButton contained icon="plus" label={v.label} extended={v.extended} /></div>, { width: 390, states: { 'With text': { extended: true } } }),
  'mobile-agent-timeline': demo({ title: text('Research grid batteries'), run: pick(['running', 'failed']) }, (v) => <MobileAgentTimeline title={v.title} steps={v.run === 'failed' ? failedSteps : steps} />, { width: 390, states: { Failed: { run: 'failed' }, 'Long title': { title: longText } } }),
  'compact-execution-card': demo({ title: text('Research grid batteries'), status: statuses() }, (v) => <CompactExecutionCard agent={scout} title={v.title} status={v.status} now="Reading page 4 of 6" duration={41200} onOpen={() => {}} onCancel={() => {}} onRetry={() => {}} />, { width: 390, states: { Failed: { status: 'error' }, Done: { status: 'success' }, 'Long title': { title: longText } } }),
};
