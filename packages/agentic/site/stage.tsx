'use client';
import { useEffect, useRef, useState } from 'react';
import type { Category } from '@/catalog';
import { ErrorBoundary } from '@/components/gr8r/error-boundary';
import { defaults, type AnyValues, type Demo } from '@/demos/kit';
import { useDemo } from '@/site/load-demo';

/** Demos may use hooks, so they run as a component of their own. */
export function Live({ demo, values }: { demo: Demo; values?: AnyValues }) {
  const C = demo.render;
  return (
    <ErrorBoundary name="This example">
      <Run key={JSON.stringify(values)} render={C} values={{ ...defaults(demo.controls), ...values }} />
    </ErrorBoundary>
  );
}
function Run({ render, values }: { render: Demo['render']; values: AnyValues }) {
  return <>{render(values)}</>;
}
/** The page inside the preview frame. It has a real window size, so media queries behave as on the device. */
export function Stage({
  id,
  category,
  start,
  theme,
  still,
}: {
  id: string;
  category: Category;
  start: AnyValues;
  theme?: string;
  still?: boolean;
}) {
  const demo = useDemo(id, category),
    [values, set] = useState(start),
    box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dark = (v: string) => document.documentElement.classList.toggle('dark', v === 'dark');
    if (theme) dark(theme);
    if (still) document.documentElement.classList.add('still');
    const on = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.data?.type !== 'gr8r-set') return;
      if (e.data.values) set(e.data.values);
      if (e.data.theme) dark(e.data.theme);
      document.documentElement.classList.toggle('still', !!e.data.still);
      /* The page around may have started later than this one and missed the first message. */
      if (box.current) parent.postMessage({ type: 'gr8r-height', height: box.current.scrollHeight }, location.origin);
    };
    addEventListener('message', on);
    if (parent !== window) parent.postMessage({ type: 'gr8r-ready' }, location.origin);
    return () => removeEventListener('message', on);
  }, [theme, still]);
  useEffect(() => {
    const b = box.current;
    if (!b || parent === window) return;
    const o = new ResizeObserver(() =>
      parent.postMessage({ type: 'gr8r-height', height: b.scrollHeight }, location.origin),
    );
    o.observe(b);
    return () => o.disconnect();
  }, [demo]);
  return (
    <div ref={box} data-ready={demo ? '' : undefined} className="flex min-h-64 items-center bg-g-bg font-g-sans text-[16px] text-g-ink justify-center p-4 sm:p-8">
      {demo && (
        <div className="flex w-full min-w-0 justify-center">
          <div className="min-w-0" style={demo.width ? { width: demo.width, maxWidth: '100%' } : { maxWidth: '100%' }}>
            <Live demo={demo} values={values} />
          </div>
        </div>
      )}
    </div>
  );
}
