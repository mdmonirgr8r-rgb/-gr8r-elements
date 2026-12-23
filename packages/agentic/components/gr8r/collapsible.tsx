'use client';
import { useId, type ReactNode } from 'react';
import { Icon } from '@/components/gr8r/icon';
import { useControlled } from '@/lib/gr8r/hooks';
import { cn } from '@/lib/gr8r/utils';

export interface CollapsibleProps {
  /** Always visible. The whole line opens and closes. */ summary: ReactNode;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  summaryClassName?: string;
  /** Keeps hidden content in the page, so that it holds its state. */ keep?: boolean;
}
export function Collapsible({
  summary,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  summaryClassName,
  keep = false,
}: CollapsibleProps) {
  const id = useId(),
    [now, set] = useControlled(open, defaultOpen, onOpenChange);
  return (
    <div className={cn('min-w-0', className)}>
      <button
        type="button"
        aria-expanded={now}
        aria-controls={id}
        onClick={() => set(!now)}
        className={cn(
          'flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-g-sm text-left text-g-body-sm outline-none focus-visible:ring-2 focus-visible:ring-g-focus pointer-coarse:min-h-11',
          summaryClassName,
        )}
      >
        <span className="min-w-0 flex-1">{summary}</span>
        <Icon
          name="chevron-down"
          size={14}
          className={cn('text-g-faint transition-transform duration-(--g-duration-base)', now && 'rotate-180')}
        />
      </button>
      <div
        id={id}
        inert={!now}
        data-g-motion
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-(--g-duration-base) ease-g-out',
          now ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="min-w-0 overflow-hidden">{(now || keep) && children}</div>
      </div>
    </div>
  );
}
