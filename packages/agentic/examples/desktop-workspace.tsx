'use client';
import { useState } from 'react';
import { AgentTimeline } from '@/components/gr8r/agent-timeline';
import { ChatInterface } from '@/components/gr8r/chat';
import { CommandPalette } from '@/components/gr8r/command-menu';
import { ExecutionPlayback } from '@/components/gr8r/execution-playback';
import { DesktopSidebar, type LinkComponent } from '@/components/gr8r/navigation';
import { ResizablePanels } from '@/components/gr8r/resizable-panels';
import { ResponsiveToolbar } from '@/components/gr8r/toolbar';
import type { ChatMessage } from '@/lib/gr8r/types';
import { answer, flowEdges, flowNodes, longSteps, steps, writer } from '@/demos/data';

const EVENTS = flowNodes.flatMap((n, i) => [
  { at: i * 900, node: n.id, status: 'running' as const, note: 'started' },
  { at: i * 900 + 800, node: n.id, status: 'success' as const, note: 'finished' },
]);
const NAMES: Record<string, string> = {
  '#storage': 'Storage report',
  '#prices': 'Prices by region',
  '#meeting': 'Meeting notes',
};
export default function DesktopWorkspace() {
  const [run, setRun] = useState('#storage'),
    [find, setFind] = useState(false),
    [paused, setPaused] = useState(false),
    [messages, setMessages] = useState<ChatMessage[]>([
      { id: '1', role: 'user', content: 'How much did grid batteries grow last year?' },
      { id: '2', role: 'agent', content: answer },
    ]);
  const Go: LinkComponent = ({ href, onClick, ...p }) => (
    <a
      {...p}
      href={href}
      onClick={(e) => {
        e.preventDefault();
        setRun(href);
        onClick?.();
      }}
    />
  );
  return (
    <div className="flex h-full min-h-0 bg-g-bg">
      <DesktopSidebar
        className="hidden md:flex"
        current={run}
        link={Go}
        header={<span className="text-g-h6">Workspace</span>}
        groups={[
          {
            label: 'Runs',
            items: Object.entries(NAMES).map(([href, label]) => ({ href, label, icon: 'activity' as const })),
          },
        ]}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <ResponsiveToolbar
          label="Run"
          className="border-b border-g-line px-3 py-1.5"
          actions={[
            { id: 'find', label: 'Find', icon: 'search', onClick: () => setFind(true) },
            {
              id: 'pause',
              label: paused ? 'Continue' : 'Pause',
              icon: paused ? 'play' : 'pause',
              pressed: paused,
              onClick: () => setPaused(!paused),
            },
            {
              id: 'copy',
              label: 'Copy the answer',
              icon: 'copy',
              onClick: () => void navigator.clipboard?.writeText(answer),
            },
          ]}
        >
          <h1 className="min-w-0 truncate text-g-h6">{NAMES[run]}</h1>
        </ResponsiveToolbar>
        <div className="min-h-0 flex-1">
          <ResizablePanels
            label="Workspace"
            stackBelow={860}
            panels={[
              {
                id: 'steps',
                label: 'Steps',
                size: 24,
                min: 220,
                content: (
                  <div className="p-4">
                    <AgentTimeline
                      steps={
                        run === '#prices'
                          ? longSteps
                          : steps.map((s) => (paused && s.status === 'running' ? { ...s, status: 'paused' } : s))
                      }
                      density="compact"
                    />
                  </div>
                ),
              },
              {
                id: 'chat',
                label: 'Conversation',
                size: 42,
                min: 300,
                content: (
                  <ChatInterface
                    agent={writer}
                    messages={messages}
                    onSend={(t) =>
                      setMessages((all) => [
                        ...all,
                        { id: `${all.length + 1}`, role: 'user', content: t },
                        {
                          id: `${all.length + 2}`,
                          role: 'agent',
                          content: 'This is a local sample answer. Connect your own agent here.',
                        },
                      ])
                    }
                  />
                ),
              },
              {
                id: 'flow',
                label: 'Map of the run',
                size: 34,
                min: 280,
                content: (
                  <div className="p-3">
                    <ExecutionPlayback
                      key={run}
                      label="Workflow"
                      height={360}
                      nodes={flowNodes}
                      edges={flowEdges}
                      events={EVENTS}
                    />
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>
      <CommandPalette
        open={find}
        onOpenChange={setFind}
        placeholder="Open a run"
        commands={Object.entries(NAMES).map(([id, label]) => ({
          id,
          label,
          group: 'Runs',
          icon: 'activity' as const,
          onSelect: () => setRun(id),
        }))}
      />
    </div>
  );
}
