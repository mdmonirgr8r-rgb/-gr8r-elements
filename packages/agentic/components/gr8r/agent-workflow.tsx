'use client';
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AgentAvatar } from '@/components/gr8r/agent-avatar';
import { Aura } from '@/components/gr8r/aura';
import { StatusGlyph } from '@/components/gr8r/agent-status';
import { Button, IconButton } from '@/components/gr8r/button';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { Segmented } from '@/components/gr8r/tabs';
import { bounds, connect, layered, NODE_H, NODE_W, radial, type Point } from '@/lib/gr8r/graph';
import { useControlled, useSize } from '@/lib/gr8r/hooks';
import { STATUS, TONE, type Agent, type AgentStatus } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

export interface WorkflowNodeData {
  id: string;
  title: string;
  status?: AgentStatus;
  detail?: string;
  agent?: Agent;
  icon?: IconName;
  /** Leave both out for automatic layout. */ x?: number;
  y?: number;
}
export interface WorkflowEdgeData {
  id?: string;
  from: string;
  to: string;
  /** For example the condition. */ label?: string;
  /** Taken from the nodes when left out. */ status?: AgentStatus;
}

export interface WorkflowNodeProps {
  node: WorkflowNodeData;
  selected?: boolean;
  /** Marks a node that can receive the connection being drawn. */ target?: boolean;
  className?: string;
}
/** One step. Also usable on its own, outside a canvas. */
export function WorkflowNode({ node: n, selected, target, className }: WorkflowNodeProps) {
  const s = n.status ?? 'idle';
  return (
    <div
      style={{ width: NODE_W, height: NODE_H }}
      className={cn(
        'relative flex max-w-full items-center gap-2.5 rounded-g-lg border bg-g-surface px-3 text-left transition-[border-color,box-shadow] duration-(--g-duration-base)',
        selected
          ? 'border-g-accent shadow-g-2'
          : target
            ? 'border-g-focus'
            : STATUS[s].live
              ? TONE[STATUS[s].tone].border
              : 'border-g-line-strong shadow-g-1',
        className,
      )}
    >
      {n.agent ? (
        <AgentAvatar agent={n.agent} size={30} status={n.status} decorative />
      ) : n.icon ? (
        <span className="relative grid size-8 shrink-0 place-items-center rounded-g-md bg-g-sunken text-g-ink">
          <Icon name={n.icon} size={17} />
          {n.status && <StatusGlyph status={s} size="sm" className="absolute -right-1.5 -bottom-1.5" />}
        </span>
      ) : (
        <StatusGlyph status={s} />
      )}
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-g-label leading-[1.25] break-words text-g-ink" title={n.title}>
          {n.title}
        </span>
        {n.detail && <span className="block truncate text-g-caption text-g-muted">{n.detail}</span>}
      </span>
      <Aura on={!!STATUS[s].live && !selected} className="-inset-px" />
    </div>
  );
}
export interface WorkflowEdgeProps {
  from: Point;
  to: Point;
  status?: AgentStatus;
  selected?: boolean;
  width?: number;
  height?: number;
}
/** The line between two steps. Belongs inside an <svg>. */
export function WorkflowEdge({
  from,
  to,
  status = 'idle',
  selected,
  width = NODE_W,
  height = NODE_H,
}: WorkflowEdgeProps) {
  const { d } = connect(from, to, width, height),
    s = STATUS[status];
  return (
    <g fill="none">
      <path
        d={d}
        strokeWidth={selected ? 2.5 : 1.75}
        className={cn(
          'transition-[stroke] duration-(--g-duration-slow)',
          selected ? 'stroke-g-accent' : status === 'idle' ? 'stroke-g-line-strong' : TONE[s.tone].stroke,
        )}
        strokeOpacity={status === 'success' && !selected ? 0.55 : 1}
        strokeDasharray={status === 'cancelled' ? '3 5' : undefined}
        markerEnd="url(#g-arrow)"
      />
      {s.live && <path d={d} strokeWidth="4.5" strokeLinecap="round" strokeDasharray="0.1 13.9" className={cn('animate-g-beads', TONE[s.tone].stroke)} />}
    </g>
  );
}
const edgeStatus = (e: WorkflowEdgeData, by: Map<string, WorkflowNodeData>): AgentStatus => {
  if (e.status) return e.status;
  const a = by.get(e.from)?.status ?? 'idle',
    b = by.get(e.to)?.status ?? 'idle';
  if (a !== 'success' && a !== 'warning') return 'idle';
  return b === 'idle' ? 'idle' : b === 'paused' || b === 'waiting' ? 'success' : b;
};
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

export interface WorkflowMinimapProps {
  positions: ReadonlyMap<string, Point>;
  statuses?: ReadonlyMap<string, AgentStatus | undefined>;
  /** The visible part, in the same units as the positions. */ view: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  /** Called with the point that should be in the middle. */ onMove?: (p: Point) => void;
  width?: number;
  height?: number;
  className?: string;
}
/** The whole workflow in small. Press or drag to move the view. */
export function WorkflowMinimap({
  positions,
  statuses,
  view,
  onMove,
  width = 148,
  height = 92,
  className,
}: WorkflowMinimapProps) {
  const b = bounds(positions),
    x0 = Math.min(b.x, view.x),
    y0 = Math.min(b.y, view.y),
    w = Math.max(b.x + b.width, view.x + view.width) - x0,
    h = Math.max(b.y + b.height, view.y + view.height) - y0,
    k = Math.min((width - 12) / w, (height - 12) / h),
    ox = (width - w * k) / 2,
    oy = (height - h * k) / 2;
  const go = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    onMove?.({ x: (e.clientX - r.left - ox) / k + x0, y: (e.clientY - r.top - oy) / k + y0 });
  };
  return (
    <svg
      aria-hidden
      width={width}
      height={height}
      onPointerDown={(e) => {
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        go(e);
      }}
      onPointerMove={(e) => {
        if (e.buttons) go(e);
      }}
      className={cn('touch-none rounded-g-md border border-g-line bg-g-raised', onMove && 'cursor-pointer', className)}
    >
      <g transform={`translate(${ox} ${oy}) scale(${k}) translate(${-x0} ${-y0})`}>
        {[...positions].map(([id, p]) => {
          const s = statuses?.get(id);
          return (
            <rect
              key={id}
              x={p.x}
              y={p.y}
              width={NODE_W}
              height={NODE_H}
              rx={12}
              fill="currentColor"
              className={s && s !== 'idle' ? TONE[STATUS[s].tone].text : 'text-g-line-strong'}
            />
          );
        })}
        <rect
          x={view.x}
          y={view.y}
          width={view.width}
          height={view.height}
          rx={8 / k / 4}
          fill="currentColor"
          fillOpacity=".07"
          stroke="currentColor"
          strokeWidth={1.5 / k}
          className="text-g-accent"
        />
      </g>
    </svg>
  );
}
export interface AgentWorkflowProps {
  nodes: readonly WorkflowNodeData[];
  edges: readonly WorkflowEdgeData[];
  /** What the workflow does. Read aloud. */
  label: string;
  direction?: 'right' | 'down';
  /** `radial` puts the best connected node in the middle. */ layout?: 'layered' | 'radial';
  selected?: string;
  onSelect?: (id: string) => void;
  /** Allows new connections: drag from the dot of a node, or select a node and press C. */
  onConnect?: (from: string, to: string) => void;
  /** Allows deleting the selected node's connection list entries. */
  onDisconnect?: (from: string, to: string) => void;
  /** Allows moving nodes. */
  onMove?: (id: string, p: Point) => void;
  /** Return false for connections that make no sense. */
  canConnect?: (from: string, to: string) => boolean;
  /** `auto` shows a list in a narrow box and the canvas in a wide one. */
  view?: 'auto' | 'canvas' | 'list';
  minimap?: boolean;
  height?: number | string;
  toolbar?: ReactNode;
  empty?: ReactNode;
  className?: string;
}
/** A canvas for steps and agents. Drag to move, scroll or pinch to zoom, arrow keys to walk from node to node. */
export function AgentWorkflow({
  nodes,
  edges,
  label,
  direction = 'right',
  layout = 'layered',
  selected,
  onSelect,
  onConnect,
  onDisconnect,
  onMove,
  canConnect,
  view: want = 'auto',
  minimap = true,
  height = 420,
  toolbar,
  empty = 'This workflow has no steps yet',
  className,
}: AgentWorkflowProps) {
  const uid = useId(),
    [sel, setSel] = useControlled(selected, '', onSelect),
    [ref, size] = useSize<HTMLDivElement>(),
    [pick, setPick] = useState<'canvas' | 'list' | null>(null),
    mode = pick ?? (want === 'auto' ? (size.width > 0 && size.width < 448 ? 'list' : 'canvas') : want);
  const [cam, setCam] = useState({ x: 0, y: 0, k: 1 }),
    [linking, setLinking] = useState<string | null>(null),
    [ghost, setGhost] = useState<Point | null>(null),
    [said, setSaid] = useState(''),
    [moved, setMoved] = useState<{ id: string; p: Point } | null>(null);
  const touched = useRef(false),
    pts = useRef(new Map<number, Point>()),
    camRef = useRef(cam);
  camRef.current = cam;
  const by = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]),
    shape = nodes.map((n) => `${n.id},${n.x},${n.y}`).join('|') + edges.map((e) => `${e.from}>${e.to}`).join('|');
  const auto = useMemo(
      () =>
        layout === 'radial'
          ? radial(nodes, edges)
          : layered(nodes, edges, { direction, gapMain: edges.some((e) => e.label) ? 128 : 72 }),
      [shape, layout, direction],
    ),
    pos = useMemo(() => (moved ? new Map(auto).set(moved.id, moved.p) : auto), [auto, moved]),
    box = useMemo(() => bounds(pos), [pos]);
  const live = useMemo(() => edges.filter((e) => pos.has(e.from) && pos.has(e.to)), [edges, pos]);
  /* Whole pixels keep lines and icons sharp. */
  const look = (x: number, y: number, k: number) => setCam({ x: Math.round(x), y: Math.round(y), k });
  const fit = useCallback(() => {
    if (!size.width || !size.height) return;
    const k = clamp(Math.min((size.width - 80) / box.width, (size.height - 48) / box.height), 0.3, 1);
    look(
      24 + Math.max(0, (size.width - 80 - box.width * k) / 2) - box.x * k,
      (size.height - box.height * k) / 2 - box.y * k,
      k,
    );
  }, [size.width, size.height, box]);
  /* Opens readable: when everything together would be too small, it starts at the step that needs attention. */
  const open = useCallback(() => {
    if (!size.width || !size.height) return;
    const all = Math.min((size.width - 80) / box.width, (size.height - 48) / box.height);
    if (all >= 0.7) return fit();
    const k = 0.8,
      n =
        nodes.find((x) => x.id === sel) ??
        nodes.find((x) => x.status && STATUS[x.status].live) ??
        nodes.find((x) => x.status === 'waiting' || x.status === 'error') ??
        nodes[0],
      p = pos.get(n?.id ?? '');
    if (!p) return fit();
    const place = (at: number, from: number, len: number, view: number) => {
      const room = view - len * k;
      return room >= 0 ? room / 2 - from * k : clamp(view / 2 - at * k, view - 24 - (from + len) * k, 24 - from * k);
    };
    look(
      place(p.x + NODE_W / 2, box.x, box.width, size.width),
      place(p.y + NODE_H / 2, box.y, box.height, size.height),
      k,
    );
  }, [size.width, size.height, box, fit, nodes, sel, pos]);
  useLayoutEffect(() => {
    if (!touched.current)
      open(); /* eslint-disable-next-line react-hooks/exhaustive-deps -- a new selection must not move the view */
  }, [size.width, size.height, box, mode]);
  const zoom = useCallback(
    (f: number, cx?: number, cy?: number) => {
      touched.current = true;
      setCam((c) => {
        const k = clamp(c.k * f, 0.25, 2),
          px = cx ?? size.width / 2,
          py = cy ?? size.height / 2;
        return { k, x: px - ((px - c.x) * k) / c.k, y: py - ((py - c.y) * k) / c.k };
      });
    },
    [size],
  );
  /* React listens to the wheel passively, which would also scroll the page. */
  useEffect(() => {
    const el = ref.current;
    if (!el || mode !== 'canvas') return;
    const w = (e: WheelEvent) => {
      const r = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        zoom(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
      } else if (el.contains(document.activeElement)) {
        e.preventDefault();
        touched.current = true;
        setCam((c) => ({ ...c, x: c.x - e.deltaX, y: c.y - e.deltaY }));
      }
    };
    el.addEventListener('wheel', w, { passive: false });
    return () => el.removeEventListener('wheel', w);
  }, [zoom, mode, ref]);
  const world = (e: { clientX: number; clientY: number }): Point => {
    const r = ref.current!.getBoundingClientRect(),
      c = camRef.current;
    return { x: (e.clientX - r.left - c.x) / c.k, y: (e.clientY - r.top - c.y) / c.k };
  };
  const hit = (p: Point) =>
    nodes.find((n) => {
      const q = pos.get(n.id)!;
      return p.x >= q.x - 8 && p.x <= q.x + NODE_W + 8 && p.y >= q.y - 8 && p.y <= q.y + NODE_H + 8;
    });
  const allowed = (a: string, b: string) =>
    a !== b && !edges.some((e) => e.from === a && e.to === b) && (canConnect?.(a, b) ?? true);
  const join = (a: string, b: string) => {
    const ok = allowed(a, b);
    if (ok) onConnect?.(a, b);
    setSaid(ok ? `${by.get(a)!.title} now leads to ${by.get(b)!.title}` : 'These two cannot be connected');
    setLinking(null);
    setGhost(null);
  };
  const reveal = (id: string) => {
    const p = pos.get(id);
    if (!p || !size.width) return;
    setCam((c) => {
      const l = p.x * c.k + c.x,
        t = p.y * c.k + c.y,
        r = l + NODE_W * c.k,
        b = t + NODE_H * c.k,
        m = 24;
      return {
        ...c,
        x: c.x + (l < m ? m - l : r > size.width - m ? size.width - m - r : 0),
        y: c.y + (t < m ? m - t : b > size.height - m ? size.height - m - b : 0),
      };
    });
  };
  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const drag = (e: React.PointerEvent) => {
    const a = pts.current.get(e.pointerId);
    if (!a) return;
    const b = { x: e.clientX, y: e.clientY },
      other = [...pts.current].find(([id]) => id !== e.pointerId)?.[1];
    touched.current = true;
    if (other) {
      const r = ref.current!.getBoundingClientRect(),
        f = Math.hypot(b.x - other.x, b.y - other.y) / Math.max(1, Math.hypot(a.x - other.x, a.y - other.y));
      zoom(f, (b.x + other.x) / 2 - r.left, (b.y + other.y) / 2 - r.top);
      setCam((c) => ({ ...c, x: c.x + (b.x - a.x) / 2, y: c.y + (b.y - a.y) / 2 }));
    } else setCam((c) => ({ ...c, x: c.x + b.x - a.x, y: c.y + b.y - a.y }));
    pts.current.set(e.pointerId, b);
  };
  const up = (e: React.PointerEvent) => {
    pts.current.delete(e.pointerId);
  };
  const grab = useRef<{ id: string; dx: number; dy: number; at: Point; moved: boolean } | null>(null);
  const walk = (id: string, key: string) => {
    const p = pos.get(id)!,
      d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[key]!;
    let best = '',
      score = Infinity;
    for (const [k, q] of pos) {
      if (k === id) continue;
      const a = (q.x - p.x) * d[0] + (q.y - p.y) * d[1],
        b = Math.abs((q.x - p.x) * d[1]) + Math.abs((q.y - p.y) * d[0]);
      if (a > 4 && a + b * 2 < score) {
        score = a + b * 2;
        best = k;
      }
    }
    if (best) {
      document.getElementById(`${uid}-${best}`)?.focus({ preventScroll: true });
      reveal(best);
    }
  };
  const nodeKey = (e: React.KeyboardEvent, n: WorkflowNodeData) => {
    if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      walk(n.id, e.key);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (linking && linking !== n.id) join(linking, n.id);
      else setSel(n.id);
    } else if (onConnect && e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      setLinking(n.id);
      setSaid(`Connecting from ${n.title}. Move to another step and press Enter, or Escape to stop.`);
    } else if (e.key === 'Escape' && linking) {
      e.stopPropagation();
      setLinking(null);
      setGhost(null);
      setSaid('Stopped connecting');
    } else if (e.key === '+' || e.key === '=') zoom(1.2);
    else if (e.key === '-') zoom(1 / 1.2);
    else if (e.key === '0') {
      touched.current = true;
      fit();
    }
  };
  /* The order of the work, not of the drawing. */
  const ranked = useMemo(() => {
      const at = layered(
        nodes.map((n) => ({ id: n.id })),
        edges,
      );
      return [...at].sort(([, a], [, b]) => a.x - b.x || a.y - b.y).map(([id]) => id);
    }, [shape]),
    order = useMemo(() => ranked.flatMap((id) => by.get(id) ?? []), [ranked, by]),
    cur = by.get(sel),
    tab = by.has(sel) ? sel : order[0]?.id;
  const words = (n: WorkflowNodeData) => {
    const to = live.filter((e) => e.from === n.id).map((e) => by.get(e.to)!.title);
    return `${n.status ? `, ${STATUS[n.status].label}` : ''}${to.length ? `, leads to ${to.join(' and ')}` : ''}`;
  };
  if (!nodes.length)
    return (
      <div
        className={cn(
          'grid min-h-40 place-items-center rounded-g-lg border border-g-line bg-g-surface p-6 text-g-body-sm text-g-muted',
          className,
        )}
      >
        {empty}
      </div>
    );
  return (
    <section
      aria-label={label}
      className={cn('flex min-w-0 flex-col overflow-hidden rounded-g-lg border border-g-line bg-g-surface', className)}
    >
      <header className="flex flex-wrap items-center gap-2 border-b border-g-line px-3 py-2">
        <h3 className="min-w-0 flex-1 basis-32 truncate pl-1 text-g-label text-g-ink">{label}</h3>
        {toolbar}
        <Segmented
          size="sm"
          label="View"
          value={mode}
          onValueChange={setPick}
          options={[
            { value: 'canvas', label: 'Canvas', icon: 'workflow', iconOnly: true },
            { value: 'list', label: 'List', icon: 'list', iconOnly: true },
          ]}
        />
      </header>
      <div
        ref={ref}
        data-canvas={mode === 'canvas' ? '' : undefined}
        style={{ height: mode === 'canvas' ? height : undefined }}
        className={cn('relative min-w-0', mode === 'canvas' && 'overflow-hidden bg-g-raised')}
      >
        {mode === 'list' ? (
          <ol className="grid">
            {order.map((n) => {
              const next = live.filter((e) => e.from === n.id);
              return (
                <li key={n.id} className="border-b border-g-line last:border-0">
                  <button
                    type="button"
                    aria-pressed={sel === n.id}
                    onClick={() => (linking && linking !== n.id ? join(linking, n.id) : setSel(n.id))}
                    className={cn(
                      'flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left outline-none hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset',
                      sel === n.id && 'bg-g-hover',
                    )}
                  >
                    <StatusGlyph status={n.status ?? 'idle'} label={STATUS[n.status ?? 'idle'].label} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-g-label break-words text-g-ink">{n.title}</span>
                      {(n.detail || n.agent) && (
                        <span className="block text-g-body-sm break-words text-g-muted">
                          {n.agent && !n.detail?.includes(n.agent.name)
                            ? [n.agent.name, n.detail].filter(Boolean).join(', ')
                            : n.detail}
                        </span>
                      )}
                      {next.length > 0 && (
                        <span className="mt-1 block text-g-caption break-words text-g-muted">
                          Then {next.map((e) => `${by.get(e.to)!.title}${e.label ? ` (${e.label})` : ''}`).join(', ')}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        ) : (
          <div
            onPointerDown={down}
            onPointerMove={(e) => {
              drag(e);
              if (linking) setGhost(world(e));
            }}
            onPointerUp={up}
            onPointerCancel={up}
            className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
            style={{
              backgroundImage: 'radial-gradient(var(--g-line) 1px, transparent 1px)',
              backgroundSize: `${20 * cam.k}px ${20 * cam.k}px`,
              backgroundPosition: `${cam.x}px ${cam.y}px`,
            }}
          >
            <div
              role="group"
              aria-label={`${label}, ${nodes.length} steps. Arrow keys move between them.`}
              className="absolute top-0 left-0 origin-top-left"
              style={{ transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.k})` }}
            >
              <svg
                aria-hidden
                className="pointer-events-none absolute top-0 left-0 overflow-visible"
                width="1"
                height="1"
              >
                <defs>
                  <marker
                    id="g-arrow"
                    viewBox="0 0 8 8"
                    refX="7"
                    refY="4"
                    markerWidth="8"
                    markerHeight="8"
                    markerUnits="userSpaceOnUse"
                    orient="auto"
                  >
                    <path
                      d="M1 1l6 3-6 3"
                      fill="none"
                      stroke="context-stroke"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </marker>
                </defs>
                {live.map((e) => (
                  <WorkflowEdge
                    key={e.id ?? `${e.from}-${e.to}`}
                    from={pos.get(e.from)!}
                    to={pos.get(e.to)!}
                    status={edgeStatus(e, by)}
                    selected={!!sel && (e.from === sel || e.to === sel)}
                  />
                ))}
                {linking && ghost && (
                  <path
                    d={`M${pos.get(linking)!.x + (direction === 'right' ? NODE_W : NODE_W / 2)} ${pos.get(linking)!.y + (direction === 'right' ? NODE_H / 2 : NODE_H)}L${ghost.x} ${ghost.y}`}
                    fill="none"
                    className="stroke-g-focus"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                  />
                )}
              </svg>
              {live.map((e) => {
                if (!e.label) return null;
                const m = connect(pos.get(e.from)!, pos.get(e.to)!).mid;
                return (
                  <span
                    key={`l${e.from}-${e.to}`}
                    aria-hidden
                    className="pointer-events-none absolute max-w-28 -translate-1/2 truncate rounded-g-xs border border-g-line bg-g-surface px-1.5 text-g-caption text-g-muted"
                    style={{ left: m.x, top: m.y }}
                  >
                    {e.label}
                  </span>
                );
              })}
              {order.map((n) => {
                const p = pos.get(n.id)!;
                return (
                  <div key={n.id} className="absolute" style={{ left: p.x, top: p.y }}>
                    <button
                      type="button"
                      id={`${uid}-${n.id}`}
                      tabIndex={n.id === tab ? 0 : -1}
                      aria-pressed={sel === n.id}
                      onKeyDown={(e) => nodeKey(e, n)}
                      onFocus={(e) => {
                        if (e.currentTarget.matches(':focus-visible')) reveal(n.id);
                      }}
                      onClick={() => {
                        if (grab.current?.moved) {
                          grab.current = null;
                          return;
                        }
                        if (linking && linking !== n.id) join(linking, n.id);
                        else setSel(n.id);
                      }}
                      onPointerDown={(e) => {
                        if (!onMove || linking) {
                          e.stopPropagation();
                          return;
                        }
                        e.stopPropagation();
                        const w = world(e);
                        grab.current = {
                          id: n.id,
                          dx: w.x - p.x,
                          dy: w.y - p.y,
                          at: { x: e.clientX, y: e.clientY },
                          moved: false,
                        };
                        e.currentTarget.setPointerCapture(e.pointerId);
                      }}
                      onPointerMove={(e) => {
                        const g = grab.current;
                        if (!g || !e.buttons) return;
                        if (!g.moved && Math.hypot(e.clientX - g.at.x, e.clientY - g.at.y) < 5) return;
                        g.moved = true;
                        touched.current = true;
                        const w = world(e);
                        setMoved({ id: g.id, p: { x: Math.round(w.x - g.dx), y: Math.round(w.y - g.dy) } });
                      }}
                      onPointerUp={() => {
                        if (grab.current?.moved && moved) onMove?.(moved.id, moved.p);
                      }}
                      className="block cursor-pointer rounded-g-lg outline-none focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-offset-2 focus-visible:ring-offset-g-raised"
                    >
                      <WorkflowNode node={n} selected={sel === n.id} target={!!linking && allowed(linking, n.id)} />
                      <span className="sr-only">{words(n)}</span>
                    </button>
                    {onConnect && (
                      <span
                        aria-hidden
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          e.currentTarget.setPointerCapture(e.pointerId);
                          setLinking(n.id);
                          setGhost(world(e));
                        }}
                        onPointerMove={(e) => {
                          if (linking === n.id && e.buttons) setGhost(world(e));
                        }}
                        onPointerUp={(e) => {
                          e.stopPropagation();
                          const t = hit(world(e));
                          if (t && t.id !== n.id) join(n.id, t.id);
                          else {
                            setLinking(null);
                            setGhost(null);
                          }
                        }}
                        className={cn(
                          'absolute grid size-6 cursor-crosshair touch-none place-items-center pointer-coarse:size-11',
                          direction === 'right'
                            ? 'top-1/2 right-0 translate-x-1/2 -translate-y-1/2'
                            : 'bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2',
                        )}
                      >
                        <span className="size-3 rounded-g-full border-2 border-g-surface bg-g-faint hover:bg-g-accent" />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute right-3 bottom-3 flex cursor-default items-end gap-2"
            >
              {minimap && size.width > 560 && nodes.length > 3 && (
                <WorkflowMinimap
                  positions={pos}
                  statuses={new Map(nodes.map((n) => [n.id, n.status]))}
                  view={{
                    x: -cam.x / cam.k,
                    y: -cam.y / cam.k,
                    width: size.width / cam.k,
                    height: size.height / cam.k,
                  }}
                  onMove={(p) => {
                    touched.current = true;
                    setCam((c) => ({ ...c, x: size.width / 2 - p.x * c.k, y: size.height / 2 - p.y * c.k }));
                  }}
                />
              )}
              <div
                role="group"
                aria-label="Zoom"
                className="flex flex-col rounded-g-md border border-g-line bg-g-surface shadow-g-1"
              >
                <IconButton size="sm" icon="plus" label="Zoom in" onClick={() => zoom(1.25)} />
                <IconButton size="sm" icon="minus" label="Zoom out" onClick={() => zoom(0.8)} />
                <IconButton
                  size="sm"
                  icon="expand"
                  label="Show everything"
                  onClick={() => {
                    touched.current = true;
                    fit();
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
      {cur && (onConnect || onDisconnect) && (
        <footer className="flex flex-wrap items-center gap-2 border-t border-g-line px-3 py-2 text-g-body-sm">
          {linking ? (
            <>
              <span className="min-w-0 flex-1 text-g-muted">Choose the step that follows {by.get(linking)?.title}</span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setLinking(null);
                  setGhost(null);
                }}
              >
                Cancel
              </Button>
            </>
          ) : (
            <>
              <span className="min-w-0 truncate pl-1 font-medium text-g-ink">{cur.title}</span>
              {onConnect && (
                <Button
                  size="sm"
                  icon="link"
                  onClick={() => {
                    setLinking(cur.id);
                    setSaid(`Connecting from ${cur.title}`);
                  }}
                >
                  Connect to
                </Button>
              )}
              {onDisconnect &&
                live
                  .filter((e) => e.from === cur.id)
                  .map((e) => (
                    <Button
                      key={e.to}
                      size="sm"
                      variant="ghost"
                      iconEnd="close"
                      aria-label={`Remove the connection to ${by.get(e.to)!.title}`}
                      onClick={() => onDisconnect(e.from, e.to)}
                    >
                      <span className="max-w-40 truncate">{by.get(e.to)!.title}</span>
                    </Button>
                  ))}
            </>
          )}
        </footer>
      )}
      <span role="status" className="sr-only">
        {said}
      </span>
    </section>
  );
}
export type AgentGraphProps = Omit<AgentWorkflowProps, 'layout' | 'onConnect' | 'onDisconnect'>;
/** Any relations, from top to bottom, to read and not to edit. */
export const AgentGraph = ({ direction = 'down', ...p }: AgentGraphProps) => (
  <AgentWorkflow direction={direction} {...p} />
);
export interface AgentNetworkProps extends Omit<
  AgentWorkflowProps,
  'nodes' | 'edges' | 'layout' | 'direction' | 'onConnect' | 'onDisconnect'
> {
  agents: readonly Agent[];
  /** Who talks to whom. */ links: readonly WorkflowEdgeData[];
}
/** Agents and who talks to whom. The one with most links stands in the middle. */
export function AgentNetwork({ agents, links, ...p }: AgentNetworkProps) {
  const nodes = useMemo(
    () => agents.map((a) => ({ id: a.id, title: a.name, agent: a, status: a.status, detail: a.role })),
    [agents],
  );
  return <AgentWorkflow layout="radial" nodes={nodes} edges={links} {...p} />;
}
