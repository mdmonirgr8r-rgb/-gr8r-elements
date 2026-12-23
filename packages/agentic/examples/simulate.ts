'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
/** Counts from 0 to `last`, waiting `pace[i]` milliseconds at step i. Stands in for the events of a real agent. */
export function useRun(
  pace: readonly number[],
  { auto = false, stopAt }: { auto?: boolean; /** Waits here until `go` is called. */ stopAt?: number } = {},
) {
  const last = pace.length,
    [at, setAt] = useState(0),
    [on, setOn] = useState(auto),
    passed = useRef(false);
  useEffect(() => {
    if (!on || at >= last) return;
    if (at === stopAt && !passed.current) return;
    const t = setTimeout(() => setAt(at + 1), pace[at]);
    return () => clearTimeout(t);
  }, [on, at, last, pace, stopAt]);
  const start = useCallback(() => {
      passed.current = false;
      setAt(0);
      setOn(true);
    }, []),
    go = useCallback(() => {
      passed.current = true;
      setAt((a) => a + 1);
      setOn(true);
    }, []);
  return {
    at,
    on: on && at < last,
    done: at >= last,
    waiting: at === stopAt && !passed.current,
    start,
    go,
    pause: () => setOn(false),
    resume: () => setOn(true),
  };
}
