import type { ReactNode } from 'react';

export type Control = { type: 'select'; options: readonly string[]; value: string } | { type: 'text'; value: string } | { type: 'bool'; value: boolean } | { type: 'number'; value: number; min: number; max: number; step: number };
export type Controls = Record<string, Control>;
export type Values<C extends Controls> = { [K in keyof C]: C[K] extends { type: 'select'; options: readonly (infer O)[] } ? O : C[K] extends { type: 'text' } ? string : C[K] extends { type: 'bool' } ? boolean : number };
export type AnyValues = Record<string, string | number | boolean>;
export interface Demo { controls: Controls; render: (v: AnyValues) => ReactNode; /** Named settings, shown one under the other. */ states: Record<string, AnyValues>; /** Fills the preview from edge to edge. */ bleed?: boolean; /** Widest useful size in pixels. */ width?: number; /** Has no panel of its own, so it gets no tray in Classic. */ bare?: boolean; /** Stands well on any ground, so it needs no plate. */ free?: boolean; /** How much smaller it is shown in a card, when it needs its full width. */ card?: number }

export const pick = <const O extends readonly string[]>(options: O, value: O[number] = options[0]) => ({ type: 'select' as const, options, value });
export const text = (value: string) => ({ type: 'text' as const, value });
export const bool = (value = false) => ({ type: 'bool' as const, value });
export const num = (value: number, min = 0, max = 100, step = 1) => ({ type: 'number' as const, value, min, max, step });
export const statuses = (value: 'idle' | 'thinking' | 'running' | 'streaming' | 'waiting' | 'paused' | 'success' | 'warning' | 'error' | 'cancelled' = 'running') => pick(['idle', 'thinking', 'running', 'streaming', 'waiting', 'paused', 'success', 'warning', 'error', 'cancelled'] as const, value);

export function demo<C extends Controls>(controls: C, render: (v: Values<C>) => ReactNode, o: { states?: Record<string, Partial<Values<C>>>; bleed?: boolean; width?: number; bare?: boolean; free?: boolean; card?: number } = {}): Demo {
  return { controls, render: render as Demo['render'], states: (o.states ?? {}) as Demo['states'], bleed: o.bleed, width: o.width, bare: o.bare, free: o.free, card: o.card };
}
export const defaults = (c: Controls): AnyValues => Object.fromEntries(Object.entries(c).map(([k, x]) => [k, x.value]));
