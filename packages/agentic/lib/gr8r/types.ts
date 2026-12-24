import type { IconName } from './icons';

/** Every agent, step, tool call and workflow node is in one of these states. No AI provider is assumed anywhere. */
export const AGENT_STATUSES = [
  'idle',
  'thinking',
  'running',
  'streaming',
  'waiting',
  'paused',
  'success',
  'warning',
  'error',
  'cancelled',
] as const;
export type AgentStatus = (typeof AGENT_STATUSES)[number];
export type Tone = 'idle' | 'thinking' | 'running' | 'waiting' | 'success' | 'error';

export const STATUS: Record<AgentStatus, { label: string; icon: IconName; tone: Tone; live?: boolean }> = {
  idle: { label: 'Idle', icon: 'minus', tone: 'idle' },
  thinking: { label: 'Thinking', icon: 'brain', tone: 'thinking', live: true },
  running: { label: 'Running', icon: 'loader', tone: 'running', live: true },
  streaming: { label: 'Writing', icon: 'edit', tone: 'running', live: true },
  waiting: { label: 'Waiting for you', icon: 'hand', tone: 'waiting' },
  paused: { label: 'Paused', icon: 'pause', tone: 'idle' },
  success: { label: 'Done', icon: 'check', tone: 'success' },
  warning: { label: 'Needs a look', icon: 'alert-triangle', tone: 'waiting' },
  error: { label: 'Failed', icon: 'close', tone: 'error' },
  cancelled: { label: 'Cancelled', icon: 'stop', tone: 'idle' },
};
/** Class names are written out in full, because Tailwind only finds whole names. */
export const TONE: Record<Tone, { text: string; soft: string; solid: string; /** Like solid, softer. For bars without text on them. */ bar: string; border: string; stroke: string }> = {
  idle: {
    text: 'text-g-idle',
    soft: 'bg-g-idle-soft',
    solid: 'bg-g-idle',
    bar: 'bg-g-idle',
    border: 'border-g-idle',
    stroke: 'stroke-g-idle',
  },
  thinking: {
    text: 'text-g-thinking',
    soft: 'bg-g-thinking-soft',
    solid: 'bg-g-thinking',
    bar: 'bg-g-thinking-bar',
    border: 'border-g-thinking',
    stroke: 'stroke-g-thinking',
  },
  running: {
    text: 'text-g-running',
    soft: 'bg-g-running-soft',
    solid: 'bg-g-running',
    bar: 'bg-g-running-bar',
    border: 'border-g-running',
    stroke: 'stroke-g-running',
  },
  waiting: {
    text: 'text-g-waiting',
    soft: 'bg-g-waiting-soft',
    solid: 'bg-g-waiting',
    bar: 'bg-g-waiting-bar',
    border: 'border-g-waiting',
    stroke: 'stroke-g-waiting',
  },
  success: {
    text: 'text-g-success',
    soft: 'bg-g-success-soft',
    solid: 'bg-g-success',
    bar: 'bg-g-success-bar',
    border: 'border-g-success',
    stroke: 'stroke-g-success',
  },
  error: {
    text: 'text-g-error',
    soft: 'bg-g-error-soft',
    solid: 'bg-g-error',
    bar: 'bg-g-error-bar',
    border: 'border-g-error',
    stroke: 'stroke-g-error',
  },
};

export interface Agent {
  id: string;
  name: string;
  role?: string;
  icon?: IconName;
  image?: string;
  status?: AgentStatus;
  model?: string;
  description?: string;
  tools?: string[];
  /** One of the six data colors, 1 to 6. Chosen from the name when left out. */ color?: 1 | 2 | 3 | 4 | 5 | 6;
}
export interface Step {
  id: string;
  title: string;
  status: AgentStatus;
  agent?: string;
  detail?: string;
  at?: string | number;
  /** Milliseconds */ duration?: number;
  icon?: IconName;
  children?: Step[];
}
export type Risk = 'low' | 'medium' | 'high' | 'critical';
export interface ToolCall {
  id: string;
  name: string;
  status: AgentStatus;
  kind?: 'function' | 'api' | 'mcp';
  /** MCP server or API host */ source?: string;
  method?: string;
  url?: string;
  input?: unknown;
  output?: unknown;
  error?: { message: string; code?: string };
  duration?: number;
  at?: string | number;
}
export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  status?: AgentStatus;
  at?: string | number;
}
/** The one thing to write for a provider: turn its stream into these events. See docs/ADAPTERS.md. */
export type AgentEvent =
  | { type: 'status'; status: AgentStatus; label?: string }
  | { type: 'text'; delta: string }
  | { type: 'reasoning'; delta: string }
  | { type: 'tool'; call: ToolCall }
  | { type: 'approval'; id: string; title: string; risk: Risk; detail?: string }
  | { type: 'done' }
  | { type: 'error'; message: string };
