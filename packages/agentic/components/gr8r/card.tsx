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
  const head = !!(title || actions);
  /* Without words above or below it is one plate. With them the plate stands in a tray. */
  if (!head && !footer) return <As className={cn('g-plate @container overflow-hidden text-g-ink', !flush && 'p-4', className)} {...rest}>{children}</As>;
  return (
    <As className={cn('g-panel text-g-ink', className)} {...rest}>
      {head && (
        <header className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-2 py-1.5 pr-1.5 pl-3">
          <div className="min-w-0 flex-1">
            {title && <h3 className="text-g-label break-words">{title}</h3>}
            {description && <p className="text-g-caption text-g-muted">{description}</p>}
          </div>
          {actions && <div className="flex max-w-full flex-wrap items-center gap-1.5">{actions}</div>}
        </header>
      )}
      <div className={cn('@container min-w-0 overflow-hidden', !flush && 'p-4')}>{children}</div>
      {footer && <footer className="px-3 py-1.5 text-g-caption text-g-muted">{footer}</footer>}
    </As>
  );
}
