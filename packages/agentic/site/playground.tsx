'use client';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Category } from '@/catalog';
import { Button, IconButton } from '@/components/gr8r/button';
import { CodeBlock, CopyCommand } from '@/components/gr8r/code-block';
import { Input, Textarea } from '@/components/gr8r/input';
import { Select } from '@/components/gr8r/select';
import { Switch } from '@/components/gr8r/switch';
import { Segmented, Tabs } from '@/components/gr8r/tabs';
import { useSize } from '@/lib/gr8r/hooks';
import { cn } from '@/lib/gr8r/utils';
import { defaults, type AnyValues, type Control } from '@/demos/kit';
import type { Prop } from '@/lib/site/registry';
import { useDemo } from '@/site/load-demo';
import { Live } from '@/site/stage';

const words = (k: string) => {
  const s = k.replace(/([A-Z])/g, ' $1').toLowerCase();
  return s[0].toUpperCase() + s.slice(1);
};
function Setting({
  name,
  c,
  value,
  set,
}: {
  name: string;
  c: Control;
  value: string | number | boolean;
  set: (v: string | number | boolean) => void;
}) {
  const label = words(name);
  if (c.type === 'bool') return <Switch label={label} checked={!!value} onCheckedChange={set} />;
  if (c.type === 'select')
    return (
      <label className="grid gap-1.5 text-g-body-sm">
        <span>{label}</span>
        <Select
          aria-label={label}
          value={String(value)}
          onValueChange={set}
          options={c.options.map((o) => ({ value: o, label: o }))}
        />
      </label>
    );
  if (c.type === 'number')
    return (
      <label className="grid gap-1 text-g-body-sm">
        <span className="flex justify-between">
          <span>{label}</span>
          <span className="font-g-mono text-g-data text-g-muted tabular-nums">{value}</span>
        </span>
        <input
          type="range"
          min={c.min}
          max={c.max}
          step={c.step}
          value={Number(value)}
          onChange={(e) => set(+e.target.value)}
          className="h-6 w-full accent-g-accent"
        />
      </label>
    );
  return (
    <label className="grid gap-1.5 text-g-body-sm">
      <span>{label}</span>
      {String(value).length > 40 ? (
        <Textarea rows={2} value={String(value)} onChange={(e) => set(e.target.value)} />
      ) : (
        <Input value={String(value)} onChange={(e) => set(e.target.value)} />
      )}
    </label>
  );
}
const DEVICE = { desktop: 0, tablet: 768, mobile: 390 } as const;
export interface PlaygroundItem {
  id: string;
  name: string;
  category: Category;
  states: string[];
  code: Record<string, string>;
  props: { component: string; props: Prop[] }[];
  notes: { responsive: string; a11y: string; keys?: Record<string, string> };
  command: string;
  importLine: string;
  interactions: string[];
}
function Frame({
  id,
  name,
  values,
  theme,
  still,
  device,
  onDevice,
}: {
  id: string;
  name: string;
  values: AnyValues;
  theme: 'light' | 'dark' | 'page';
  still: boolean;
  device: number;
  onDevice: (n: number) => void;
}) {
  const [box, size] = useSize<HTMLDivElement>(),
    frame = useRef<HTMLIFrameElement>(null),
    [h, setH] = useState(320),
    [drag, setDrag] = useState(false),
    at = useRef({ x: 0, w: 0 }),
    [ready, setReady] = useState(0);
  const w = device || size.width,
    k = size.width && w > size.width ? size.width / w : 1;
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return;
      if (e.data?.type === 'gr8r-height') setH(Math.max(220, Math.min(1400, e.data.height)));
      if (e.data?.type === 'gr8r-ready') setReady((n) => n + 1);
    };
    addEventListener('message', on);
    return () => removeEventListener('message', on);
  }, []);
  useEffect(() => {
    const send = () =>
      frame.current?.contentWindow?.postMessage(
        {
          type: 'gr8r-set',
          values,
          still,
          theme: theme === 'page' ? (document.documentElement.classList.contains('dark') ? 'dark' : 'light') : theme,
        },
        location.origin,
      );
    send();
    if (theme !== 'page') return;
    const o = new MutationObserver(send);
    o.observe(document.documentElement, { attributeFilter: ['class'] });
    return () => o.disconnect();
  }, [values, theme, still, ready]);
  const set = (n: number) => onDevice(Math.round(Math.max(280, Math.min(size.width, n))));
  return (
    <div ref={box} className="relative min-w-0 overflow-hidden bg-g-raised" style={{ height: h * k }}>
      <div className="relative mx-auto h-full" style={{ width: w ? w * k : '100%' }}>
        <iframe
          ref={frame}
          src={`/preview/${id}`}
          title={`${name}, live preview`}
          className={cn('origin-top-left border-x border-g-line bg-g-bg', drag && 'pointer-events-none')}
          style={{ width: w || '100%', height: h, transform: k < 1 ? `scale(${k})` : undefined }}
        />
        {k === 1 && size.width > 340 && (
          <button
            type="button"
            role="slider"
            aria-label="Width of the preview"
            aria-valuemin={280}
            aria-valuemax={Math.round(size.width)}
            aria-valuenow={Math.round(w)}
            onKeyDown={(e) => {
              const d = { ArrowLeft: -20, ArrowRight: 20 }[e.key];
              if (d) {
                e.preventDefault();
                set(w + d);
              }
            }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              at.current = { x: e.clientX, w };
              setDrag(true);
            }}
            onPointerMove={(e) => {
              if (drag) set(at.current.w + (e.clientX - at.current.x) * 2);
            }}
            onPointerUp={() => setDrag(false)}
            onPointerCancel={() => setDrag(false)}
            className="absolute inset-y-0 -right-1 grid w-4 cursor-ew-resize touch-none place-items-center outline-none focus-visible:ring-2 focus-visible:ring-g-focus"
          >
            <span className="h-10 w-1 rounded-g-full bg-g-line-strong" />
          </button>
        )}
      </div>
    </div>
  );
}
export function PropsTable({ props }: { props: PlaygroundItem['props'] }) {
  return (
    <div className="grid gap-8">
      {props.map((p) => (
        <section key={p.component} aria-label={`Props of ${p.component}`}>
          <h3 className="font-g-mono text-g-code font-medium">{p.component}</h3>
          <dl className="mt-2 divide-y divide-g-line border-y border-g-line">
            {p.props.map((x) => (
              <div key={x.name} className="grid gap-x-6 gap-y-1 py-3 md:grid-cols-[180px_1fr]">
                <dt className="flex flex-wrap items-baseline gap-x-2">
                  <code className="font-g-mono text-g-code font-medium break-all text-g-ink">{x.name}</code>
                  {x.required && <span className="text-g-caption text-g-accent">required</span>}
                </dt>
                <dd className="min-w-0">
                  <code className="font-g-mono text-g-data break-words text-g-running">{x.type}</code>
                  {x.default && (
                    <span className="ml-3 text-g-caption text-g-muted">
                      default <code className="font-g-mono text-g-data text-g-ink">{x.default}</code>
                    </span>
                  )}
                  {x.description && <p className="mt-0.5 text-g-body-sm text-g-muted">{x.description}</p>}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
const Row = ({ title, children }: { title: string; children: ReactNode }) => (
  <section aria-label={title} className="min-w-0">
    <h3 className="mb-2 text-g-label text-g-muted">{title}</h3>
    <div className="flex min-w-0 justify-start overflow-hidden rounded-g-lg border border-g-line bg-g-bg p-4 sm:p-6">
      <div className="w-full min-w-0">{children}</div>
    </div>
  </section>
);
export function Playground({ item }: { item: PlaygroundItem }) {
  const demo = useDemo(item.id, item.category),
    start = useMemo(() => (demo ? defaults(demo.controls) : {}), [demo]),
    [over, setOver] = useState<AnyValues>({}),
    values = useMemo(() => ({ ...start, ...over }), [start, over]),
    changed = Object.keys(over).length > 0;
  const [tab, setTab] = useState('preview'),
    [device, setDevice] = useState<number>(0),
    [theme, setTheme] = useState<'page' | 'light' | 'dark'>('page'),
    [still, setStill] = useState(false),
    [code, setCode] = useState(item.code.Default),
    [codeError, setCodeError] = useState(''),
    [panel, setPanel] = useState(false);
  useEffect(() => {
    if (tab !== 'code') return;
    if (!changed) {
      setCode(item.code.Default);
      setCodeError('');
      return;
    }
    const c = new AbortController(),
      t = setTimeout(() => {
        fetch('/api/components/code', {
          method: 'POST',
          body: JSON.stringify({ id: item.id, values }),
          headers: { 'Content-Type': 'application/json' },
          signal: c.signal,
        })
          .then(async (r) => {
            const j = await r.json();
            if (r.ok) {
              setCode(j.code);
              setCodeError('');
            } else setCodeError(j.error);
          })
          .catch((e) => {
            if (e.name !== 'AbortError') setCodeError('The code could not be loaded. The usual example is shown.');
          });
      }, 200);
    return () => {
      clearTimeout(t);
      c.abort();
    };
  }, [tab, values, changed, item]);
  const state =
      item.states.find(
        (s) => s !== 'Default' && demo && JSON.stringify({ ...start, ...demo.states[s] }) === JSON.stringify(values),
      ) ?? (changed ? '' : 'Default'),
    selects = demo ? Object.entries(demo.controls).filter(([, c]) => c.type === 'select') : [];
  const which = Object.entries(DEVICE).find(([, n]) => n === device)?.[0] ?? 'custom';
  return (
    <Tabs
      label="Component"
      value={tab}
      onValueChange={setTab}
      panelClassName="pt-5"
      items={[
        {
          value: 'preview',
          label: 'Preview',
          content: (
            <div className="overflow-hidden rounded-g-lg border border-g-line">
              <div className="flex flex-wrap items-center gap-2 border-b border-g-line px-3 py-2">
                <Segmented
                  size="sm"
                  label="Screen"
                  value={which}
                  onValueChange={(d) => {
                    if (d !== 'custom') setDevice(DEVICE[d as keyof typeof DEVICE]);
                  }}
                  options={[
                    { value: 'desktop', label: 'Desktop', icon: 'monitor', iconOnly: true },
                    { value: 'tablet', label: 'Tablet', icon: 'tablet', iconOnly: true },
                    { value: 'mobile', label: 'Phone', icon: 'smartphone', iconOnly: true },
                    ...(which === 'custom' ? [{ value: 'custom', label: `${device} px` }] : []),
                  ]}
                />
                <Segmented
                  size="sm"
                  label="Theme of the preview"
                  value={theme}
                  onValueChange={setTheme}
                  options={[
                    { value: 'page', label: 'Like the page', icon: 'monitor', iconOnly: true },
                    { value: 'light', label: 'Light', icon: 'sun', iconOnly: true },
                    { value: 'dark', label: 'Dark', icon: 'moon', iconOnly: true },
                  ]}
                />
                {item.states.length > 1 && (
                  <Select
                    size="sm"
                    aria-label="State"
                    className="w-40"
                    value={state || 'own'}
                    onValueChange={(s) => {
                      if (s !== 'own') setOver(s === 'Default' ? {} : { ...demo?.states[s] });
                    }}
                    options={[
                      ...item.states.map((s) => ({ value: s, label: s })),
                      ...(state ? [] : [{ value: 'own', label: 'Your settings' }]),
                    ]}
                  />
                )}
                <span className="ml-auto flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    icon="settings"
                    aria-expanded={panel}
                    className="xl:hidden"
                    onClick={() => setPanel(!panel)}
                  >
                    Settings
                  </Button>
                  <a
                    href={`/preview/${item.id}?v=${encodeURIComponent(JSON.stringify(values))}`}
                    target="_blank"
                    className="rounded-g-sm px-2 py-1 text-g-caption font-medium text-g-muted outline-none hover:text-g-ink focus-visible:ring-2 focus-visible:ring-g-focus"
                  >
                    Open alone
                  </a>
                </span>
              </div>
              <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_280px]">
                <Frame
                  id={item.id}
                  name={item.name}
                  values={values}
                  theme={theme}
                  still={still}
                  device={device}
                  onDevice={setDevice}
                />
                <aside
                  aria-label="Settings"
                  className={cn(
                    'border-g-line bg-g-surface p-4 max-xl:border-t xl:block xl:border-l',
                    !panel && 'hidden',
                  )}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-g-label">Settings</h2>
                    {changed && (
                      <IconButton icon="undo" size="sm" label="Back to the start" onClick={() => setOver({})} />
                    )}
                  </div>
                  <div className="grid gap-3.5">
                    {demo &&
                      Object.entries(demo.controls).map(([k, c]) => (
                        <Setting
                          key={k}
                          name={k}
                          c={c}
                          value={values[k]}
                          set={(v) => setOver((o) => ({ ...o, [k]: v }))}
                        />
                      ))}
                    <div className="border-t border-g-line pt-3">
                      <Switch label="Animation" checked={!still} onCheckedChange={(v) => setStill(!v)} />
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          ),
        },
        {
          value: 'code',
          label: 'Code',
          content: (
            <div className="grid gap-3">
              {changed && <p className="text-g-body-sm text-g-muted">With your settings from the preview.</p>}
              {codeError && (
                <p role="alert" className="text-g-body-sm text-g-error">
                  {codeError}
                </p>
              )}
              <CodeBlock title="example.tsx" lang="tsx" code={code} maxHeight={640} numbers />
            </div>
          ),
        },
        { value: 'props', label: 'Props', content: <PropsTable props={item.props} /> },
        {
          value: 'variants',
          label: 'Variants',
          content: (
            <div className="grid gap-8">
              {demo && !selects.length && (
                <p className="text-g-body-sm text-g-muted">
                  This component has one look. Its states are in the next tab.
                </p>
              )}
              {demo &&
                selects.map(([k, c]) => (
                  <section key={k} aria-label={words(k)}>
                    <h2 className="mb-3 text-g-h6">{words(k)}</h2>
                    <div className="grid gap-4">
                      {(c as Extract<Control, { type: 'select' }>).options.map((o) => (
                        <Row key={o} title={o}>
                          <Live demo={demo} values={{ [k]: o }} />
                        </Row>
                      ))}
                    </div>
                  </section>
                ))}
            </div>
          ),
        },
        {
          value: 'states',
          label: 'States',
          content: (
            <div className="grid gap-6">
              {demo &&
                item.states.map((s) => (
                  <Row key={s} title={s}>
                    <Live demo={demo} values={demo.states[s]} />
                  </Row>
                ))}
              {item.interactions.length > 0 && (
                <p className="text-g-body-sm text-g-muted">
                  Also drawn, and live above: {item.interactions.join(', ')}. Point at it, press it, or reach it with
                  Tab.
                </p>
              )}
            </div>
          ),
        },
        {
          value: 'accessibility',
          label: 'Accessibility',
          content: (
            <div className="grid max-w-[72ch] gap-4 text-g-body">
              <p>{item.notes.a11y}</p>
              {item.notes.keys && (
                <dl className="divide-y divide-g-line border-y border-g-line">
                  {Object.entries(item.notes.keys).map(([k, v]) => (
                    <div key={k} className="grid gap-1 py-2.5 sm:grid-cols-[180px_1fr]">
                      <dt className="font-g-mono text-g-code">{k}</dt>
                      <dd className="text-g-body-sm text-g-muted">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <p className="text-g-body-sm text-g-muted">
                All states of this component are checked with axe in light and dark, on a phone and on a desktop. That
                finds many problems and not all of them, so test your own screens with a screen reader too.
              </p>
            </div>
          ),
        },
        {
          value: 'installation',
          label: 'Installation',
          content: (
            <div className="grid max-w-3xl gap-4">
              <CopyCommand command={item.command} managers />
              <p className="text-g-body-sm text-g-muted">Then import it:</p>
              <CodeBlock lang="ts" title="Import" code={item.importLine} />
            </div>
          ),
        },
      ]}
    />
  );
}
