'use client';
import { useState } from 'react';
import { ActionConfirmation, ExecutionConfirmation } from '@/components/gr8r/action-confirmation';
import { ApprovalCard, ApproveReject, PermissionRequest, ReviewCard, RiskIndicator } from '@/components/gr8r/approval';
import { Button } from '@/components/gr8r/button';
import { AgentDecision, HumanReviewTimeline } from '@/components/gr8r/human-review';
import { checker, longText, scout, start, writer } from '@/demos/data';
import { bool, demo, num, pick, text } from '@/demos/kit';

export default {
  'approval-card': demo({ title: text('Send the report to 14 people'), risk: pick(['medium', 'low', 'high', 'critical']), answer: pick(['open', 'approved', 'rejected']), askReason: bool() }, (v) => <ApprovalCard agent={checker} title={v.title} risk={v.risk} riskReason="Mail cannot be called back" facts={[{ label: 'To', value: 'energy-team@example.com and 13 more' }, { label: 'Subject', value: 'Grid batteries, what changed' }]} decision={v.answer === 'open' ? undefined : { verdict: v.answer, by: 'Mira Solberg', note: v.answer === 'rejected' ? 'The total on page 2 is missing its source.' : undefined }} askReason={v.askReason} approveLabel="Send it" onApprove={() => {}} onReject={() => {}}>The report has 4 pages and 6 sources. Two totals are marked as uncertain.</ApprovalCard>, { width: 520, states: { Approved: { answer: 'approved' }, Rejected: { answer: 'rejected' }, 'Cannot be undone': { risk: 'critical', title: 'Delete the old report and its 214 files' }, 'Long title': { title: longText } } }),
  'permission-request': demo({ resource: text('your calendar'), once: bool() }, (v) => <PermissionRequest agent={scout} resource={v.resource} icon="calendar" onceOnly={v.once} onAllow={() => {}} onDeny={() => {}} scopes={[{ label: 'See when you are busy', allowed: true }, { label: 'Read titles and guests', allowed: true }, { label: 'Create or change events', allowed: false }]} />, { width: 480, states: { 'Ask every time': { once: true } } }),
  'action-confirmation': demo({ risk: pick(['high', 'critical', 'medium', 'low']), type: bool() }, (v) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="danger" icon="trash" onClick={() => setOpen(true)}>Delete files</Button>
        <ActionConfirmation open={open} onOpenChange={setOpen} title="Delete 214 files?" risk={v.risk} confirmLabel="Delete files" typeToConfirm={v.type ? 'reports' : undefined} onConfirm={() => {}}>Forge wants to remove the folder reports/old. There is no copy.</ActionConfirmation>
      </>
    );
  }, { states: { 'Write to confirm': { type: true, risk: 'critical' } } }),
  'review-card': demo({ done: pick(['open', 'approved', 'rejected']), checks: bool(true) }, (v) => <ReviewCard title="Draft 2 of the storage report" author={writer} checks={v.checks ? [{ label: 'Every number has a source', ok: true }, { label: 'Two totals disagree', ok: false }] : undefined} decision={v.done === 'open' ? undefined : { verdict: v.done, by: 'Mira Solberg' }} onApprove={() => {}} onReject={() => {}}><p>Grid batteries grew faster than any other storage type last year. Most new capacity is lithium iron phosphate, and the usual project now lasts four hours.</p><p className="mt-3">Two sources disagree on the total. This draft uses the lower one.</p></ReviewCard>, { width: 580, states: { Accepted: { done: 'approved' }, 'Sent back': { done: 'rejected' } } }),
  'approve-reject': demo({ approve: text('Approve'), reject: text('Reject'), askReason: bool(true), disabled: bool() }, (v) => <ApproveReject approveLabel={v.approve} rejectLabel={v.reject} askReason={v.askReason} disabled={v.disabled} onApprove={() => {}} onReject={() => {}} />, { width: 420, states: { Disabled: { disabled: true } } }),
  'risk-indicator': demo({ risk: pick(['medium', 'low', 'high', 'critical']), reason: text('Changes data that others use') }, (v) => <RiskIndicator risk={v.risk} reason={v.reason || undefined} />, { width: 420, states: { Low: { risk: 'low', reason: '' }, High: { risk: 'high' }, 'Cannot be undone': { risk: 'critical', reason: '' } } }),
  'execution-confirmation': demo({ label: text('Run on all 42 projects'), hold: num(900, 300, 3000, 100), disabled: bool() }, (v) => {
    const [ran, setRan] = useState(0);
    return (
      <div className="grid justify-items-center gap-3">
        <ExecutionConfirmation label={v.label} hold={v.hold} disabled={v.disabled} onConfirm={() => setRan((n) => n + 1)} />
        <p role="status" className="text-g-body-sm text-g-muted">Confirmed {ran} {ran === 1 ? 'time' : 'times'}</p>
      </div>
    );
  }, { states: { Disabled: { disabled: true } } }),
  'agent-decision': demo({ choice: text('Use the lower total'), confidence: num(0.82, 0, 1, 0.01), other: bool(true) }, (v) => <AgentDecision agent={checker} choice={v.choice} confidence={v.confidence} reason="It counts only projects that are connected, and the report says so." alternatives={v.other ? [{ label: 'Use the higher total', reason: 'It includes projects under construction' }, { label: 'Show both' }] : undefined} />, { width: 520, states: { 'Only the choice': { other: false }, 'Long choice': { choice: longText } } }),
  'human-review-timeline': demo({ answered: bool(true) }, (v) => <HumanReviewTimeline events={[{ id: '1', who: writer, kind: 'asked' as const, text: 'Draft 1 is ready', at: start }, { id: '2', who: 'Mira Solberg', kind: 'rejected' as const, text: 'The total on page 2 has no source.', at: start + 600000 }, { id: '3', who: writer, kind: 'changed' as const, text: 'Added the source, marked the total as uncertain', at: start + 900000 }, { id: '4', who: 'Mira Solberg', kind: 'approved' as const, at: start + 1500000 }].slice(0, v.answered ? 4 : 3)} />, { width: 480, states: { 'Still open': { answered: false } } }),
};
