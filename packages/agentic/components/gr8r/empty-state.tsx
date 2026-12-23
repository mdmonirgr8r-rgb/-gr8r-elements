import type { ReactNode } from 'react';
import { Button } from '@/components/gr8r/button';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { cn } from '@/lib/gr8r/utils';

export interface EmptyStateProps {
  icon?: IconName;
  title: string;
  /** What to do next. */ children?: ReactNode;
  action?: ReactNode;
  className?: string;
}
export function EmptyState({ icon = 'folder', title, children, action, className }: EmptyStateProps) {
  return (
    <div className={cn('grid justify-items-center gap-1 px-6 py-10 text-center', className)}>
      <span className="mb-2 grid size-10 place-items-center rounded-g-md bg-g-sunken text-g-muted">
        <Icon name={icon} size={20} />
      </span>
      <p className="text-g-h6 text-g-ink">{title}</p>
      {children && <div className="max-w-[44ch] text-g-body-sm text-g-muted">{children}</div>}
      {action && <div className="mt-3 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}
export interface ErrorStateProps {
  title?: string;
  /** What went wrong, in words a person can use. */ message: string;
  /** Technical text, folded away. */ detail?: string;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}
/** Says what happened and offers a way on. */
export function ErrorState({
  title = 'This did not load',
  message,
  detail,
  onRetry,
  retrying = false,
  className,
}: ErrorStateProps) {
  return (
    <div role="alert" className={cn('flex gap-3 rounded-g-lg border border-g-line bg-g-surface p-4', className)}>
      <Icon name="alert-triangle" size={18} className="mt-px text-g-error" />
      <div className="min-w-0 flex-1">
        <p className="text-g-h6 text-g-ink">{title}</p>
        <p className="mt-0.5 text-g-body-sm break-words text-g-muted">{message}</p>
        {detail && (
          <details className="mt-2 text-g-caption">
            <summary className="cursor-pointer text-g-muted">Technical details</summary>
            <pre
              tabIndex={0}
              className="mt-1.5 max-h-40 overflow-auto rounded-g-sm bg-g-sunken p-2.5 font-g-mono whitespace-pre-wrap break-words text-g-ink"
            >
              {detail}
            </pre>
          </details>
        )}
        {onRetry && (
          <Button size="sm" icon="refresh" loading={retrying} className="mt-3" onClick={onRetry}>
            Try again
          </Button>
        )}
      </div>
    </div>
  );
}
