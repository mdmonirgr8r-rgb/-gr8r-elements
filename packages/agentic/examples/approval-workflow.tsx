'use client';
import { useState } from 'react';
import { ActionConfirmation } from '@/components/gr8r/action-confirmation';
import { AgentWorkflow } from '@/components/gr8r/agent-workflow';
import { ApprovalCard, ReviewCard } from '@/components/gr8r/approval';
import { Card } from '@/components/gr8r/card';
import { HumanReviewTimeline, type ReviewEvent } from '@/components/gr8r/human-review';
import type { AgentStatus } from '@/lib/gr8r/types';
import { checker, scout, start, writer } from '@/demos/data';

type Stage = 'review' | 'send' | 'sending' | 'sent' | 'back';
export default function ApprovalWorkflow() {
  const [stage, setStage] = useState<Stage>('review'),
    [ask, setAsk] = useState(false),
    [log, setLog] = useState<ReviewEvent[]>([
      { id: 'e0', who: writer, kind: 'asked', text: 'Draft 2 is ready to read', at: start },
    ]);
  const note = (kind: ReviewEvent['kind'], who: ReviewEvent['who'], text?: string) =>
    setLog((l) => [...l, { id: `e${l.length}`, who, kind, text, at: start + l.length * 240000 }]);
  const s = (at: Stage[], done: Stage[], wait: AgentStatus = 'waiting'): AgentStatus =>
    done.includes(stage) ? 'success' : at.includes(stage) ? wait : 'idle';
  return (
    <div className="mx-auto grid max-w-6xl gap-4 p-4 lg:p-8">
      <AgentWorkflow
        label="Weekly report"
        height={240}
        minimap={false}
        selected={{ review: 'review', send: 'send', sending: 'mail', sent: 'mail', back: 'write' }[stage]}
        nodes={[
          { id: 'read', title: 'Read sources', status: 'success', agent: scout },
          {
            id: 'write',
            title: 'Write the draft',
            status: stage === 'back' ? 'running' : 'success',
            agent: writer,
            detail: stage === 'back' ? 'Changing draft 2' : 'Draft 2',
          },
          { id: 'review', title: 'You read it', status: s(['review'], ['send', 'sending', 'sent']), icon: 'eye' },
          { id: 'send', title: 'You approve the mail', status: s(['send'], ['sending', 'sent']), icon: 'hand' },
          { id: 'mail', title: 'Send to 14 people', status: s(['sending'], ['sent'], 'running'), icon: 'mail' },
        ]}
        edges={[
          { from: 'read', to: 'write' },
          { from: 'write', to: 'review' },
          { from: 'review', to: 'send' },
          { from: 'send', to: 'mail' },
        ]}
      />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="grid min-w-0 gap-4">
          <ReviewCard
            title="Draft 2 of the storage report"
            author={writer}
            checks={[
              { label: 'Every number has a source', ok: true },
              { label: 'Two totals disagree', ok: false },
            ]}
            decision={
              stage === 'review' ? undefined : { verdict: stage === 'back' ? 'rejected' : 'approved', by: 'you' }
            }
            onApprove={() => {
              note('approved', 'You', 'Draft 2');
              note('asked', checker, 'Send the report to 14 people');
              setStage('send');
            }}
            onReject={(why) => {
              note('rejected', 'You', why);
              setStage('back');
              setTimeout(() => {
                note('changed', writer, 'Draft 2 is changed');
                setStage('review');
              }, 2500);
            }}
          >
            <p>
              Grid batteries grew faster than any other storage type last year. Most new capacity is lithium iron
              phosphate, and the usual project now lasts four hours.
            </p>
            <p className="mt-3">
              Two sources disagree on the total. This draft uses the lower one, because it counts only projects that are
              connected.
            </p>
          </ReviewCard>
          {(stage === 'send' || stage === 'sending' || stage === 'sent') && (
            <ApprovalCard
              agent={checker}
              title="Send the report to 14 people"
              risk="medium"
              riskReason="Mail cannot be called back"
              facts={[
                { label: 'To', value: 'energy-team@example.com and 13 more' },
                { label: 'Subject', value: 'Grid batteries, what changed' },
              ]}
              approveLabel="Look and send"
              decision={stage === 'send' ? undefined : { verdict: 'approved', by: 'you' }}
              onApprove={() => setAsk(true)}
              onReject={() => {
                note('rejected', 'You', 'Not sent');
                setStage('review');
              }}
            />
          )}
        </div>
        <Card title="History">
          <HumanReviewTimeline events={log} />
        </Card>
      </div>
      <ActionConfirmation
        open={ask}
        onOpenChange={setAsk}
        title="Send to 14 people now?"
        risk="medium"
        confirmLabel="Send the mail"
        onConfirm={() => {
          note('approved', 'You', 'Sent to 14 people (this example sends nothing)');
          setStage('sending');
          setTimeout(() => setStage('sent'), 1800);
        }}
      >
        This is an example: no mail leaves this page.
      </ActionConfirmation>
    </div>
  );
}
