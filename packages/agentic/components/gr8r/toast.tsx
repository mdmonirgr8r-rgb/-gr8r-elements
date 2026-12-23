'use client';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useSyncExternalStore } from 'react';
import { Button, IconButton } from '@/components/gr8r/button';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { TONE, type Tone } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

export interface ToastData {
  id: number;
  title: string;
  description?: string;
  tone?: Extract<Tone, 'success' | 'error' | 'waiting' | 'running'> | 'neutral';
  action?: { label: string; onClick: () => void };
  /** Milliseconds. 0 keeps it until it is closed. Errors stay by default. */ duration?: number;
}
let list: ToastData[] = [],
  n = 0;
const subs = new Set<() => void>(),
  none: ToastData[] = [],
  put = (l: ToastData[]) => {
    list = l;
    subs.forEach((f) => f());
  };
/** Shows a message from anywhere. The same title is shown once. Returns the id. */
export function toast(t: Omit<ToastData, 'id'>) {
  const id = ++n;
  put([...list.filter((x) => x.title !== t.title).slice(-2), { ...t, id }]);
  return id;
}
export const dismissToast = (id: number) => put(list.filter((t) => t.id !== id));
const ICON: Record<string, IconName> = {
  success: 'circle-check',
  error: 'circle-x',
  waiting: 'alert-triangle',
  running: 'loader',
  neutral: 'info',
};
function Item({ t }: { t: ToastData }) {
  const still = useReducedMotion(),
    tone = t.tone ?? 'neutral',
    ms = t.duration ?? (tone === 'error' || t.action ? 0 : 5000);
  useEffect(() => {
    if (!ms) return;
    const x = setTimeout(() => dismissToast(t.id), ms);
    return () => clearTimeout(x);
  }, [t.id, ms]);
  return (
    <motion.li
      layout={!still}
      initial={still ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
      role={tone === 'error' ? 'alert' : 'status'}
      className="pointer-events-auto flex w-full items-start gap-2.5 rounded-g-lg border border-g-line bg-g-surface p-3 text-g-ink shadow-g-3"
    >
      <Icon
        name={ICON[tone]}
        size={17}
        className={cn(
          'mt-px',
          tone === 'neutral' ? 'text-g-muted' : TONE[tone].text,
          tone === 'running' && 'animate-g-spin',
        )}
      />
      <div className="min-w-0 flex-1">
        <p className="text-g-label break-words">{t.title}</p>
        {t.description && <p className="mt-0.5 text-g-body-sm break-words text-g-muted">{t.description}</p>}
        {t.action && (
          <Button
            size="sm"
            className="mt-2"
            onClick={() => {
              t.action!.onClick();
              dismissToast(t.id);
            }}
          >
            {t.action.label}
          </Button>
        )}
      </div>
      <IconButton icon="close" label="Close" size="sm" className="-mt-1 -mr-1" onClick={() => dismissToast(t.id)} />
    </motion.li>
  );
}
export interface ToasterProps {
  /** Where messages appear on wide screens. On phones they always sit at the bottom. */ position?:
    'bottom-right' | 'bottom-center' | 'top-right';
}
/** Put it once near the root of the app. */
export function Toaster({ position = 'bottom-right' }: ToasterProps) {
  const l = useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => list,
    () => none,
  );
  return (
    <ol
      aria-label="Messages"
      className={cn(
        'pointer-events-none fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-(--g-z-toast) mx-auto flex max-w-[380px] flex-col gap-2 sm:mx-0 sm:w-[380px]',
        position === 'bottom-right' && 'sm:right-5 sm:bottom-5 sm:left-auto',
        position === 'bottom-center' && 'sm:right-auto sm:bottom-5 sm:left-1/2 sm:-translate-x-1/2',
        position === 'top-right' && 'sm:top-5 sm:right-5 sm:bottom-auto sm:left-auto',
      )}
    >
      <AnimatePresence initial={false}>
        {l.map((t) => (
          <Item key={t.id} t={t} />
        ))}
      </AnimatePresence>
    </ol>
  );
}
