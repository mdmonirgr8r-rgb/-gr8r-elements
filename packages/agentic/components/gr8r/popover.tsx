'use client';
import { Popover as P } from 'radix-ui';
import type { ReactElement, ReactNode } from 'react';
import { cn, slot } from '@/lib/gr8r/utils';

export interface PopoverProps {
  /** One element that opens it, for example a Button. */ trigger: ReactElement;
  children: ReactNode;
  /** Name of the panel for screen readers. */ label: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}
export function Popover({
  trigger,
  children,
  label,
  side = 'bottom',
  align = 'start',
  open,
  onOpenChange,
  className,
}: PopoverProps) {
  return (
    <P.Root open={open} onOpenChange={onOpenChange}>
      <P.Trigger {...slot}>{trigger}</P.Trigger>
      <P.Portal>
        <P.Content
          aria-label={label}
          side={side}
          align={align}
          sideOffset={6}
          collisionPadding={8}
          className={cn(
            'z-(--g-z-popover) max-h-(--radix-popover-content-available-height) w-72 max-w-[calc(100vw-16px)] animate-g-in overflow-y-auto rounded-g-lg border border-g-line bg-g-surface p-3 text-g-body-sm text-g-ink shadow-g-2 outline-none',
            className,
          )}
        >
          {children}
        </P.Content>
      </P.Portal>
    </P.Root>
  );
}
