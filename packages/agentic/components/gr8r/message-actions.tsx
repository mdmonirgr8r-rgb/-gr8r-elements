'use client';
import { useState, type ReactNode } from 'react';
import { Button, IconButton } from '@/components/gr8r/button';
import { Textarea } from '@/components/gr8r/input';
import { useControlled, useCopy } from '@/lib/gr8r/hooks';
import { cn } from '@/lib/gr8r/utils';

export interface CopyResponseProps {
  text: string;
  className?: string;
}
export function CopyResponse({ text, className }: CopyResponseProps) {
  const { copy, copied, failed } = useCopy();
  return (
    <>
      <IconButton
        size="sm"
        icon={copied ? 'check' : 'copy'}
        label={copied ? 'Copied' : failed ? 'The browser did not allow it' : 'Copy answer'}
        onClick={() => copy(text)}
        className={className}
      />
      <span role="status" className="sr-only">
        {copied ? 'Copied' : ''}
      </span>
    </>
  );
}
export interface RegenerateProps {
  onRegenerate: () => void;
  running?: boolean;
  /** Shows the word, for the end of an answer. */ labelled?: boolean;
  className?: string;
}
export function Regenerate({ onRegenerate, running, labelled, className }: RegenerateProps) {
  return labelled ? (
    <Button size="sm" icon="refresh" loading={running} onClick={onRegenerate} className={className}>
      Write it again
    </Button>
  ) : (
    <IconButton
      size="sm"
      icon="refresh"
      label="Write it again"
      loading={running}
      onClick={onRegenerate}
      className={className}
    />
  );
}
export interface FeedbackProps {
  value?: 'up' | 'down' | '';
  onChange?: (v: 'up' | 'down' | '') => void;
  /** When set, a thumb down asks what was wrong. */ onComment?: (text: string) => void;
  className?: string;
}
export function Feedback({ value, onChange, onComment, className }: FeedbackProps) {
  const [now, set] = useControlled<'up' | 'down' | ''>(value, '', onChange),
    [ask, setAsk] = useState(false),
    [text, setText] = useState(''),
    [sent, setSent] = useState(false);
  const pick = (v: 'up' | 'down') => {
    const n = now === v ? '' : v;
    set(n);
    setSent(false);
    setAsk(n === 'down' && !!onComment);
  };
  return (
    <div className={cn('min-w-0', className)}>
      <div role="group" aria-label="Was this helpful?" className="flex gap-0.5">
        <IconButton
          size="sm"
          icon="thumbs-up"
          label="Helpful"
          aria-pressed={now === 'up'}
          onClick={() => pick('up')}
          className={now === 'up' ? 'bg-g-hover text-g-success' : undefined}
        />
        <IconButton
          size="sm"
          icon="thumbs-down"
          label="Not helpful"
          aria-pressed={now === 'down'}
          onClick={() => pick('down')}
          className={now === 'down' ? 'bg-g-hover text-g-error' : undefined}
        />
      </div>
      {ask && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            onComment?.(text.trim());
            setText('');
            setAsk(false);
            setSent(true);
          }}
          className="mt-2 grid max-w-md gap-2"
        >
          <Textarea
            autoFocus
            rows={2}
            aria-label="What was wrong?"
            placeholder="What was wrong?"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex gap-2">
            <Button size="sm" variant="primary" type="submit" disabled={!text.trim()}>
              Send
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setAsk(false)}>
              Skip
            </Button>
          </div>
        </form>
      )}
      {sent && (
        <p role="status" className="mt-1 text-g-caption text-g-muted">
          Saved with this answer
        </p>
      )}
    </div>
  );
}
export interface MessageActionsProps {
  text: string;
  onRegenerate?: () => void;
  onFeedback?: FeedbackProps['onChange'];
  onComment?: FeedbackProps['onComment'];
  children?: ReactNode;
  className?: string;
}
/** The row under an answer. Always visible, because touch screens have no hover. */
export function MessageActions({
  text,
  onRegenerate,
  onFeedback,
  onComment,
  children,
  className,
}: MessageActionsProps) {
  return (
    <div className={cn('flex min-w-0 flex-wrap items-start gap-0.5 text-g-muted', className)}>
      <CopyResponse text={text} />
      {onRegenerate && <Regenerate onRegenerate={onRegenerate} />}
      {onFeedback && <Feedback onChange={onFeedback} onComment={onComment} />}
      {children}
    </div>
  );
}
