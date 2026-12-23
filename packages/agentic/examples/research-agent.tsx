'use client';
import { useState } from 'react';
import { AgentExecutionCard } from '@/components/gr8r/agent-execution-card';
import { AgentResponse } from '@/components/gr8r/agent-response';
import { AgentSwitcher } from '@/components/gr8r/agent-switcher';
import { UserMessage } from '@/components/gr8r/chat';
import { ContextIndicator, PromptInput, PromptSuggestions } from '@/components/gr8r/prompt-input';
import { toast, Toaster } from '@/components/gr8r/toast';
import { ToolExecutionTimeline } from '@/components/gr8r/tool-call';
import { useTypewriter } from '@/lib/gr8r/hooks';
import type { AgentStatus, Step, ToolCall } from '@/lib/gr8r/types';
import { answer, apiCall, scout, searchCall, sources, team } from '@/demos/data';
import { useRun } from '@/examples/simulate';

const PACE = [900, 1600, 1900, 1200];
const TITLES = ['Plan the research', 'Search for sources', 'Read 6 pages', 'Compare the totals'];
const TOOLS: (ToolCall | null)[] = [
  null,
  searchCall,
  {
    id: 'read',
    name: 'read_pages',
    kind: 'mcp',
    source: 'browser',
    status: 'success',
    input: { pages: 6 },
    output: '6 pages read, 38 passages kept.',
    duration: 1900,
  },
  apiCall,
];
export default function ResearchAgent() {
  const [question, setQuestion] = useState('How much did grid batteries grow last year?'),
    [stopped, setStopped] = useState(false),
    run = useRun(PACE, { auto: true });
  const written = useTypewriter(answer, { speed: 260, playing: run.done && !stopped }),
    writing = run.done && !written.done && !stopped;
  const status: AgentStatus = stopped
    ? 'cancelled'
    : !run.done
      ? run.on
        ? run.at === 0
          ? 'thinking'
          : 'running'
        : 'paused'
      : writing
        ? 'streaming'
        : 'success';
  const steps: Step[] = [
    ...TITLES.map((title, i) => ({
      id: title,
      title,
      status: (i < run.at
        ? 'success'
        : i === run.at
          ? stopped
            ? 'cancelled'
            : run.on
              ? 'running'
              : 'paused'
          : 'idle') as AgentStatus,
      duration: i < run.at ? PACE[i] : undefined,
    })),
    {
      id: 'write',
      title: 'Write the answer',
      status: stopped ? 'idle' : writing ? 'streaming' : run.done ? 'success' : 'idle',
    },
  ];
  const calls = TOOLS.flatMap((c, i) =>
    !c || i > run.at
      ? []
      : [
          i < run.at
            ? c
            : {
                ...c,
                status: stopped ? ('cancelled' as const) : ('running' as const),
                output: undefined,
                duration: undefined,
              },
        ],
  );
  const ask = (q: string) => {
    setQuestion(q);
    setStopped(false);
    run.start();
  };
  return (
    <div className="mx-auto grid h-full max-w-6xl content-start gap-6 p-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:p-8">
      <div className="flex min-w-0 flex-col gap-6">
        <UserMessage>{question}</UserMessage>
        <AgentResponse
          agent={scout}
          status={run.done || stopped ? status : 'thinking'}
          text={run.done ? written.text : ''}
          reasoning="One source counts projects under construction, the other does not. I compare only what is connected."
          work={calls.length > 0 && <ToolExecutionTimeline calls={calls} />}
          sources={sources}
          onRegenerate={() => ask(question)}
          onFeedback={(v) =>
            v && toast({ title: v === 'up' ? 'Marked as helpful' : 'Marked as not helpful', tone: 'success' })
          }
        />
        <div className="sticky bottom-4 mt-auto grid gap-3">
          <PromptInput
            running={run.on || writing}
            onStop={() => {
              run.pause();
              setStopped(true);
            }}
            onSend={ask}
            tools={
              <>
                <AgentSwitcher agents={team} defaultValue="scout" className="border-0" />
                <ContextIndicator used={20400 + run.at * 6200} total={200000} compact />
              </>
            }
          />
          {status === 'success' && (
            <PromptSuggestions onPick={ask} items={['Which regions grew most?', 'What is uncertain here?']} />
          )}
        </div>
      </div>
      <aside aria-label="Run" className="min-w-0 max-lg:order-first">
        <AgentExecutionCard
          agent={scout}
          title="Research"
          status={status}
          steps={steps}
          defaultOpen
          now={TITLES[run.at] ?? 'Writing the answer'}
          facts={[
            { label: 'Tokens', value: `${20 + run.at * 6}K` },
            { label: 'Cost', value: `$${(0.02 + run.at * 0.015).toFixed(2)}` },
          ]}
          onPause={run.done ? undefined : run.pause}
          onResume={run.resume}
          onCancel={() => {
            run.pause();
            setStopped(true);
          }}
          onRetry={() => ask(question)}
        />
      </aside>
      <Toaster />
    </div>
  );
}
