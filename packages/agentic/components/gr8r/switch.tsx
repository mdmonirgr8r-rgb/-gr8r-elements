'use client';
import { Switch as S } from 'radix-ui';
import type { ReactNode } from 'react';
import { cn } from '@/lib/gr8r/utils';

export interface SwitchProps {
  label: ReactNode;
  hint?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (v: boolean) => void;
  disabled?: boolean;
  className?: string;
}
/** Turns a setting on or off at once. The whole row can be pressed. */
export function Switch({ label, hint, className, disabled, ...rest }: SwitchProps) {
  return (
    <label
      className={cn(
        'flex min-h-8 cursor-pointer items-center justify-between gap-4 text-g-body-sm text-g-ink pointer-coarse:min-h-11',
        disabled && 'cursor-not-allowed text-g-muted',
        className,
      )}
    >
      <span className="min-w-0">
        {label}
        {hint && <span className="block text-g-caption text-g-muted">{hint}</span>}
      </span>
      <S.Root
        disabled={disabled}
        {...rest}
        className="relative h-5 w-9 shrink-0 cursor-pointer rounded-g-full bg-g-faint outline-none transition-colors duration-(--g-duration-fast) focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-offset-2 focus-visible:ring-offset-g-surface disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-g-accent"
      >
        <S.Thumb className="block size-4 translate-x-0.5 rounded-g-full bg-white shadow-g-1 transition-transform duration-(--g-duration-fast) data-[state=checked]:translate-x-[18px]" />
      </S.Root>
    </label>
  );
}
