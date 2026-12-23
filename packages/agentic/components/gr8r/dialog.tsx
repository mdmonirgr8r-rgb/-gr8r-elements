'use client';
import { Dialog as D } from 'radix-ui';
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { IconButton } from '@/components/gr8r/button';
import { cn, slot } from '@/lib/gr8r/utils';

export interface DialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** One element that opens it. Leave it out when `open` is controlled. */
  trigger?: ReactElement;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  /** Buttons. On phones they fill the width and stack. */
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}
const OVERLAY = 'fixed inset-0 z-(--g-z-overlay) bg-g-overlay animate-g-up';
const PANEL = 'fixed z-(--g-z-overlay) flex flex-col bg-g-surface text-g-ink shadow-g-3 outline-none';
const WIDTH = { sm: 'sm:max-w-[400px]', md: 'sm:max-w-[520px]', lg: 'sm:max-w-[720px]', xl: 'sm:max-w-[960px]' };
function Shell({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  footer,
  className,
  style,
  grip,
}: DialogProps & { style?: CSSProperties; grip?: boolean }) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <D.Trigger {...slot}>{trigger}</D.Trigger>}
      <D.Portal>
        <D.Overlay className={OVERLAY} />
        <D.Content
          style={style}
          {...(description ? {} : { 'aria-describedby': undefined })}
          className={cn(PANEL, className)}
        >
          {grip && <span aria-hidden className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-g-full bg-g-line-strong" />}
          <header className="flex items-start gap-3 px-5 pt-4 pb-3">
            <div className="min-w-0 flex-1">
              <D.Title className="text-g-h4 text-g-ink">{title}</D.Title>
              {description && <D.Description className="mt-1 text-g-body-sm text-g-muted">{description}</D.Description>}
            </div>
            <D.Close {...slot}>
              <IconButton icon="close" label="Close" size="sm" className="-mr-1.5" />
            </D.Close>
          </header>
          {children !== undefined && (
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 text-g-body-sm">{children}</div>
          )}
          {footer && (
            <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-g-line px-5 py-3.5 pb-[max(14px,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end">
              {footer}
            </footer>
          )}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
/** Centered on large screens. On phones it rises from the bottom, where the thumb is. */
export function Dialog({ size = 'md', className, ...p }: DialogProps) {
  return (
    <Shell
      {...p}
      className={cn(
        'inset-x-0 bottom-0 max-h-[88dvh] animate-g-sheet rounded-t-g-xl sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-[calc(100vw-32px)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:animate-g-up sm:rounded-g-xl',
        WIDTH[size],
        className,
      )}
    />
  );
}
/** Fills a phone screen, for long forms. A normal dialog on large screens. */
export function MobileDialog({ size = 'md', className, ...p }: DialogProps) {
  return (
    <Shell
      {...p}
      className={cn(
        'inset-0 animate-g-sheet sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[88dvh] sm:w-[calc(100vw-32px)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:animate-g-up sm:rounded-g-xl',
        WIDTH[size],
        className,
      )}
    />
  );
}
/** Rises from the bottom at any size. */
export function BottomSheet({ className, ...p }: DialogProps) {
  return (
    <Shell
      grip
      {...p}
      className={cn(
        'inset-x-0 bottom-0 mx-auto max-h-[85dvh] w-full max-w-[640px] animate-g-sheet rounded-t-g-xl',
        className,
      )}
    />
  );
}
export interface DrawerProps extends Omit<DialogProps, 'size'> {
  side?: 'left' | 'right';
  /** Any CSS width. */ width?: string;
}
/** Slides in from the side, for details beside the page. */
export function Drawer({ side = 'right', width = '400px', className, ...p }: DrawerProps) {
  return (
    <Shell
      {...p}
      style={{ width: `min(${width}, 100vw)`, '--g-from': side === 'left' ? '-100%' : '100%' } as CSSProperties}
      className={cn(
        'inset-y-0 animate-g-drawer',
        side === 'left' ? 'left-0 border-r border-g-line' : 'right-0 border-l border-g-line',
        className,
      )}
    />
  );
}
export const DialogClose = D.Close;
