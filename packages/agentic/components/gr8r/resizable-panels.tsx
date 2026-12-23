'use client';
import { Fragment, useRef, useState, type ReactNode } from 'react';
import { Segmented } from '@/components/gr8r/tabs';
import { useSize } from '@/lib/gr8r/hooks';
import { cn } from '@/lib/gr8r/utils';

export interface Panel {
  id: string;
  label: string;
  content: ReactNode;
  /** Share of the width at the start, in percent. */ size: number;
  /** Pixels it never goes below. */ min?: number;
}
export interface ResizablePanelsProps {
  panels: readonly Panel[];
  /** Called with the new shares when a drag ends. Store them to open the same layout again. */ onResize?: (
    sizes: number[],
  ) => void;
  /** Below this width one panel is shown at a time. */ stackBelow?: number;
  label: string;
  className?: string;
}
/** Panels side by side with borders that can be dragged. In a narrow box one panel is open, and a switch goes to the others. */
export function ResizablePanels({ panels, onResize, stackBelow = 768, label, className }: ResizablePanelsProps) {
  const [ref, size] = useSize<HTMLDivElement>(),
    [sizes, setSizes] = useState(() => panels.map((p) => p.size)),
    [open, setOpen] = useState(panels[0]?.id),
    drag = useRef<{ i: number; x: number; from: number[] } | null>(null),
    last = useRef(sizes);
  const stacked = size.width > 0 && size.width < stackBelow;
  const move = (i: number, from: number[], px: number) => {
    const w = size.width || 1,
      sum = from.reduce((a, b) => a + b, 0),
      min = (k: number) => ((panels[k].min ?? 160) / w) * sum,
      pair = from[i] + from[i + 1],
      a = Math.max(min(i), Math.min(pair - min(i + 1), from[i] + (px / w) * sum));
    const next = from.map((s, k) => (k === i ? a : k === i + 1 ? pair - a : s));
    last.current = next;
    setSizes(next);
  };
  const end = () => {
    if (drag.current) {
      drag.current = null;
      onResize?.(last.current);
    }
  };
  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className={cn('flex h-full min-h-0 min-w-0', stacked && 'flex-col', className)}
    >
      {stacked && (
        <div className="shrink-0 border-b border-g-line p-2">
          <Segmented
            size="sm"
            label={label}
            value={open}
            onValueChange={setOpen}
            options={panels.map((p) => ({ value: p.id, label: p.label }))}
            className="w-full"
          />
        </div>
      )}
      {panels.map((p, i) => (
        <Fragment key={p.id}>
          <section
            aria-label={p.label}
            hidden={stacked && p.id !== open}
            className={cn('min-h-0 min-w-0 overflow-auto', stacked && 'flex-1')}
            style={stacked ? undefined : { flex: `${sizes[i]} 1 0` }}
          >
            {p.content}
          </section>
          {!stacked && i < panels.length - 1 && (
            <div
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label={`Border between ${p.label} and ${panels[i + 1].label}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round((sizes[i] / (sizes[i] + sizes[i + 1])) * 100)}
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { i, x: e.clientX, from: sizes };
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (d) move(d.i, d.from, e.clientX - d.x);
              }}
              onPointerUp={end}
              onPointerCancel={end}
              onKeyDown={(e) => {
                const d = { ArrowLeft: -24, ArrowRight: 24 }[e.key];
                if (d) {
                  e.preventDefault();
                  move(i, sizes, d);
                  onResize?.(last.current);
                }
              }}
              className="group relative z-(--g-z-raised) -mx-1 w-[9px] shrink-0 cursor-col-resize touch-none outline-none"
            >
              <span className="absolute inset-y-0 left-1 w-px bg-g-line transition-[width,background-color] duration-(--g-duration-fast) group-hover:w-0.5 group-hover:bg-g-line-strong group-focus-visible:w-0.5 group-focus-visible:bg-g-focus group-active:w-0.5 group-active:bg-g-accent" />
            </div>
          )}
        </Fragment>
      ))}
    </div>
  );
}
