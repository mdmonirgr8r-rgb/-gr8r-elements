'use client';
import { useId, useRef, useState, type ReactNode } from 'react';
import { IconButton } from '@/components/gr8r/button';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { Textarea } from '@/components/gr8r/input';
import { useControlled } from '@/lib/gr8r/hooks';
import { cn, formatNumber } from '@/lib/gr8r/utils';

export interface Attachment {
  id: string;
  name: string;
  /** Bytes */ size?: number;
  /** Picture address, for images. */ preview?: string;
  /** 0 to 1 while it uploads. */ progress?: number;
  error?: string;
}
const bytes = (n: number) =>
  n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`;
const kind = (n: string): IconName =>
  /\.(png|jpe?g|gif|webp|avif|svg)$/i.test(n)
    ? 'image'
    : /\.(ts|tsx|js|jsx|py|go|rs|java|css|html|json|sh)$/i.test(n)
      ? 'code'
      : /\.(csv|xlsx?|tsv)$/i.test(n)
        ? 'table'
        : 'file-text';
export interface AttachmentPreviewProps {
  file: Attachment;
  onRemove?: () => void;
  className?: string;
}
export function AttachmentPreview({ file: f, onRemove, className }: AttachmentPreviewProps) {
  const dot = f.name.lastIndexOf('.'),
    end = dot > 0 ? f.name.slice(dot) : '';
  return (
    <div
      className={cn(
        'relative flex min-w-0 max-w-[260px] items-center gap-2.5 overflow-hidden rounded-g-md border bg-g-surface p-1.5',
        f.error ? 'border-g-error' : 'border-g-line',
        className,
      )}
    >
      <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-g-sm bg-g-sunken text-g-muted">
        {f.preview ? (
          <img src={f.preview} alt="" className="size-full object-cover" />
        ) : (
          <Icon name={kind(f.name)} size={18} />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span title={f.name} className="flex text-g-body-sm text-g-ink">
          <span className="truncate">{end ? f.name.slice(0, dot) : f.name}</span>
          <span className="shrink-0">{end}</span>
        </span>
        <span className={cn('block truncate text-g-caption', f.error ? 'text-g-error' : 'text-g-muted')}>
          {f.error ??
            (f.progress !== undefined && f.progress < 1
              ? `Uploading, ${Math.round(f.progress * 100)}%`
              : f.size !== undefined
                ? bytes(f.size)
                : 'File')}
        </span>
      </span>
      {onRemove && <IconButton size="sm" icon="close" label={`Remove ${f.name}`} onClick={onRemove} />}
      {f.progress !== undefined && f.progress < 1 && (
        <span
          aria-hidden
          className="absolute bottom-0 left-0 h-0.5 bg-g-accent transition-[width]"
          style={{ width: `${f.progress * 100}%` }}
        />
      )}
    </div>
  );
}
export interface PromptSuggestionsProps {
  items: readonly (string | { label: string; prompt: string; icon?: IconName })[];
  onPick: (prompt: string) => void;
  label?: string;
  /** `stack` puts one on each line, for empty chats. */ layout?: 'wrap' | 'stack';
  className?: string;
}
export function PromptSuggestions({
  items,
  onPick,
  label = 'Suggestions',
  layout = 'wrap',
  className,
}: PromptSuggestionsProps) {
  return (
    <ul
      aria-label={label}
      className={cn('flex min-w-0 gap-2', layout === 'wrap' ? 'flex-wrap' : 'flex-col', className)}
    >
      {items.map((x) => {
        const s = typeof x === 'string' ? { label: x, prompt: x, icon: undefined } : x;
        return (
          <li key={s.label} className="max-w-full min-w-0">
            <button
              type="button"
              onClick={() => onPick(s.prompt)}
              className={cn(
                'flex min-h-9 max-w-full cursor-pointer items-center gap-2 rounded-g-md border border-g-line bg-g-surface px-3 py-1.5 text-left text-g-body-sm text-g-ink outline-none hover:border-g-line-strong hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus pointer-coarse:min-h-11',
                layout === 'stack' && 'w-full',
              )}
            >
              {s.icon && <Icon name={s.icon} size={15} className="text-g-muted" />}
              <span className="min-w-0 break-words">{s.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
export interface ContextIndicatorProps {
  used: number;
  total: number;
  /** What fills it. Shown in the text for screen readers. */ parts?: readonly { label: string; tokens: number }[];
  compact?: boolean;
  className?: string;
}
/** How full the context window is. It turns amber at 75% and red at 90%. */
export function ContextIndicator({ used, total, parts, compact = false, className }: ContextIndicatorProps) {
  const p = Math.min(1, Math.max(0, used / (total || 1))),
    r = 7,
    c = 2 * Math.PI * r,
    tone = p >= 0.9 ? 'text-g-error' : p >= 0.75 ? 'text-g-waiting' : 'text-g-muted',
    words = `${formatNumber(used)} of ${formatNumber(total)} tokens`;
  return (
    <span
      role="img"
      aria-label={`Context ${Math.round(p * 100)}% full, ${words}${parts ? `. ${parts.map((x) => `${x.label} ${formatNumber(x.tokens)}`).join(', ')}` : ''}`}
      title={parts?.map((x) => `${x.label}: ${formatNumber(x.tokens)}`).join('\n') ?? words}
      className={cn('inline-flex items-center gap-1.5 text-g-caption', tone, className)}
    >
      <svg aria-hidden width="18" height="18" viewBox="0 0 18 18" className="-rotate-90">
        <circle cx="9" cy="9" r={r} fill="none" stroke="currentColor" strokeOpacity=".22" strokeWidth="2.4" />
        <circle
          cx="9"
          cy="9"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeDasharray={`${p * c} ${c}`}
          className="transition-[stroke-dasharray] duration-(--g-duration-slow)"
        />
      </svg>
      <span aria-hidden className="whitespace-nowrap tabular-nums">
        {Math.round(p * 100)}%{!compact && ` of ${formatNumber(total)}`}
      </span>
    </span>
  );
}
export interface PromptInputProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  /** Called with the text, already trimmed. The field empties unless it is controlled. */
  onSend: (text: string) => void;
  /** The send button becomes Stop. */
  running?: boolean;
  onStop?: () => void;
  attachments?: readonly Attachment[];
  onAttach?: (files: File[]) => void;
  onRemoveAttachment?: (id: string) => void;
  accept?: string;
  /** Between attach and send: agent switcher, model, context. */
  tools?: ReactNode;
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
  autoFocus?: boolean;
  label?: string;
  className?: string;
}
/** Enter sends, Shift and Enter makes a new line. While someone writes Japanese, Chinese or Korean, Enter only confirms the word. */
export function PromptInput({
  value,
  defaultValue = '',
  onValueChange,
  onSend,
  running = false,
  onStop,
  attachments = [],
  onAttach,
  onRemoveAttachment,
  accept,
  tools,
  placeholder = 'Ask an agent to do something',
  disabled = false,
  maxLength,
  autoFocus,
  label = 'Message',
  className,
}: PromptInputProps) {
  const [text, set] = useControlled(value, defaultValue, onValueChange),
    [drop, setDrop] = useState(false),
    file = useRef<HTMLInputElement>(null),
    hint = useId();
  const busy = attachments.some((a) => a.progress !== undefined && a.progress < 1),
    can = !disabled && !running && !busy && (!!text.trim() || attachments.length > 0),
    left = maxLength ? maxLength - text.length : Infinity;
  const send = () => {
    if (!can || left < 0) return;
    onSend(text.trim());
    if (value === undefined) set('');
  };
  const take = (l: FileList | null) => {
    if (l?.length && onAttach && !disabled) onAttach([...l]);
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      onDragOver={
        onAttach &&
        ((e) => {
          e.preventDefault();
          setDrop(true);
        })
      }
      onDragLeave={onAttach && (() => setDrop(false))}
      onDrop={
        onAttach &&
        ((e) => {
          e.preventDefault();
          setDrop(false);
          take(e.dataTransfer.files);
        })
      }
      className={cn(
        '@container min-w-0 rounded-g-lg border bg-g-surface transition-colors duration-(--g-duration-fast) focus-within:border-g-focus',
        drop ? 'border-g-accent bg-g-accent-soft' : 'border-g-line-strong',
        disabled && 'opacity-60',
        className,
      )}
    >
      {attachments.length > 0 && (
        <ul aria-label="Attached files" className="flex flex-wrap gap-2 px-3 pt-3">
          {attachments.map((a) => (
            <li key={a.id} className="max-w-full min-w-0">
              <AttachmentPreview file={a} onRemove={onRemoveAttachment && (() => onRemoveAttachment(a.id))} />
            </li>
          ))}
        </ul>
      )}
      <Textarea
        rows={1}
        autoFocus={autoFocus}
        aria-label={label}
        aria-describedby={hint}
        placeholder={placeholder}
        disabled={disabled}
        value={text}
        maxHeight={220}
        onChange={(e) => set(e.target.value)}
        onPaste={(e) => {
          if (e.clipboardData.files.length) {
            e.preventDefault();
            take(e.clipboardData.files);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send();
          }
        }}
        className="min-h-12 border-0 bg-transparent px-3.5 pt-3 pb-1 focus-visible:ring-0"
      />
      <div className="flex min-w-0 items-center gap-1.5 p-2">
        {onAttach && (
          <>
            <input
              ref={file}
              type="file"
              multiple
              accept={accept}
              hidden
              onChange={(e) => {
                take(e.target.files);
                e.target.value = '';
              }}
            />
            <IconButton
              icon="paperclip"
              label="Attach files"
              disabled={disabled}
              onClick={() => file.current?.click()}
            />
          </>
        )}
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden p-0.5">{tools}</div>
        {left < 200 && (
          <span
            aria-live="polite"
            className={cn('shrink-0 text-g-caption tabular-nums', left < 0 ? 'text-g-error' : 'text-g-muted')}
          >
            {left}
          </span>
        )}
        {running ? (
          <IconButton icon="stop" label="Stop" variant="primary" onClick={onStop} />
        ) : (
          <IconButton
            type="submit"
            icon="arrow-up"
            label={busy ? 'Wait for the upload' : 'Send'}
            variant="primary"
            disabled={!can || left < 0}
          />
        )}
      </div>
      <span id={hint} className="sr-only">
        Enter sends, Shift and Enter starts a new line.
      </span>
    </form>
  );
}
