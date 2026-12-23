'use client';
import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
} from 'react';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { cn } from '@/lib/gr8r/utils';

const FIELD =
  'w-full min-w-0 rounded-g-md border border-g-line-strong bg-g-surface text-g-input text-g-ink outline-none transition-colors duration-(--g-duration-fast) placeholder:text-g-faint hover:border-g-faint focus-visible:border-g-focus focus-visible:ring-1 focus-visible:ring-g-focus disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-g-error';
const Ctx = createContext<{ id?: string; describedBy?: string; invalid?: boolean }>({});

export interface FieldProps {
  label: ReactNode;
  hint?: ReactNode;
  /** Shown in place of the hint, and read aloud. */ error?: ReactNode;
  children: ReactNode;
  className?: string;
}
/** Label, hint and error around one Input, Textarea, Select or Combobox, wired up for screen readers. */
export function Field({ label, hint, error, children, className }: FieldProps) {
  const id = useId();
  return (
    <div className={cn('grid gap-1.5', className)}>
      <label htmlFor={id} className="text-g-label text-g-ink">
        {label}
      </label>
      <Ctx.Provider value={{ id, describedBy: error || hint ? `${id}-d` : undefined, invalid: !!error }}>
        {children}
      </Ctx.Provider>
      {(error || hint) && (
        <p
          id={`${id}-d`}
          role={error ? 'alert' : undefined}
          className={cn('text-g-caption', error ? 'text-g-error' : 'text-g-muted')}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}
export const useField = () => useContext(Ctx);

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: IconName;
  /** Right of the text, for a key hint or a button. */ trailing?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}
export function Input({ icon, trailing, className, id, ...rest }: InputProps) {
  const f = useField();
  const input = (
    <input
      id={id ?? f.id}
      aria-describedby={f.describedBy}
      aria-invalid={f.invalid || undefined}
      className={cn(FIELD, 'h-9 px-3 pointer-coarse:h-11', icon && 'pl-9', trailing && 'pr-10', className)}
      {...rest}
    />
  );
  if (!icon && !trailing) return input;
  return (
    <span className="relative block">
      {icon && (
        <Icon name={icon} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-g-faint" />
      )}
      {input}
      {trailing && <span className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</span>}
    </span>
  );
}
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Grows with the text up to this many pixels. */ maxHeight?: number;
  ref?: Ref<HTMLTextAreaElement>;
}
export function Textarea({
  maxHeight = 240,
  className,
  id,
  rows = 3,
  value,
  defaultValue,
  onChange,
  ref,
  ...rest
}: TextareaProps) {
  const f = useField(),
    own = useRef<HTMLTextAreaElement>(null);
  const fit = () => {
    const e = own.current;
    if (!e) return;
    e.style.height = 'auto';
    e.style.height = `${Math.min(maxHeight, e.scrollHeight + 2)}px`;
    e.style.overflowY = e.scrollHeight > maxHeight ? 'auto' : 'hidden';
  };
  useLayoutEffect(fit, [value, maxHeight]);
  return (
    <textarea
      ref={(e) => {
        own.current = e;
        if (typeof ref === 'function') ref(e);
        else if (ref) ref.current = e;
      }}
      id={id ?? f.id}
      rows={rows}
      value={value}
      defaultValue={defaultValue}
      onChange={(e) => {
        onChange?.(e);
        fit();
      }}
      aria-describedby={f.describedBy}
      aria-invalid={f.invalid || undefined}
      className={cn(FIELD, 'block resize-none px-3 py-2', className)}
      {...rest}
    />
  );
}
