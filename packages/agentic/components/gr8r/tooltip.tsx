'use client';
import { Tooltip as T } from 'radix-ui';
import type { ReactElement, ReactNode } from 'react';
import { slot } from '@/lib/gr8r/utils';

export interface TooltipProps {
  children: ReactElement;
  content: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Milliseconds before it shows. */ delay?: number;
}
/** Extra help on hover and keyboard focus. Touch screens never show it, so nothing important belongs here. */
export function Tooltip({ children, content, side = 'top', delay = 350 }: TooltipProps) {
  return (
    <T.Provider delayDuration={delay}>
      <T.Root>
        <T.Trigger {...slot}>{children}</T.Trigger>
        <T.Portal>
          <T.Content
            side={side}
            sideOffset={6}
            collisionPadding={8}
            className="z-(--g-z-toast) max-w-64 animate-g-in rounded-g-sm bg-g-inverse px-2.5 py-1.5 text-g-caption text-g-on-inverse shadow-g-2"
          >
            {content}
          </T.Content>
        </T.Portal>
      </T.Root>
    </T.Provider>
  );
}
