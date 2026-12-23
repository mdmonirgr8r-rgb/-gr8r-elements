'use client';
import { useState, type ReactNode } from 'react';
import { AgentAvatar } from '@/components/gr8r/agent-avatar';
import { AgentStatus } from '@/components/gr8r/agent-status';
import { Button } from '@/components/gr8r/button';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { Field, Textarea } from '@/components/gr8r/input';
import { TONE, type Agent, type Risk, type Tone } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

const RISK: Record<Risk, { label: string; level: number; tone: Tone }> = {
  low: { label: 'Low risk', level: 1, tone: 'success' },
  medium: { label: 'Medium risk', level: 2, tone: 'waiting' },
  high: { label: 'High risk', level: 3, tone: 'error' },
  critical: { label: 'Cannot be undone', level: 4, tone: 'error' },
};
export interface RiskIndicatorProps {
  risk: Risk;
  /** Why, in a few words. */ reason?: string;
  className?: string;
}
/** Four steps and a word, so the color is never the only sign. */
export function RiskIndicator({ risk, reason, className }: RiskIndicatorProps) {
  const r = RISK[risk];
  return (
    <span className={cn('inline-flex max-w-full flex-wrap items-center gap-x-2 text-g-body-sm', className)}>
      <span aria-hidden className="flex items-end gap-0.5">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={cn('w-1 rounded-[1px]', i <= r.level ? TONE[r.tone].solid : 'bg-g-line-strong')}
            style={{ height: 4 + i * 2.5 }}
          />
        ))}
      </span>
      <span className={cn('font-medium', TONE[r.tone].text)}>{r.label}</span>
      {reason && <span className="min-w-0 break-words text-g-muted">{reason}</span>}
    </span>
  );
}
export type Verdict = 'approved' | 'rejected';
export interface ApproveRejectProps {
  onApprove: (note?: string) => void | Promise<void>;
  onReject: (note?: string) => void | Promise<void>;
  approveLabel?: string;
  rejectLabel?: string;
  /** Asks why before it rejects. */ askReason?: boolean;
  disabled?: boolean;
  className?: string;
}
/** Two answers of equal size. Nothing is chosen in advance, and Enter alone never approves. */
export function ApproveReject({
  onApprove,
  onReject,
  approveLabel = 'Approve',
  rejectLabel = 'Reject',
  askReason = false,
  disabled,
  className,
}: ApproveRejectProps) {
  const [busy, setBusy] = useState<'' | 'a' | 'r'>(''),
    [asking, setAsking] = useState(false),
    [why, setWhy] = useState(''),
    [err, setErr] = useState('');
  const run = async (k: 'a' | 'r', fn: () => void | Promise<void>) => {
    setBusy(k);
    setErr('');
    try {
      await fn();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'That did not go through. Nothing was decided.');
    } finally {
      setBusy('');
    }
  };
  return (
    <div className={cn('@container min-w-0', className)}>
      {asking ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void run('r', () => onReject(why.trim() || undefined));
          }}
          className="grid gap-2.5"
        >
          <Field label="What should be different?">
            <Textarea
              autoFocus
              rows={2}
              value={why}
              onChange={(e) => setWhy(e.target.value)}
              placeholder="The agent reads this before it tries again"
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="danger" loading={busy === 'r'}>
              {rejectLabel}
            </Button>
            <Button variant="ghost" onClick={() => setAsking(false)}>
              Back
            </Button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-2 gap-2 @sm:flex">
          <Button
            className="@max-sm:order-last"
            variant="primary"
            icon="check"
            disabled={disabled || !!busy}
            loading={busy === 'a'}
            onClick={() => run('a', () => onApprove())}
          >
            {approveLabel}
          </Button>
          <Button
            icon="close"
            disabled={disabled || !!busy}
            loading={busy === 'r'}
            onClick={() => (askReason ? setAsking(true) : run('r', () => onReject()))}
          >
            {rejectLabel}
          </Button>
        </div>
      )}
      {err && (
        <p role="alert" className="mt-2 text-g-body-sm text-g-error">
          {err}
        </p>
      )}
    </div>
  );
}
export interface ApprovalCardProps extends Omit<ApproveRejectProps, 'className' | 'disabled'> {
  agent?: Agent;
  /** What will happen, as a sentence with a verb. */ title: string;
  children?: ReactNode;
  risk?: Risk;
  riskReason?: string;
  /** The exact facts that are approved: recipient, amount, file. */
  facts?: readonly { label: string; value: ReactNode }[];
  /** Once decided, the buttons are gone and the answer stays visible. */
  decision?: { verdict: Verdict; by?: string; note?: string };
  className?: string;
}
/** An agent asks before it acts. */
export function ApprovalCard({
  agent,
  title,
  children,
  risk,
  riskReason,
  facts,
  decision,
  className,
  ...act
}: ApprovalCardProps) {
  return (
    <section
      aria-label={`Approval: ${title}`}
      className={cn(
        '@container min-w-0 rounded-g-lg border bg-g-surface',
        decision ? 'border-g-line' : 'border-g-line-strong shadow-g-1',
        className,
      )}
    >
      <div className="p-4">
        <div className="flex min-w-0 items-start gap-3">
          {agent ? (
            <AgentAvatar agent={agent} size={34} status={decision ? undefined : 'waiting'} decorative />
          ) : (
            <span className="grid size-[34px] shrink-0 place-items-center rounded-g-md bg-g-waiting-soft text-g-waiting">
              <Icon name="hand" size={19} />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-g-caption text-g-muted">{agent ? `${agent.name} asks` : 'Your approval is needed'}</p>
            <h3 className="text-g-h6 break-words text-g-ink">{title}</h3>
          </div>
        </div>
        {children && <div className="mt-2.5 text-g-body-sm break-words text-g-muted">{children}</div>}
        {!!facts?.length && (
          <dl className="mt-3 grid gap-x-4 gap-y-1.5 rounded-g-md bg-g-sunken p-3 text-g-body-sm @sm:grid-cols-[minmax(88px,auto)_minmax(0,1fr)]">
            {facts.map((f) => (
              <div key={f.label} className="contents">
                <dt className="text-g-muted">{f.label}</dt>
                <dd className="mb-1 min-w-0 font-medium break-words text-g-ink @sm:mb-0">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {risk && <RiskIndicator risk={risk} reason={riskReason} className="mt-3" />}
      </div>
      <div className="border-t border-g-line px-4 py-3">
        {decision ? (
          <div role="status">
            <AgentStatus status={decision.verdict === 'approved' ? 'success' : 'error'}>
              {decision.verdict === 'approved' ? 'Approved' : 'Rejected'}
              {decision.by && ` by ${decision.by}`}
            </AgentStatus>
            {decision.note && <p className="mt-1 text-g-body-sm break-words text-g-muted">{decision.note}</p>}
          </div>
        ) : (
          <ApproveReject {...act} />
        )}
      </div>
    </section>
  );
}
export interface PermissionRequestProps {
  agent: Agent;
  /** What it wants to use, for example "your calendar". */ resource: string;
  icon?: IconName;
  /** What it could do with it, one line each. */ scopes: readonly { label: string; allowed: boolean }[];
  onAllow: (how: 'once' | 'always') => void;
  onDeny: () => void;
  /** Hides "Always allow", for access that should be asked for each time. */ onceOnly?: boolean;
  className?: string;
}
/** Access to something, with what it does and does not include. */
export function PermissionRequest({
  agent,
  resource,
  icon = 'key',
  scopes,
  onAllow,
  onDeny,
  onceOnly = false,
  className,
}: PermissionRequestProps) {
  return (
    <section
      aria-label={`${agent.name} asks to use ${resource}`}
      className={cn(
        '@container min-w-0 rounded-g-lg border border-g-line-strong bg-g-surface p-4 shadow-g-1',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex shrink-0 items-center gap-1.5">
          <AgentAvatar agent={agent} size={32} decorative />
          <Icon name="plus" size={12} className="text-g-faint" />
          <span className="grid size-8 place-items-center rounded-g-md bg-g-sunken text-g-ink">
            <Icon name={icon} size={18} />
          </span>
        </span>
        <h3 className="min-w-0 text-g-h6 break-words text-g-ink">
          {agent.name} wants to use {resource}
        </h3>
      </div>
      <ul className="mt-3 grid gap-1.5">
        {scopes.map((s) => (
          <li
            key={s.label}
            className={cn('flex min-w-0 gap-2.5 text-g-body-sm', s.allowed ? 'text-g-ink' : 'text-g-muted')}
          >
            <Icon
              name={s.allowed ? 'check' : 'close'}
              size={15}
              label={s.allowed ? 'Can' : 'Cannot'}
              className={cn('mt-0.5', s.allowed ? 'text-g-success' : 'text-g-faint')}
            />
            <span className="min-w-0 break-words">{s.label}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-col gap-2 @sm:flex-row">
        <Button variant="primary" onClick={() => onAllow('once')}>
          Allow once
        </Button>
        {!onceOnly && <Button onClick={() => onAllow('always')}>Always allow</Button>}
        <Button variant="ghost" onClick={onDeny}>
          Do not allow
        </Button>
      </div>
    </section>
  );
}
export interface ReviewCardProps {
  title: string;
  author?: Agent;
  /** The work itself: text, code, a table. */ children: ReactNode;
  /** Points to look at. */ checks?: readonly { label: string; ok: boolean }[];
  onApprove: ApproveRejectProps['onApprove'];
  onReject: ApproveRejectProps['onReject'];
  decision?: ApprovalCardProps['decision'];
  className?: string;
}
/** A person reads the result of an agent before it is used. */
export function ReviewCard({
  title,
  author,
  children,
  checks,
  onApprove,
  onReject,
  decision,
  className,
}: ReviewCardProps) {
  return (
    <section
      aria-label={`Review: ${title}`}
      className={cn('@container min-w-0 overflow-hidden rounded-g-lg border border-g-line bg-g-surface', className)}
    >
      <header className="flex min-w-0 items-center gap-3 border-b border-g-line px-4 py-3">
        {author && <AgentAvatar agent={author} size={28} />}
        <h3 className="min-w-0 flex-1 text-g-h6 break-words text-g-ink">{title}</h3>
      </header>
      <div
        className="max-h-96 overflow-y-auto px-4 py-3.5 text-g-body-sm break-words text-g-ink"
        tabIndex={0}
        role="group"
        aria-label="Work to review"
      >
        {children}
      </div>
      {!!checks?.length && (
        <ul aria-label="Checks" className="grid gap-1.5 border-t border-g-line px-4 py-3 @md:grid-cols-2">
          {checks.map((c) => (
            <li key={c.label} className="flex min-w-0 gap-2 text-g-body-sm">
              <Icon
                name={c.ok ? 'circle-check' : 'alert-triangle'}
                label={c.ok ? 'Passed' : 'Look at this'}
                className={cn('mt-0.5', c.ok ? 'text-g-success' : 'text-g-waiting')}
              />
              <span className="min-w-0 break-words text-g-ink">{c.label}</span>
            </li>
          ))}
        </ul>
      )}
      <footer className="border-t border-g-line px-4 py-3">
        {decision ? (
          <AgentStatus status={decision.verdict === 'approved' ? 'success' : 'error'}>
            {decision.verdict === 'approved' ? 'Accepted' : 'Sent back'}
            {decision.by && ` by ${decision.by}`}
          </AgentStatus>
        ) : (
          <ApproveReject
            approveLabel="Accept"
            rejectLabel="Send back"
            askReason
            onApprove={onApprove}
            onReject={onReject}
          />
        )}
      </footer>
    </section>
  );
}
