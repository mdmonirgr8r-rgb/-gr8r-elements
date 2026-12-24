'use client';
import { useId, useRef, useState } from 'react';
import { Button, IconButton } from '@/components/gr8r/button';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { useControlled } from '@/lib/gr8r/hooks';
import { cn, formatNumber } from '@/lib/gr8r/utils';

export type FileKind = 'text' | 'sheet' | 'code' | 'image' | 'folder';
export interface ContextItem { id: string; name: string; kind: FileKind; /** How much of the memory of the model it takes. */ tokens: number; /** What the agent already knows about it, in a sentence or two. */ note?: string }
export interface ContextRibbonProps {
  items: readonly ContextItem[];
  /** How many tokens the model can hold. */ room: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (text: string) => void;
  onRemove?: (id: string) => void;
  onAdd?: (files: File[]) => void;
  onSend?: (text: string) => void;
  placeholder?: string;
  className?: string;
}
const ICON: Record<FileKind, IconName> = { text: 'file-text', sheet: 'table', code: 'code', image: 'image', folder: 'folder' }, FILL = ['bg-g-data-1', 'bg-g-data-2', 'bg-g-data-3', 'bg-g-data-5', 'bg-g-data-6', 'bg-g-data-4'];
/** A message that shows what the model has to hold. Every file is a piece of the ribbon, as long as it is heavy. */
export function ContextRibbon({ items, room, value, defaultValue = '', onValueChange, onRemove, onAdd, onSend, placeholder = 'Ask something about these files', className }: ContextRibbonProps) {
  const id = useId(), [text, setText] = useControlled(value, defaultValue, onValueChange), [at, setAt] = useState<string>(), file = useRef<HTMLInputElement>(null), used = items.reduce((n, i) => n + i.tokens, 0), full = used > room, all = Math.max(room, used), now = items.find((i) => i.id === at), ready = !!text.trim() && !full;
  const send = () => { if (!ready) return; onSend?.(text.trim()); setText(''); };
  return (
    <form aria-label="Message" className={cn('g-plate min-w-0 text-g-ink', className)} onSubmit={(e) => { e.preventDefault(); send(); }}>
      <div className="flex gap-4 p-4 pb-3">
        {/* The files as a small pile of paper. The one that is chosen slides out. */}
        <div aria-hidden className="relative mt-1 mr-2 ml-3 h-20 w-15 shrink-0 max-[420px]:hidden">{items.slice(0, 5).map((i, k) => <span key={i.id} className={cn('absolute inset-x-1 bottom-1 h-16 origin-bottom rounded-[7px] border border-g-line-strong bg-g-surface p-2 shadow-g-1 transition-transform duration-(--g-duration-slow) ease-g-out', at === i.id && 'z-10')} style={{ transform: at === i.id ? 'translateY(-16px) rotate(0deg)' : `translateX(${(k - (Math.min(5, items.length) - 1) / 2) * 3}px) rotate(${(k - (Math.min(5, items.length) - 1) / 2) * 5}deg)` }}><span className={cn('block h-1.5 w-1/2 rounded-g-full', FILL[k % 6])} />{[1, 0.8, 0.9, 0.55].map((w, n) => <span key={n} className="mt-1.5 block h-[3px] rounded-g-full bg-g-line" style={{ width: `${w * 100}%` }} />)}</span>)}{!items.length && <span className="absolute inset-x-1 bottom-1 h-16 rounded-[7px] border border-dashed border-g-line-strong" />}</div>
        <div className="min-w-0 flex-1"><label htmlFor={id} className="sr-only">Message</label><textarea id={id} rows={3} value={text} placeholder={placeholder} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} className="block w-full resize-none bg-transparent text-g-body outline-none placeholder:text-g-muted" /></div>
      </div>
      <div className="px-4" onPointerLeave={() => setAt(undefined)}>
        <ul aria-label="Files in this message" className="flex h-7 items-center gap-[3px]">
          {items.map((i, k) => <li key={i.id} className="h-full min-w-6" style={{ flex: `${i.tokens} 0 0px` }}><button type="button" aria-label={`${i.name}, ${formatNumber(i.tokens)} tokens`} aria-pressed={at === i.id} onPointerEnter={(e) => e.pointerType === 'mouse' && setAt(i.id)} onFocus={() => setAt(i.id)} onClick={() => setAt(i.id)} className="group/s grid h-full w-full cursor-pointer place-items-center rounded-g-sm outline-none focus-visible:ring-2 focus-visible:ring-g-focus"><span className={cn('block w-full rounded-[4px] transition-[height,opacity] duration-(--g-duration-base) ease-g-out', FILL[k % 6], at === i.id ? 'h-5' : 'h-2.5', at && at !== i.id && 'opacity-40')} /></button></li>)}
          {room > used && <li aria-hidden className="h-2.5 rounded-[4px] [background-image:repeating-linear-gradient(115deg,var(--g-line-strong)_0_1px,transparent_1px_5px)]" style={{ flex: `${all - used} 0 0px` }} />}
        </ul>
        <div aria-live="polite" className="flex min-h-17 items-start gap-2.5 pt-1.5 text-g-caption">
          {now ? <><Icon name={ICON[now.kind]} size={15} className="mt-0.5 shrink-0 text-g-muted" /><p key={now.id} className="min-w-0 flex-1 animate-g-in"><span className="font-medium">{now.name}</span><span className="ml-2 text-g-muted tabular-nums">{Math.round((now.tokens / room) * 100)}% of the room</span>{now.note && <span className="line-clamp-2 block text-g-muted">{now.note}</span>}</p>{onRemove && <IconButton type="button" icon="close" size="sm" variant="ghost" label={`Leave out ${now.name}`} onClick={() => { onRemove(now.id); setAt(undefined); }} />}</>
            : <p className={full ? 'text-g-error' : 'text-g-muted'}>{full ? `${formatNumber(used - room)} tokens too many. Leave a file out.` : items.length ? `${items.length} ${items.length === 1 ? 'file' : 'files'}, room for ${formatNumber(room - used)} more tokens` : 'No files yet. The whole memory is free.'}</p>}
        </div>
      </div>
      <div className="flex items-center gap-2 border-t border-g-line px-3 py-2.5">{onAdd && <><input ref={file} type="file" multiple hidden onChange={(e) => { onAdd([...(e.target.files ?? [])]); e.target.value = ''; }} /><Button type="button" size="sm" variant="ghost" icon="paperclip" onClick={() => file.current?.click()}>Add files</Button></>}<Button type="submit" size="sm" className="ml-auto" iconEnd="arrow-up" disabled={!ready}>Send</Button></div>
    </form>
  );
}
