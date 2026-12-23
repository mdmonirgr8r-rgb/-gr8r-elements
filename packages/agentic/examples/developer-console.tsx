'use client';
import { useState } from 'react';
import { ApiRequestViewer, ApiResponseViewer } from '@/components/gr8r/api-viewer';
import { AgentBadge } from '@/components/gr8r/agent-status';
import { EventInspector } from '@/components/gr8r/event-inspector';
import { ExecutionTrace } from '@/components/gr8r/execution-trace';
import { LogViewer } from '@/components/gr8r/log-viewer';
import { Tabs } from '@/components/gr8r/tabs';
import { Terminal } from '@/components/gr8r/terminal';
import { events, logs, spans } from '@/demos/data';

export default function DeveloperConsole() {
  const [span, setSpan] = useState(''),
    part = spans.find((s) => s.id === span);
  return (
    <div className="mx-auto grid max-w-7xl gap-4 p-4 lg:p-8">
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="font-g-mono text-g-h4 font-medium">run_4821</h1>
        <AgentBadge status="error">Failed at verity.check</AgentBadge>
        {part && (
          <p role="status" className="text-g-body-sm text-g-muted">
            Chosen: {part.name}
          </p>
        )}
      </header>
      <ExecutionTrace title="Trace" spans={spans} onSelect={(s) => setSpan(s.id)} />
      <Tabs
        label="Details"
        items={[
          {
            value: 'events',
            label: 'Events',
            icon: 'activity',
            count: events.length,
            content: <EventInspector events={events} />,
          },
          {
            value: 'logs',
            label: 'Logs',
            icon: 'list',
            count: logs.length,
            content: <LogViewer entries={logs} height={360} />,
          },
          {
            value: 'request',
            label: 'Request',
            icon: 'globe',
            content: (
              <div className="grid items-start gap-4 lg:grid-cols-2">
                <ApiRequestViewer
                  method="POST"
                  url="https://api.example.com/v1/checks"
                  headers={{ 'Content-Type': 'application/json', Authorization: 'Bearer never-shown' }}
                  body={{ run: 'run_4821', claims: 14 }}
                />
                <ApiResponseViewer
                  status={502}
                  statusText="Bad gateway"
                  duration={4000}
                  body={{ error: 'The check service did not answer in time', retry: true }}
                />
              </div>
            ),
          },
          {
            value: 'terminal',
            label: 'Terminal',
            icon: 'terminal',
            content: (
              <Terminal
                title="Worker"
                status="error"
                exitCode={1}
                lines={[
                  { kind: 'command', text: 'agent check --run run_4821' },
                  { text: 'Checking 14 claims' },
                  { text: '9 of 14 are fine' },
                  { kind: 'error', text: 'Error: the check service did not answer in 4 s' },
                ]}
              />
            ),
          },
        ]}
      />
    </div>
  );
}
