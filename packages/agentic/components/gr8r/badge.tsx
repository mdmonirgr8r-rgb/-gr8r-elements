import type { HTMLAttributes, ReactNode } from 'react';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { TONE, type Tone } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** What the color means. */ tone?: Tone | 'accent' | 'neutral';
  variant?: 'soft' | 'outline';
  icon?: IconName;
  children: ReactNode;
}
export function Badge({ tone = 'neutral', variant = 'soft', icon, className, children, ...rest }: BadgeProps) {
  const t =
    tone === 'neutral'
      ? { text: 'text-g-muted', soft: 'bg-g-sunken' }
      : tone === 'accent'
        ? { text: 'text-g-accent', soft: 'bg-g-accent-soft' }
        : TONE[tone];
  return (
    <span
      className={cn(
        'inline-flex h-[22px] max-w-full items-center gap-1 rounded-g-sm px-1.5 text-g-caption font-medium',
        t.text,
        variant === 'soft' ? t.soft : 'border border-g-line-strong',
        className,
      )}
      {...rest}
    >
      {icon && <Icon name={icon} size={12} />}
      <span className="truncate">{children}</span>
    </span>
  );
}
