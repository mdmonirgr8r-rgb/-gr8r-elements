'use client';
import { useEffect, useMemo, useState } from 'react';
import { AgentWorkflow, type WorkflowEdgeData, type WorkflowNodeData } from '@/components/gr8r/agent-workflow';
import { IconButton } from '@/components/gr8r/button';
import { Segmented } from '@/components/gr8r/tabs';
import type { AgentStatus } from '@/lib/gr8r/types';
import { cn, formatDuration } from '@/lib/gr8r/utils';

export interface PlaybackEvent {
  /** Milliseconds from the start. */ at: number;
  node: string;
  status: AgentStatus;
  note?: string;
}
/** The state of every node at one moment of a run. */
export const stateAt = (events: readonly PlaybackEvent[], t: number) => {
  const m = new Map<string, AgentStatus>();
  for (const e of [...events].sort((a, b) => a.at - b.at)) if (e.at <= t) m.set(e.node, e.status);
  return m;
};
export interface ExecutionPlaybackProps {
  nodes: readonly WorkflowNodeData[];
  edges: readonly WorkflowEdgeData[];
  events: readonly PlaybackEvent[];
  label: string;
  height?: number;
  className?: string;
}
/** Plays a finished run again. Drag the line, or go from event to event. */
export function ExecutionPlayback({ nodes, edges, events, label, height = 340, className }: ExecutionPlaybackProps) {
  const list = useMemo(() => [...events].sort((a, b) => a.at - b.at), [events]),
    end = Math.max(1, list[list.length - 1]?.at ?? 1),
    [t, setT] = useState(0),
    [on, setOn] = useState(false),
    [rate, setRate] = useState<'1' | '2' | '4'>('1');
  useEffect(() => {
    if (!on) return;
    let last = performance.now(),
      raf = 0;
    const tick = (n: number) => {
      const d = (n - last) * +rate;
      last = n;
      setT((x) => Math.min(end, x + d));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, rate, end]);
  useEffect(() => {
    if (t >= end) setOn(false);
  }, [t, end]);
  const passed = list.filter((e) => e.at <= t).length,
    cur = list[passed - 1],
    state = useMemo(() => stateAt(list, cur?.at ?? -1), [list, cur]),
    now = useMemo(() => nodes.map((n) => ({ ...n, status: state.get(n.id) ?? ('idle' as const) })), [nodes, state]),
    name = (id: string) => nodes.find((n) => n.id === id)?.title ?? id;
  const jump = (d: 1 | -1) => {
    setOn(false);
    const e = d > 0 ? list.find((x) => x.at > t) : [...list].reverse().find((x) => x.at < (cur?.at ?? 0));
    setT(e ? e.at : d > 0 ? end : 0);
  };
  return (
    <div className={cn('@container min-w-0', className)}>
      <AgentWorkflow nodes={now} edges={edges} label={label} height={height} className="rounded-b-none" />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-b-g-lg border border-t-0 border-g-line bg-g-surface px-3 py-2">
        <div className="flex shrink-0">
          <IconButton size="sm" icon="skip-back" label="Event before" disabled={t <= 0} onClick={() => jump(-1)} />
          <IconButton
            size="sm"
            icon={on ? 'pause' : 'play'}
            label={on ? 'Pause' : 'Play'}
            onClick={() => {
              if (!on && t >= end) setT(0);
              setOn(!on);
            }}
          />
          <IconButton size="sm" icon="skip-forward" label="Next event" disabled={t >= end} onClick={() => jump(1)} />
        </div>
        <div className="relative order-last flex min-w-0 basis-full items-center @md:order-none @md:flex-1 @md:basis-0">
          <input
            type="range"
            aria-label="Moment of the run"
            aria-valuetext={`${formatDuration(t)} of ${formatDuration(end)}`}
            min={0}
            max={end}
            step={Math.max(1, Math.round(end / 500))}
            value={t}
            onChange={(e) => {
              setOn(false);
              setT(+e.target.value);
            }}
            className="h-6 w-full cursor-pointer accent-g-accent pointer-coarse:h-11"
          />
        </div>
        <span className="shrink-0 font-g-mono text-g-data text-g-muted tabular-nums">
          {formatDuration(t)} / {formatDuration(end)}
        </span>
        <Segmented
          size="sm"
          label="Speed"
          value={rate}
          onValueChange={setRate}
          options={[
            { value: '1', label: '1×' },
            { value: '2', label: '2×' },
            { value: '4', label: '4×' },
          ]}
          className="ml-auto"
        />
        <p role="status" className="basis-full truncate text-g-body-sm text-g-ink">
          {cur ? (
            <>
              {name(cur.node)}: <span className="text-g-muted">{cur.note ?? cur.status}</span>
            </>
          ) : (
            <span className="text-g-muted">Press play to see the run again</span>
          )}
        </p>
      </div>
    </div>
  );
}
