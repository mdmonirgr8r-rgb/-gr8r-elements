import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { cn } from '@/lib/gr8r/utils';

const VARIANT = {
  primary: 'bg-g-inverse text-g-on-inverse hover:opacity-88',
  accent: 'bg-g-accent text-g-on-accent hover:opacity-90',
  secondary: 'border border-g-line-strong bg-g-surface text-g-ink hover:bg-g-hover',
  ghost: 'text-g-ink hover:bg-g-hover',
  danger: 'border border-g-line-strong bg-g-surface text-g-error hover:border-g-error hover:bg-g-error-soft',
} as const;
/** Under a finger every size is at least 44 px high. */
const SIZE = {
  sm: 'h-[30px] gap-1.5 px-2.5 text-g-caption font-medium',
  md: 'h-9 gap-2 px-3.5 text-g-label',
  lg: 'h-11 gap-2 px-5 text-g-body font-medium',
} as const;
const BASE =
  'relative inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-g-md outline-none transition-[background-color,border-color,opacity,transform] duration-(--g-duration-fast) select-none focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-offset-2 focus-visible:ring-offset-g-bg active:scale-[.98] disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45 pointer-coarse:min-h-11';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANT;
  size?: keyof typeof SIZE;
  /** Shown before the text. */
  icon?: IconName;
  iconEnd?: IconName;
  /** Keeps the width, shows a spinner and blocks clicks. */
  loading?: boolean;
  children?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}
export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  iconEnd,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const px = size === 'sm' ? 14 : 16;
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(BASE, VARIANT[variant], SIZE[size], className)}
      {...rest}
    >
      {loading ? <Icon name="loader" size={px} className="animate-g-spin" /> : icon && <Icon name={icon} size={px} />}
      {children}
      {iconEnd && <Icon name={iconEnd} size={px} />}
    </button>
  );
}
export interface IconButtonProps extends Omit<ButtonProps, 'children' | 'icon' | 'iconEnd'> {
  icon: IconName;
  /** Name for screen readers and the tooltip of the browser. */
  label: string;
}
export function IconButton({
  icon,
  label,
  size = 'md',
  variant = 'ghost',
  loading = false,
  disabled,
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        BASE,
        VARIANT[variant],
        { sm: 'size-[30px]', md: 'size-9', lg: 'size-11' }[size],
        'px-0 pointer-coarse:min-w-11',
        className,
      )}
      {...rest}
    >
      <Icon
        name={loading ? 'loader' : icon}
        size={size === 'sm' ? 15 : size === 'lg' ? 20 : 17}
        className={loading ? 'animate-g-spin' : undefined}
      />
    </button>
  );
}
