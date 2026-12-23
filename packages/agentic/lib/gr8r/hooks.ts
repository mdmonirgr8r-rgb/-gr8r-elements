'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';

/** False while the page is drawn on the server. */
export function useMediaQuery(query: string) {
  const sub = useCallback(
    (fn: () => void) => {
      const m = matchMedia(query);
      m.addEventListener('change', fn);
      return () => m.removeEventListener('change', fn);
    },
    [query],
  );
  return useSyncExternalStore(
    sub,
    () => matchMedia(query).matches,
    () => false,
  );
}
export const useIsPhone = () => useMediaQuery('(max-width: 639px)');
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

/** State that the parent may hold. Give `value` to control it, or only `initial`. */
export function useControlled<T>(value: T | undefined, initial: T, onChange?: (v: T) => void): [T, (v: T) => void] {
  const [own, setOwn] = useState(initial),
    held = value !== undefined,
    now = held ? value : own;
  return [
    now,
    useCallback(
      (v: T) => {
        if (!held) setOwn(v);
        onChange?.(v);
      },
      [held, onChange],
    ),
  ];
}
/** Copies text and says for two seconds that it did. `failed` is true when the browser refused. */
export function useCopy() {
  const [state, set] = useState<'idle' | 'copied' | 'failed'>('idle'),
    t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      set('copied');
    } catch {
      set('failed');
    }
    clearTimeout(t.current);
    t.current = setTimeout(() => set('idle'), 2000);
  }, []);
  return { copy, copied: state === 'copied', failed: state === 'failed' };
}
export function useSize<T extends HTMLElement>(): [RefObject<T | null>, { width: number; height: number }] {
  const ref = useRef<T>(null),
    [size, set] = useState({ width: 0, height: 0 });
  /* Measured before the first paint, so nothing jumps into place on a slow device. */
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () =>
      set((s) =>
        s.width === el.clientWidth && s.height === el.clientHeight
          ? s
          : { width: el.clientWidth, height: el.clientHeight },
      );
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const o = new ResizeObserver(measure);
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return [ref, size];
}
/** Reveals text as if it was arriving. With reduced motion the whole text is there at once. Text that really streams needs no hook: pass what has arrived so far. */
export function useTypewriter(
  text: string,
  { speed = 90, playing = true }: { /** Characters each second */ speed?: number; playing?: boolean } = {},
) {
  const still = useReducedMotion(),
    [n, setN] = useState(0),
    at = useRef(0);
  useEffect(() => {
    at.current = 0;
    setN(0);
  }, [text]);
  useEffect(() => {
    if (!playing || still || at.current >= text.length) return;
    let last = performance.now(),
      raf = 0;
    const tick = (t: number) => {
      at.current = Math.min(text.length, at.current + ((t - last) / 1000) * speed);
      last = t;
      setN(Math.floor(at.current));
      if (at.current < text.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, speed, playing, still]);
  const shown = still ? text : text.slice(0, n);
  return { text: shown, done: shown.length === text.length };
}
/** Follows the end of a growing list until the reader scrolls up. */
export function useStickToEnd<T extends HTMLElement>(dep: unknown) {
  const ref = useRef<T>(null),
    stick = useRef(true),
    [away, setAway] = useState(false);
  const onScroll = useCallback(() => {
    const e = ref.current;
    if (!e) return;
    const end = e.scrollHeight - e.scrollTop - e.clientHeight < 32;
    stick.current = end;
    setAway(!end);
  }, []);
  useEffect(() => {
    const e = ref.current;
    if (e && stick.current) e.scrollTop = e.scrollHeight;
  }, [dep]);
  const toEnd = useCallback(() => {
    const e = ref.current;
    if (!e) return;
    stick.current = true;
    setAway(false);
    e.scrollTop = e.scrollHeight;
  }, []);
  return { ref, onScroll, away, toEnd };
}
/** Draws only the rows in view. Rows have one height. */
export function useVirtual(count: number, row: number, height: number, overscan = 8) {
  const [top, setTop] = useState(0),
    from = Math.max(0, Math.floor(top / row) - overscan),
    to = Math.min(count, Math.ceil((top + height) / row) + overscan);
  return {
    from,
    to,
    before: from * row,
    total: count * row,
    onScroll: useCallback((e: { currentTarget: HTMLElement }) => setTop(e.currentTarget.scrollTop), []),
  };
}
/** Milliseconds since `since`, counting while `running`. */
export function useElapsed(running: boolean, since?: number) {
  const [ms, set] = useState(0),
    start = useRef(0);
  useEffect(() => {
    if (!running) return;
    start.current = since ?? Date.now();
    const tick = () => set(Date.now() - start.current);
    tick();
    const t = setInterval(tick, 250);
    return () => clearInterval(t);
  }, [running, since]);
  return ms;
}
export type ThemeChoice = 'light' | 'dark' | 'system';
/** Light, dark, or what the device says. Sets the class `dark` on <html>. */
export function useTheme(key = 'gr8r.theme'): [ThemeChoice, (t: ThemeChoice) => void] {
  const [t, set] = useState<ThemeChoice>('system'),
    device = useMediaQuery('(prefers-color-scheme: dark)');
  useEffect(() => {
    try {
      const v = localStorage.getItem(key);
      if (v === 'light' || v === 'dark') set(v);
    } catch {
      /* private mode */
    }
  }, [key]);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', t === 'dark' || (t === 'system' && device));
  }, [t, device]);
  return [
    t,
    useCallback(
      (v: ThemeChoice) => {
        set(v);
        try {
          localStorage.setItem(key, v);
        } catch {
          /* private mode */
        }
      },
      [key],
    ),
  ];
}
