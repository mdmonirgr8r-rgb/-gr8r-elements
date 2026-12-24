'use client';
import { useState } from 'react';
import { AgentCollaboration, AgentDependencies, AgentRouting } from '@/components/gr8r/agent-routing';
import { AgentGraph, AgentNetwork, AgentWorkflow, WorkflowEdge, WorkflowMinimap, WorkflowNode } from '@/components/gr8r/agent-workflow';
import { ExecutionPlayback } from '@/components/gr8r/execution-playback';
import { ConditionalFlow, ParallelExecution, SequentialExecution, WorkflowBranch } from '@/components/gr8r/workflow-patterns';
import { closesLoop, layered } from '@/lib/gr8r/graph';
import { checker, coder, flowEdges, flowNodes, longText, planner, scout, team, writer } from '@/demos/data';
import { bool, demo, num, pick, statuses, text } from '@/demos/kit';

export default {
  'agent-network': demo({ height: num(440, 240, 700, 20) }, (v) => <AgentNetwork label="Research team" height={v.height} agents={team} links={[{ from: 'planner', to: 'scout' }, { from: 'planner', to: 'checker', status: 'waiting' }, { from: 'planner', to: 'writer' }, { from: 'planner', to: 'coder', status: 'running' }, { from: 'scout', to: 'checker' }]} />, { width: 900 }),
  'agent-graph': demo({ direction: pick(['down', 'right']) }, (v) => <AgentGraph label="How the report is made" direction={v.direction} nodes={flowNodes.slice(1)} edges={flowEdges.slice(1)} height={460} />, { width: 900, states: { Sideways: { direction: 'right' } } }),
  'agent-workflow': demo({ direction: pick(['right', 'down']), view: pick(['auto', 'canvas', 'list']), edit: bool(true) }, (v) => {
    const [nodes, setNodes] = useState(flowNodes);
    const [edges, setEdges] = useState(flowEdges);
    const [selected, setSelected] = useState('docs');
    return (
      <AgentWorkflow
        label="Research workflow"
        nodes={nodes}
        edges={edges}
        direction={v.direction}
        view={v.view}
        selected={selected}
        onSelect={setSelected}
        canConnect={(from, to) => !closesLoop(edges, from, to)}
        onConnect={v.edit ? (from, to) => setEdges((all) => [...all, { from, to }]) : undefined}
        onDisconnect={v.edit ? (from, to) => setEdges((all) => all.filter((e) => e.from !== from || e.to !== to)) : undefined}
        onMove={v.edit ? (id, p) => setNodes((all) => all.map((n) => (n.id === id ? { ...n, ...p } : n))) : undefined}
      />
    );
  }, { width: 1100, states: { 'Read only': { edit: false }, 'As a list': { view: 'list' } } }),
  'workflow-node': demo({ title: text('Read our documents'), detail: text('Scout, 4 of 6'), status: statuses(), selected: bool() }, (v) => <WorkflowNode node={{ id: 'n', title: v.title, detail: v.detail || undefined, status: v.status, agent: scout }} selected={v.selected} />, { states: { Selected: { selected: true }, Waiting: { status: 'waiting' }, Failed: { status: 'error' }, 'Long title': { title: longText, detail: '' } } }),
  'workflow-edge': demo({ status: statuses(), selected: bool() }, (v) => <svg width="260" height="120" viewBox="0 0 260 120" role="img" aria-label="A line between two steps"><WorkflowEdge from={{ x: 0, y: 10 }} to={{ x: 220, y: 80 }} width={40} height={30} status={v.status} selected={v.selected} /></svg>, { states: { Open: { status: 'idle' }, Done: { status: 'success' }, Failed: { status: 'error' }, Cancelled: { status: 'cancelled' }, Selected: { selected: true } } }),
  'workflow-branch': demo({ taken: pick(['yes', 'no', 'open']), question: text('Do the sources agree?') }, (v) => <WorkflowBranch question={v.question} branches={[{ id: 'a', when: 'Yes, within 5%', then: 'Quill writes the report', state: v.taken === 'yes' ? 'taken' : v.taken === 'open' ? 'open' : 'skipped' }, { id: 'b', when: 'No', then: 'Verity asks for a third source, then checks again', state: v.taken === 'no' ? 'taken' : v.taken === 'open' ? 'open' : 'skipped' }]} />, { width: 640, states: { 'Other way': { taken: 'no' }, 'Not decided': { taken: 'open' } } }),
  'conditional-flow': demo({ match: pick(['all', 'any']), known: bool(true), amount: num(420, 0, 1000, 20) }, (v) => <ConditionalFlow match={v.match} rules={[{ id: 'r1', field: 'order.amount', test: 'is less than', value: '500', actual: v.known ? String(v.amount) : undefined, result: v.known ? v.amount < 500 : undefined }, { id: 'r2', field: 'customer.verified', test: 'is', value: 'true', actual: v.known ? 'true' : undefined, result: v.known ? true : undefined }]} then="Refund at once" otherwise="Ask a person first" />, { width: 560, states: { 'Not true': { amount: 800 }, 'Not checked yet': { known: false } } }),
  'parallel-execution': demo({ wait: pick(['all', 'any']), last: statuses('running') }, (v) => <ParallelExecution wait={v.wait} start="Atlas splits the work" end="Quill starts writing" lanes={[{ id: 'a', title: 'Search the web', status: 'success', detail: '14 pages', agent: scout, duration: 8400 }, { id: 'b', title: 'Load the figures', status: 'success', detail: '42 rows', agent: coder, duration: 3100 }, { id: 'c', title: 'Read our documents', status: v.last, detail: '4 of 6', agent: scout }]} />, { width: 860, states: { 'All done': { last: 'success' }, 'One failed': { last: 'error' }, 'First is enough': { wait: 'any' } } }),
  'sequential-execution': demo({ second: statuses('running') }, (v) => <SequentialExecution steps={[{ id: 'a', title: 'Plan', status: 'success', agent: planner, duration: 2100 }, { id: 'b', title: 'Read', status: v.second, detail: '4 of 6', agent: scout }, { id: 'c', title: 'Check', status: 'idle', agent: checker }, { id: 'd', title: 'Write', status: 'idle', agent: writer }]} />, { width: 980, states: { Waiting: { second: 'waiting' }, Failed: { second: 'error' } } }),
  'agent-routing': demo({ request: text('Is the total in the storage report right?'), chosen: pick(['checker', 'scout', 'none']) }, (v) => <AgentRouting request={v.request} chosen={v.chosen === 'none' ? undefined : v.chosen} candidates={[{ agent: checker, score: 0.91, reason: 'Checks claims against sources' }, { agent: scout, score: 0.44, reason: 'Could search again' }, { agent: writer, score: 0.08 }]} />, { width: 520, states: { 'Still choosing': { chosen: 'none' }, 'Long request': { request: longText } } }),
  'agent-dependencies': demo({ sources: statuses('running') }, (v) => <AgentDependencies items={[{ id: 'a', title: 'Read the sources', status: v.sources }, { id: 'b', title: 'Check the claims', status: 'idle', needs: ['a'] }, { id: 'c', title: 'Load the figures', status: 'success' }, { id: 'd', title: 'Write the report', status: 'idle', needs: ['b', 'c'] }]} />, { width: 520, states: { Blocked: { sources: 'error' }, 'Free to go on': { sources: 'success' } } }),
  'agent-collaboration': demo({ goal: text('Report on grid batteries, ready on Friday') }, (v) => <AgentCollaboration goal={v.goal} members={[{ agent: planner, part: 'Splits the work and keeps the order' }, { agent: scout, part: 'Finds and reads sources' }, { agent: checker, part: 'Checks every number twice' }, { agent: writer, part: 'Writes four pages' }]} shared={['Sources', 'Open questions', 'Draft 2']} />, { width: 720, states: { 'Long goal': { goal: longText } } }),
  'execution-playback': demo({ height: num(320, 220, 600, 20) }, (v) => <ExecutionPlayback label="Yesterday's run" height={v.height} nodes={flowNodes.map((n) => ({ ...n, detail: undefined }))} edges={flowEdges} events={[{ at: 0, node: 'brief', status: 'running', note: 'opened the brief' }, { at: 600, node: 'brief', status: 'success' }, { at: 700, node: 'plan', status: 'thinking', note: 'splitting the work' }, { at: 2200, node: 'plan', status: 'success' }, { at: 2300, node: 'search', status: 'running', note: 'searching' }, { at: 2300, node: 'docs', status: 'running', note: 'reading 6 documents' }, { at: 4600, node: 'search', status: 'success', note: '14 pages found' }, { at: 5800, node: 'docs', status: 'success' }, { at: 5900, node: 'check', status: 'running', note: 'comparing totals' }, { at: 7800, node: 'check', status: 'success' }, { at: 7900, node: 'write', status: 'streaming', note: 'writing' }, { at: 9800, node: 'write', status: 'success' }, { at: 9900, node: 'approve', status: 'waiting', note: 'waits for you' }]} />, { width: 1000 }),
  'workflow-minimap': demo({ x: num(120, -200, 900, 20), y: num(20, -200, 400, 20) }, (v) => {
    const [view, setView] = useState({ x: v.x, y: v.y, width: 520, height: 300 });
    return <WorkflowMinimap positions={layered(flowNodes, flowEdges)} statuses={new Map(flowNodes.map((n) => [n.id, n.status]))} view={view} onMove={(p) => setView({ ...view, x: p.x - view.width / 2, y: p.y - view.height / 2 })} width={280} height={160} />;
  }),
};
