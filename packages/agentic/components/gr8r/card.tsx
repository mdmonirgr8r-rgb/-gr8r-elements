import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/gr8r/utils';

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title?: ReactNode;
  description?: ReactNode;
  /** Buttons at the end of the header. */ actions?: ReactNode;
  footer?: ReactNode;
  /** Removes the inner space, for tables and logs that reach the edge. */ flush?: boolean;
  as?: 'section' | 'article' | 'div';
}
/** The one container of the library. It is also the box that components inside measure themselves against. */
export function Card({
  title,
  description,
  actions,
  footer,
  flush = false,
  as: As = 'section',
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <As
      className={cn(
        '@container min-w-0 overflow-hidden rounded-g-lg border border-g-line bg-g-surface text-g-ink',
        className,
      )}
      {...rest}
    >
      {(title || actions) && (
        <header
          className={cn('flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3', flush && 'border-b border-g-line')}
        >
          <div className="min-w-0 flex-1">
            {title && <h3 className="text-g-h6 break-words">{title}</h3>}
            {description && <p className="mt-0.5 text-g-caption text-g-muted">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-1.5">{actions}</div>}
        </header>
      )}
      <div className={cn('min-w-0', !flush && (title || actions ? 'px-4 pb-4' : 'p-4'))}>{children}</div>
      {footer && (
        <footer className="border-t border-g-line bg-g-raised px-4 py-2.5 text-g-caption text-g-muted">{footer}</footer>
      )}
    </As>
  );
}
