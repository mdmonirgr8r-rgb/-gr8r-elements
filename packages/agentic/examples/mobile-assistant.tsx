'use client';
import { useState } from 'react';
import { AgentIdentityCard } from '@/components/gr8r/agent-profile';
import { CompactExecutionCard } from '@/components/gr8r/agent-execution-card';
import { MobileAgentTimeline } from '@/components/gr8r/agent-timeline';
import { AgentStatusCapsule } from '@/components/gr8r/agent-status';
import { RiskIndicator } from '@/components/gr8r/approval';
import { Button } from '@/components/gr8r/button';
import { ChatInterface } from '@/components/gr8r/chat';
import { BottomSheet } from '@/components/gr8r/dialog';
import { MobileNavigation, type LinkComponent } from '@/components/gr8r/navigation';
import type { ChatMessage, Step } from '@/lib/gr8r/types';
import { scout, steps, team, writer } from '@/demos/data';

export default function MobileAssistant() {
  const [page, setPage] = useState('#chat'),
    [sheet, setSheet] = useState(false),
    [answer, setAnswer] = useState<'' | 'sent' | 'not'>(''),
    [running, setRunning] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'user', content: 'Send the storage report to the energy team' },
    {
      id: '2',
      role: 'agent',
      content:
        'The report is ready. It has 4 pages, and two totals are marked as uncertain. I need your approval before it goes to **14 people**.',
    },
  ]);
  const say = (role: ChatMessage['role'], content: string) =>
    setMessages((all) => [...all, { id: String(all.length + 1), role, content }]);
  const decide = (yes: boolean) => {
    setSheet(false);
    setAnswer(yes ? 'sent' : 'not');
    say(
      'agent',
      yes
        ? 'Approved. In a real app the report would go out now. This example sends nothing.'
        : 'I did not send it. Tell me what to change.',
    );
  };
  const Go: LinkComponent = ({ href, onClick, ...p }) => (
    <a
      {...p}
      href={href}
      onClick={(e) => {
        e.preventDefault();
        setPage(href);
        onClick?.();
      }}
    />
  );
  const list: Step[] = steps.map((s, i) =>
    i < 4
      ? { ...s, status: 'success' }
      : {
          ...s,
          title: 'Send the report',
          status: answer === 'sent' ? 'success' : answer === 'not' ? 'cancelled' : 'waiting',
        },
  );
  return (
    <div className="flex h-full min-h-0 flex-col bg-g-bg">
      <div className="min-h-0 flex-1 overflow-y-auto">
        {page === '#chat' && (
          <ChatInterface
            agent={writer}
            messages={messages}
            running={running}
            onStop={() => setRunning(false)}
            onSend={(t) => {
              say('user', t);
              setRunning(true);
              setTimeout(() => {
                setRunning(false);
                say('agent', 'This is a local sample answer. Connect your own agent here.');
              }, 1200);
            }}
            header={
              <AgentStatusCapsule
                status={answer ? 'success' : 'waiting'}
                name="Quill"
                detail={answer ? 'Nothing open' : 'Needs your approval'}
                onClick={answer ? undefined : () => setSheet(true)}
              />
            }
            notice={
              answer ? undefined : (
                <Button variant="primary" size="lg" className="w-full" onClick={() => setSheet(true)}>
                  Look at the approval
                </Button>
              )
            }
          />
        )}
        {page === '#runs' && (
          <div className="grid gap-3 p-4">
            <h1 className="text-g-h3">Runs</h1>
            <MobileAgentTimeline title="Storage report" steps={list} />
            <CompactExecutionCard
              agent={scout}
              title="Research grid batteries"
              status="running"
              now="Reading page 4 of 6"
              duration={41200}
            />
            <CompactExecutionCard
              agent={team[4]}
              title="Load the figures"
              status="error"
              duration={30400}
              onRetry={() => {}}
            />
          </div>
        )}
        {page === '#agents' && (
          <div className="grid gap-2 p-4">
            <h1 className="mb-1 text-g-h3">Agents</h1>
            {team.map((a) => (
              <AgentIdentityCard key={a.id} agent={a} />
            ))}
          </div>
        )}
      </div>
      <MobileNavigation
        current={page}
        link={Go}
        items={[
          { href: '#chat', label: 'Chat', icon: 'message' },
          { href: '#runs', label: 'Runs', icon: 'activity' },
          { href: '#agents', label: 'Agents', icon: 'ai-agent' },
        ]}
      />
      <BottomSheet
        open={sheet}
        onOpenChange={setSheet}
        title="Send the report to 14 people?"
        footer={
          <>
            <Button size="lg" onClick={() => decide(false)}>
              Do not send
            </Button>
            <Button size="lg" variant="primary" onClick={() => decide(true)}>
              Send it
            </Button>
          </>
        }
      >
        <dl className="grid gap-3">
          {[
            ['To', 'energy-team@example.com and 13 more'],
            ['Subject', 'Grid batteries, what changed'],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-g-caption text-g-muted">{k}</dt>
              <dd className="break-words">{v}</dd>
            </div>
          ))}
        </dl>
        <RiskIndicator className="mt-4" risk="medium" reason="Mail cannot be called back" />
      </BottomSheet>
    </div>
  );
}
