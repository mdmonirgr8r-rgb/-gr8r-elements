'use client';
import { useState, type ReactNode } from 'react';
import { AgentGroup } from '@/components/gr8r/agent-avatar';
import { AgentStatus } from '@/components/gr8r/agent-status';
import { Button, IconButton } from '@/components/gr8r/button';
import { Card } from '@/components/gr8r/card';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { Progress } from '@/components/gr8r/progress';
import { TONE, type Agent, type AgentStatus as Status, type Tone } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

export interface Notice { id: string; title: string; text?: string; time?: string; icon?: IconName; tone?: Tone; action?: { label: string; onSelect: () => void } }
export interface NotificationStackProps { items: readonly Notice[]; onDismiss?: (id: string) => void; className?: string }
/** Several notices in the room of one. They fan out when opened, and stay readable one by one. */
export function NotificationStack({ items, onDismiss, className }: NotificationStackProps) {
  const [open, setOpen] = useState(false), [gone, setGone] = useState<readonly string[]>([]), list = items.filter((i) => !gone.includes(i.id)), wide = open || list.length < 2;
  if (!list.length) return <p role="status" className={cn('py-6 text-center text-g-body-sm text-g-muted', className)}>Nothing new.</p>;
  return <section aria-label={`${list.length} notifications`} className={cn('min-w-0', className)}><ul className={cn('grid grid-cols-[minmax(0,1fr)]', wide && 'gap-2')}>{list.map((n, i) => { const t = TONE[n.tone ?? 'idle'], shut = !wide && i > 0; if (!wide && i > 2) return null; return <li key={n.id} inert={shut} className="relative col-start-1 rounded-g-lg border border-g-line bg-g-surface shadow-g-1 transition-transform duration-(--g-duration-slow) ease-g-out" style={wide ? undefined : { gridRowStart: 1, zIndex: 9 - i, transform: `translateY(${i * 9}px) scale(${1 - i * 0.045})` }}><div className={cn('flex items-start gap-3 p-3.5', shut && 'invisible')}><span className={cn('grid size-8 shrink-0 place-items-center rounded-g-md', t.soft, t.text)}><Icon name={n.icon ?? 'bell'} /></span><div className="min-w-0 flex-1"><p className="text-g-label">{n.title}</p>{n.text && <p className={cn('mt-0.5 text-g-caption text-g-muted', !wide && 'line-clamp-1')}>{n.text}</p>}{n.action && wide && <Button size="sm" variant="secondary" className="mt-2.5" onClick={n.action.onSelect}>{n.action.label}</Button>}</div>{n.time && <span className="shrink-0 text-g-caption text-g-muted">{n.time}</span>}<IconButton size="sm" variant="ghost" icon="close" label={`Dismiss ${n.title}`} className="-mt-1 -mr-1" onClick={() => { setGone([...gone, n.id]); onDismiss?.(n.id); }} /></div></li>; })}</ul>{list.length > 1 && <Button size="sm" variant="ghost" className={open ? 'mt-2' : 'mt-6'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show as a stack' : `Show all ${list.length}`}</Button>}</section>;
}
export interface Tip { title: string; text: string; icon?: IconName; keys?: ReactNode }
export interface TipsPanelProps { tips: readonly Tip[]; title?: string; onClose?: () => void; className?: string }
/** Short hints, one at a time. It never comes back by itself once it is closed. */
export function TipsPanel({ tips, title = 'Tips', onClose, className }: TipsPanelProps) {
  const [at, setAt] = useState(0), [shut, setShut] = useState(false), t = tips[at]; if (shut || !t) return null;
  return <Card title={title} className={className} actions={<IconButton size="sm" variant="ghost" icon="close" label="Close the tips" onClick={() => { setShut(true); onClose?.(); }} />}><div key={at} className="flex min-h-20 animate-g-in gap-3" aria-live="polite"><Icon name={t.icon ?? 'ai-sparkle'} size={20} className="mt-0.5 text-g-accent" /><div className="min-w-0"><p className="text-g-label">{t.title}</p><p className="mt-1 text-g-body-sm text-g-muted">{t.text}</p>{t.keys && <div className="mt-2">{t.keys}</div>}</div></div><div className="mt-3 flex items-center justify-between"><span className="text-g-caption text-g-muted tabular-nums">{at + 1} of {tips.length}</span><span className="flex gap-1"><IconButton size="sm" variant="secondary" icon="chevron-left" label="Tip before" disabled={!at} onClick={() => setAt(at - 1)} /><IconButton size="sm" variant="secondary" icon="chevron-right" label="Next tip" disabled={at === tips.length - 1} onClick={() => setAt(at + 1)} /></span></div></Card>;
}
export interface ProjectCardProps { name: string; description?: string; status?: Status; agents?: readonly Agent[]; /** 0 to 1 */ progress?: number; meta?: readonly string[]; icon?: IconName; href?: string; actions?: ReactNode; className?: string }
/** One project in a list: what it is, who works on it, how far it is. */
export function ProjectCard({ name, description, status, agents, progress, meta, icon = 'folder', href, actions, className }: ProjectCardProps) {
  return <Card as="article" className={cn('relative transition-[border-color] duration-(--g-duration-fast)', href && 'hover:border-g-line-strong', className)}><div className="flex items-start gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-g-md bg-g-sunken text-g-muted"><Icon name={icon} size={18} /></span><div className="min-w-0 flex-1"><h3 className="text-g-h6 break-words">{href ? <a href={href} className="outline-none after:absolute after:inset-0 after:rounded-g-lg focus-visible:after:ring-2 focus-visible:after:ring-g-focus">{name}</a> : name}</h3>{description && <p className="mt-0.5 line-clamp-2 text-g-body-sm text-g-muted">{description}</p>}</div>{actions && <div className="relative z-1">{actions}</div>}</div>{progress !== undefined && <Progress className="mt-4" size="sm" label="Progress" value={progress * 100} valueText={`${Math.round(progress * 100)}%`} />}<div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-g-caption text-g-muted">{agents && <AgentGroup agents={[...agents]} size={24} max={4} />}{status && <AgentStatus status={status} size="sm" />}{meta?.map((m) => <span key={m}>{m}</span>)}</div></Card>;
}
