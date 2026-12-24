'use client';
import { useMemo, useState, type ReactNode } from 'react';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { bounds, connect, layered, radial } from '@/lib/gr8r/graph';
import { useControlled, useSize } from '@/lib/gr8r/hooks';
import { TONE, type Tone } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

export interface MapNode { id: string; label: string; detail?: string; icon?: IconName; tone?: Tone; shape?: 'box' | 'pill' | 'circle' | 'diamond' | 'bar'; x?: number; y?: number; /** Drawn quietly, for what did not happen. */ faded?: boolean }
export interface MapEdge { from: string; to: string; label?: string; tone?: Tone; /** Something moves along it now. */ active?: boolean; dashed?: boolean }
export interface NodeMapProps {
  /** Read aloud before the parts. */ label: string;
  nodes: readonly MapNode[];
  edges: readonly MapEdge[];
  /** Where places come from when a node has none. */ layout?: 'right' | 'down' | 'radial';
  width?: number;
  height?: number;
  gapMain?: number;
  gapCross?: number;
  selected?: string;
  onSelect?: (id: string) => void;
  /** Shown under the map for the chosen node. */ renderDetail?: (n: MapNode) => ReactNode;
  className?: string;
}
/** Boxes and lines for plans, memories and causes. It shrinks to fit, and scrolls before the text gets too small. */
export function NodeMap({ label, nodes, edges, layout = 'right', width = 150, height = 52, gapMain = 56, gapCross = 20, selected, onSelect, renderDetail, className }: NodeMapProps) {
  const [box, size] = useSize<HTMLDivElement>(), [now, pick] = useControlled(selected, '', onSelect), [over, setOver] = useState(''), can = !!(onSelect || renderDetail), focus = over || now;
  const pos = useMemo(() => (nodes.every((n) => n.x !== undefined && n.y !== undefined) ? new Map(nodes.map((n) => [n.id, { x: n.x!, y: n.y! }])) : layout === 'radial' ? radial(nodes, edges, { width, height }) : layered(nodes, edges, { direction: layout, width, height, gapMain, gapCross })), [nodes, edges, layout, width, height, gapMain, gapCross]);
  const b = bounds(pos, width, height), pad = 10, W = b.width + pad * 2, H = b.height + pad * 2, k = size.width ? Math.min(1, Math.max(0.72, size.width / W)) : 1, near = (e: MapEdge) => !focus || e.from === focus || e.to === focus, linked = new Set(edges.filter(near).flatMap((e) => [e.from, e.to])), chosen = nodes.find((n) => n.id === now);
  return (
    <div className={cn('min-w-0', className)}>
      <div ref={box} role="group" aria-label={label} tabIndex={size.width && W * k > size.width + 1 ? 0 : undefined} className="overflow-x-auto rounded-g-md outline-none [scrollbar-width:thin] focus-visible:ring-2 focus-visible:ring-g-focus">
        <div className="relative mx-auto" style={{ width: W * k, height: H * k }}>
          <div className="absolute top-0 left-0 origin-top-left" style={{ width: W, height: H, transform: `scale(${k})` }}>
            <svg aria-hidden width={W} height={H} className="absolute inset-0 overflow-visible">
              {edges.map((e, i) => { const p = pos.get(e.from), q = pos.get(e.to); if (!p || !q) return null; const c = connect({ x: p.x - b.x + pad, y: p.y - b.y + pad }, { x: q.x - b.x + pad, y: q.y - b.y + pad }, width, height), s = e.tone ? TONE[e.tone].stroke : 'stroke-g-line-strong'; return <g key={i} className={cn('transition-opacity duration-(--g-duration-base)', !near(e) && 'opacity-20')}><path d={c.d} fill="none" strokeWidth={e.active ? 3.4 : 1.5} strokeDasharray={e.active ? '0.1 6.9' : e.dashed ? '5 5' : undefined} strokeLinecap={e.active ? 'round' : undefined} className={cn(s, e.active && 'animate-g-beads')} /></g>; })}
            </svg>
            <ul>{nodes.map((n) => { const p = pos.get(n.id)!, t = TONE[n.tone ?? 'idle'], sh = n.shape ?? 'box', El = can ? 'button' : 'div'; return <li key={n.id} className={cn('absolute transition-opacity duration-(--g-duration-base)', focus && n.id !== focus && !linked.has(n.id) && 'opacity-35')} style={{ left: p.x - b.x + pad, top: p.y - b.y + pad, width, height }}>
              <El {...(can ? { type: 'button' as const, 'aria-pressed': now === n.id, onClick: () => pick(now === n.id ? '' : n.id) } : {})} onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(n.id)} onPointerLeave={() => setOver('')} className={cn('relative flex size-full min-w-0 items-center gap-2 border px-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-g-focus', can && 'cursor-pointer', sh === 'pill' || sh === 'circle' ? 'justify-center rounded-g-full text-center' : sh === 'bar' ? 'justify-center rounded-g-xs text-center' : 'rounded-g-md', n.tone && n.tone !== 'idle' ? cn(t.soft, t.border) : 'border-g-line-strong bg-g-surface', sh === 'diamond' && 'rounded-g-xl border-dashed', n.faded && 'border-dashed bg-transparent opacity-60', now === n.id && 'ring-2 ring-g-focus')}>
                {n.icon && <Icon name={n.icon} size={16} className={n.tone && n.tone !== 'idle' ? t.text : 'text-g-muted'} />}
                <span className="min-w-0"><span className={cn('line-clamp-2 text-g-caption leading-[1.25] font-medium text-g-ink', n.detail && 'line-clamp-1')}>{n.label}</span>{n.detail && <span className="block truncate text-g-caption leading-tight text-g-ink">{n.detail}</span>}</span>
              </El></li>; })}</ul>
            {edges.map((e, i) => { const p = pos.get(e.from), q = pos.get(e.to); if (!e.label || !p || !q) return null; const m = connect(p, q, width, height).mid; return <span key={i} className={cn('absolute max-w-28 -translate-x-1/2 -translate-y-1/2 truncate rounded-g-xs bg-g-surface px-1 text-g-caption text-g-muted', !near(e) && 'opacity-20')} style={{ left: m.x - b.x + pad, top: m.y - b.y + pad }}>{e.label}</span>; })}
          </div>
        </div>
      </div>
      <ul className="sr-only">{edges.map((e, i) => { const n = (x: string) => nodes.find((m) => m.id === x)?.label ?? x; return <li key={i}>{`${n(e.from)} leads to ${n(e.to)}${e.label ? `, ${e.label}` : ''}`}</li>; })}</ul>
      {renderDetail && <div aria-live="polite" className="mt-3 min-h-11 border-t border-g-line pt-3 text-g-body-sm text-g-muted">{chosen ? renderDetail(chosen) : 'Choose a part to read more.'}</div>}
    </div>
  );
}
