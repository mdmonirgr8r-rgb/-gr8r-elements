'use client';
import { Children, Fragment, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { IconButton } from '@/components/gr8r/button';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { Dropdown } from '@/components/gr8r/menu';
import { cn } from '@/lib/gr8r/utils';

export interface ToolbarAction {
  id: string;
  label: string;
  icon: IconName;
  onClick: () => void;
  pressed?: boolean;
  disabled?: boolean;
  danger?: boolean;
  /** Shows the text beside the icon. */ showLabel?: boolean;
}
export interface ResponsiveToolbarProps {
  actions: readonly ToolbarAction[];
  label: string;
  /** Text or fields before the actions. */ children?: ReactNode;
  className?: string;
}
/** Shows as many actions as fit. The rest move into a menu, in the same order. */
export function ResponsiveToolbar({ actions, label, children, className }: ResponsiveToolbarProps) {
  const box = useRef<HTMLDivElement>(null),
    probe = useRef<HTMLDivElement>(null),
    [fit, setFit] = useState(actions.length);
  useLayoutEffect(() => {
    const b = box.current,
      p = probe.current;
    if (!b || !p || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const room = b.clientWidth,
        w = [...p.children].map((c) => (c as HTMLElement).offsetWidth + 2);
      if (!room) return;
      const all = w.reduce((a, x) => a + x, 0);
      if (all <= room) return setFit(actions.length);
      let used = 44,
        n = 0;
      for (const x of w) {
        if (used + x > room) break;
        used += x;
        n++;
      }
      setFit(n);
    };
    const o = new ResizeObserver(measure);
    o.observe(b);
    measure();
    return () => o.disconnect();
  }, [actions]);
  const one = (a: ToolbarAction, hidden = false) =>
    a.showLabel ? (
      <button
        key={a.id}
        type="button"
        tabIndex={hidden ? -1 : undefined}
        disabled={a.disabled}
        aria-pressed={a.pressed}
        onClick={a.onClick}
        className={cn(
          'flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-g-md px-2.5 text-g-label whitespace-nowrap outline-none hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus disabled:opacity-45 pointer-coarse:h-11',
          a.danger && 'text-g-error',
          a.pressed && 'bg-g-hover',
        )}
      >
        <Icon name={a.icon} />
        {a.label}
      </button>
    ) : (
      <IconButton
        key={a.id}
        tabIndex={hidden ? -1 : undefined}
        icon={a.icon}
        label={a.label}
        disabled={a.disabled}
        aria-pressed={a.pressed}
        onClick={a.onClick}
        className={cn(a.pressed && 'bg-g-hover', a.danger && 'text-g-error')}
      />
    );
  return (
    <div
      role="toolbar"
      aria-label={label}
      className={cn('relative flex min-w-0 items-center gap-2 text-g-ink', className)}
    >
      {Children.count(children) > 0 && <Fragment>{children}</Fragment>}
      <div ref={box} className="flex min-w-0 flex-1 items-center justify-end gap-0.5 overflow-hidden p-0.5">
        {actions.slice(0, fit).map((a) => one(a))}
        {fit < actions.length && (
          <Dropdown
            label="More actions"
            trigger={<IconButton icon="more" label="More actions" />}
            items={actions
              .slice(fit)
              .map((a) => ({
                label: a.label,
                icon: a.icon,
                onSelect: a.onClick,
                disabled: a.disabled,
                danger: a.danger,
                checked: a.pressed,
              }))}
          />
        )}
      </div>
      <div ref={probe} aria-hidden inert className="pointer-events-none invisible absolute flex h-0 overflow-hidden">
        {actions.map((a) => one(a, true))}
      </div>
    </div>
  );
}
export interface FloatingActionButtonProps {
  icon: IconName;
  label: string;
  /** Also shows the text. */ extended?: boolean;
  onClick?: () => void;
  /** Stays in the corner of the nearest positioned box in place of the window. */ contained?: boolean;
  className?: string;
}
/** The main action of a phone screen, within reach of the thumb. */
export function FloatingActionButton({
  icon,
  label,
  extended = false,
  onClick,
  contained = false,
  className,
}: FloatingActionButtonProps) {
  return (
    <button
      type="button"
      aria-label={extended ? undefined : label}
      title={extended ? undefined : label}
      onClick={onClick}
      className={cn(
        'right-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-(--g-z-nav) flex h-14 min-w-14 cursor-pointer items-center justify-center gap-2 rounded-g-xl bg-g-inverse px-4 text-g-label text-g-on-inverse shadow-g-3 outline-none transition-transform duration-(--g-duration-fast) focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-offset-2 focus-visible:ring-offset-g-bg active:scale-[.97]',
        contained ? 'absolute' : 'fixed',
        className,
      )}
    >
      <Icon name={icon} size={22} />
      {extended && label}
    </button>
  );
}
