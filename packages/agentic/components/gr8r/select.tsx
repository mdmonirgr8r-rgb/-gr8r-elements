'use client';
import { Select as S } from 'radix-ui';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { useField } from '@/components/gr8r/input';
import { cn, slot } from '@/lib/gr8r/utils';

export interface Option {
  value: string;
  label: string;
  icon?: IconName;
  hint?: string;
  disabled?: boolean;
}
export interface SelectProps {
  options: readonly Option[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  className?: string;
  name?: string;
  'aria-label'?: string;
}
export function Select({
  options,
  placeholder = 'Choose',
  size = 'md',
  className,
  'aria-label': label,
  ...rest
}: SelectProps) {
  const f = useField();
  return (
    <S.Root {...rest}>
      <S.Trigger
        id={f.id}
        aria-label={label}
        aria-describedby={f.describedBy}
        aria-invalid={f.invalid || undefined}
        className={cn(
          'flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-g-md border border-g-line-strong bg-g-surface px-3 text-left text-g-input text-g-ink outline-none hover:border-g-faint focus-visible:border-g-focus focus-visible:ring-1 focus-visible:ring-g-focus disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-g-error data-[placeholder]:text-g-faint pointer-coarse:h-11',
          size === 'sm' ? 'h-[30px] px-2.5' : 'h-9',
          className,
        )}
      >
        <span className="min-w-0 flex-1 truncate">
          <S.Value placeholder={placeholder} />
        </span>
        <S.Icon {...slot}>
          <Icon name="chevron-down" size={14} className="text-g-faint" />
        </S.Icon>
      </S.Trigger>
      <S.Portal>
        <S.Content
          position="popper"
          sideOffset={5}
          collisionPadding={8}
          className="z-(--g-z-popover) max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) max-w-[min(360px,calc(100vw-16px))] animate-g-in overflow-hidden rounded-g-lg border border-g-line bg-g-surface shadow-g-2"
        >
          <S.Viewport className="p-1">
            {options.map((o) => (
              <S.Item
                key={o.value}
                value={o.value}
                disabled={o.disabled}
                className="flex min-h-8 cursor-pointer items-center gap-2 rounded-g-sm py-1 pr-2 pl-2.5 text-g-body-sm text-g-ink outline-none select-none data-[disabled]:opacity-45 data-[highlighted]:bg-g-hover pointer-coarse:min-h-11"
              >
                {o.icon && <Icon name={o.icon} className="text-g-muted" />}
                <span className="min-w-0 flex-1">
                  <S.ItemText>{o.label}</S.ItemText>
                  {o.hint && <span className="block text-g-caption text-g-muted">{o.hint}</span>}
                </span>
                <S.ItemIndicator>
                  <Icon name="check" size={14} className="text-g-accent" />
                </S.ItemIndicator>
              </S.Item>
            ))}
          </S.Viewport>
        </S.Content>
      </S.Portal>
    </S.Root>
  );
}
