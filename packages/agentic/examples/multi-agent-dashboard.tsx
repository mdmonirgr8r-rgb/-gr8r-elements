'use client';
import { useState } from 'react';
import { AgentActivity } from '@/components/gr8r/agent-activity';
import {
  AgentPerformance,
  CostTracking,
  ErrorDistribution,
  ExecutionAnalytics,
} from '@/components/gr8r/agent-analytics';
import { CompactExecutionCard } from '@/components/gr8r/agent-execution-card';
import { AgentNetwork } from '@/components/gr8r/agent-workflow';
import { Card } from '@/components/gr8r/card';
import { Segmented } from '@/components/gr8r/tabs';
import type { AgentStatus } from '@/lib/gr8r/types';
import { checker, coder, planner, scout, start, team, week, writer } from '@/demos/data';

export default function MultiAgentDashboard() {
  const [period, setPeriod] = useState<'week' | 'last'>('week'),
    [status, setStatus] = useState<Record<string, AgentStatus>>({ a: 'running', b: 'waiting', c: 'error' }),
    k = period === 'week' ? 1 : 0.8;
  const set = (id: string, s: AgentStatus) => setStatus((all) => ({ ...all, [id]: s }));
  return (
    <div className="mx-auto grid max-w-7xl gap-4 p-4 lg:p-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-g-h2">Agents</h1>
        <Segmented
          label="Period"
          value={period}
          onValueChange={setPeriod}
          options={[
            { value: 'week', label: 'This week' },
            { value: 'last', label: 'Last week' },
          ]}
        />
      </header>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <AgentNetwork
          label="Who works with whom"
          height={380}
          agents={team}
          links={[
            { from: 'planner', to: 'scout' },
            { from: 'planner', to: 'checker', status: 'waiting' },
            { from: 'planner', to: 'writer' },
            { from: 'planner', to: 'coder', status: 'running' },
            { from: 'scout', to: 'checker' },
          ]}
        />
        <Card title="Runs now">
          <div className="grid gap-2">
            <CompactExecutionCard
              agent={scout}
              title="Research grid batteries"
              status={status.a}
              now="Reading page 4 of 6"
              duration={41200}
              onCancel={() => set('a', 'cancelled')}
              onRetry={() => set('a', 'running')}
            />
            <CompactExecutionCard
              agent={checker}
              title="Check the storage report"
              status={status.b}
              duration={18400}
              onOpen={() => set('b', 'success')}
            />
            <CompactExecutionCard
              agent={coder}
              title="Load figures from the grid operator"
              status={status.c}
              duration={30400}
              onRetry={() => set('c', 'running')}
              onCancel={() => set('c', 'cancelled')}
            />
          </div>
        </Card>
      </div>
      <ExecutionAnalytics
        data={week.map((d) => ({ label: d.label, success: Math.round((d.runs - d.failed) * k), failed: d.failed }))}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <CostTracking
          budget={60}
          data={[4.2, 6.1, 5.4, 9.8, 7.2, 3.1, 2.4].map((c, i) => ({ label: week[i].label, cost: c * k }))}
        />
        <AgentPerformance
          data={[
            { agent: scout, runs: 412, success: 0.96, time: 42000 },
            { agent: checker, runs: 268, success: 0.99, time: 18000 },
            { agent: writer, runs: 190, success: 0.93, time: 61000 },
            { agent: coder, runs: 84, success: 0.81, time: 124000 },
          ]}
        />
        <ErrorDistribution
          data={[
            { label: 'Site did not answer', count: 42 },
            { label: 'Not allowed', count: 17 },
            { label: 'Context full', count: 9 },
          ]}
        />
        <Card title="Activity">
          <AgentActivity
            events={[
              {
                id: '1',
                agent: checker,
                action: 'asks you to approve',
                target: 'Send the storage report',
                at: start + 9e5,
              },
              { id: '2', agent: scout, action: 'kept 6 of 14 pages', at: start + 6e5 },
              { id: '3', agent: coder, action: 'could not load', target: 'figures.csv', at: start + 3e5 },
              { id: '4', agent: planner, action: 'split the work in 4 parts', at: start },
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
