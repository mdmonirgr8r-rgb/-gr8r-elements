'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { RiskIndicator } from '@/components/gr8r/approval';
import { Button } from '@/components/gr8r/button';
import { BottomSheet, Dialog } from '@/components/gr8r/dialog';
import { Input } from '@/components/gr8r/input';
import { useIsPhone } from '@/lib/gr8r/hooks';
import type { Risk } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

export interface ActionConfirmationProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** A question that names the action: "Delete 214 files?" */ title: string;
  children?: ReactNode;
  /** The button says what happens: "Delete files". */ confirmLabel: string;
  onConfirm: () => void | Promise<void>;
  risk?: Risk;
  /** The person has to write this first. Use it for things that cannot be undone. */ typeToConfirm?: string;
  danger?: boolean;
}
/** The last question before something happens. A dialog on large screens, a sheet on phones. */
export function ActionConfirmation({
  open,
  onOpenChange,
  title,
  children,
  confirmLabel,
  onConfirm,
  risk,
  typeToConfirm,
  danger = risk === 'high' || risk === 'critical',
}: ActionConfirmationProps) {
  const phone = useIsPhone(),
    [busy, setBusy] = useState(false),
    [text, setText] = useState(''),
    [err, setErr] = useState(''),
    ready = !typeToConfirm || text.trim() === typeToConfirm;
  useEffect(() => {
    if (open) {
      setText('');
      setErr('');
    }
  }, [open]);
  const go = async () => {
    if (!ready) return;
    setBusy(true);
    setErr('');
    try {
      await onConfirm();
      onOpenChange(false);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'That did not work. Nothing was changed.');
    } finally {
      setBusy(false);
    }
  };
  const P = phone ? BottomSheet : Dialog;
  return (
    <P
      open={open}
      onOpenChange={(v) => !busy && onOpenChange(v)}
      title={title}
      {...(phone ? {} : { size: 'sm' as const })}
      footer={
        <>
          <Button disabled={busy} onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant={danger ? 'accent' : 'primary'} disabled={!ready} loading={busy} onClick={go}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="grid gap-3.5 text-g-body-sm text-g-muted">
        {children}
        {risk && <RiskIndicator risk={risk} />}
        {typeToConfirm && (
          <label className="grid gap-1.5 text-g-ink">
            <span>
              Write <b className="font-g-mono text-g-code font-medium">{typeToConfirm}</b> to continue
            </span>
            <Input
              value={text}
              autoComplete="off"
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void go();
              }}
            />
          </label>
        )}
        {err && (
          <p role="alert" className="text-g-error">
            {err}
          </p>
        )}
      </div>
    </P>
  );
}
export interface ExecutionConfirmationProps {
  label: string;
  /** Milliseconds to hold. */ hold?: number;
  onConfirm: () => void;
  disabled?: boolean;
  className?: string;
}
/** A button that has to be held. With the keyboard, or with a screen reader, a second press confirms. */
export function ExecutionConfirmation({
  label,
  hold = 900,
  onConfirm,
  disabled,
  className,
}: ExecutionConfirmationProps) {
  const [p, setP] = useState(0),
    [ask, setAsk] = useState(false),
    raf = useRef(0),
    t = useRef<ReturnType<typeof setTimeout>>(undefined),
    held = useRef(false);
  const stop = () => {
    cancelAnimationFrame(raf.current);
    setP(0);
  };
  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      clearTimeout(t.current);
    },
    [],
  );
  const start = () => {
    if (disabled) return;
    held.current = false;
    const at = performance.now();
    const tick = (n: number) => {
      const v = Math.min(1, (n - at) / hold);
      setP(v);
      if (v < 1) raf.current = requestAnimationFrame(tick);
      else {
        held.current = true;
        setP(0);
        onConfirm();
      }
    };
    raf.current = requestAnimationFrame(tick);
  };
  /* A click without a pointer comes from a key or from assistive technology. */
  const click = (e: React.MouseEvent) => {
    if (e.detail !== 0 || held.current) return;
    if (ask) {
      clearTimeout(t.current);
      setAsk(false);
      onConfirm();
    } else {
      setAsk(true);
      t.current = setTimeout(() => setAsk(false), 5000);
    }
  };
  const rest = `Hold to ${label.charAt(0).toLowerCase()}${label.slice(1)}`;
  const now = ask ? 'Press again to confirm' : p > 0 ? 'Keep holding' : rest;
  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={(e) => {
        if (e.button === 0) start();
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onClick={click}
      onContextMenu={(e) => e.preventDefault()}
      className={cn(
        'relative h-11 cursor-pointer touch-none overflow-hidden rounded-g-md bg-g-inverse px-5 text-g-label text-g-on-inverse outline-none select-none focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-offset-2 focus-visible:ring-offset-g-bg disabled:opacity-45',
        className,
      )}
    >
      <span aria-hidden className="absolute inset-0 origin-left bg-g-accent" style={{ transform: `scaleX(${p})` }} />
      {/* All three texts take their place, so the button keeps its size and stays under the finger. */}
      <span className={cn('relative grid', p > 0 && 'text-white')}>
        {[rest, 'Keep holding', 'Press again to confirm'].map((t) => (
          <span key={t} aria-hidden className={cn('col-start-1 row-start-1', t !== now && 'invisible')}>
            {t}
          </span>
        ))}
        <span className="sr-only" aria-live="polite">
          {now}
        </span>
      </span>
    </button>
  );
}
