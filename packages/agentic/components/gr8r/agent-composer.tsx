'use client';
import { useEffect, useRef, useState } from 'react';
import { Aura, Halftone, Mist } from '@/components/gr8r/aura';
import { IconButton } from '@/components/gr8r/button';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { Dropdown } from '@/components/gr8r/menu';
import { useControlled } from '@/lib/gr8r/hooks';
import { cn } from '@/lib/gr8r/utils';

export interface ComposerModel {
  id: string;
  name: string;
  icon?: IconName;
}
export interface ComposerSource {
  id: string;
  label: string;
  icon?: IconName;
}
export interface AgentComposerProps {
  value?: string;
  onValueChange?: (text: string) => void;
  placeholder?: string;
  onSend: (text: string, model: string) => void;
  models?: readonly ComposerModel[];
  /** Id of the chosen model. */ model?: string;
  onModelChange?: (id: string) => void;
  /** What the agent may read for this question. */ sources?: readonly ComposerSource[];
  onRemoveSource?: (id: string) => void;
  onAddSource?: () => void;
  onAttach?: () => void;
  /** Shows the microphone. Set `listening` while it records. */ onVoice?: () => void;
  listening?: boolean;
  /** 0 to 1 for each bar, from the microphone. */ levels?: readonly number[];
  /** Work goes on: the light runs around the edge and the button stops it. */ running?: boolean;
  onStop?: () => void;
  /** How the box shows that it is active. */ effect?: 'orbit' | 'halftone' | 'pulse';
  /** Light around the edge even when nobody types. Otherwise it follows the focus. */ active?: boolean;
  className?: string;
}
/** Where a question to an agent begins: the text, the model, and what it may read. */
export function AgentComposer({
  value,
  onValueChange,
  placeholder = 'How can I help you today?',
  onSend,
  models = [],
  model,
  onModelChange,
  sources = [],
  onRemoveSource,
  onAddSource,
  onAttach,
  onVoice,
  listening = false,
  levels = [],
  running = false,
  onStop,
  effect = 'orbit',
  active = false,
  className,
}: AgentComposerProps) {
  const [text, setText] = useControlled(value, '', onValueChange),
    [chosen, setChosen] = useControlled(model, models[0]?.id ?? '', onModelChange),
    [focus, setFocus] = useState(false),
    box = useRef<HTMLTextAreaElement>(null),
    now = models.find((m) => m.id === chosen),
    lit = active || focus || running || listening,
    ready = text.trim().length > 0;
  useEffect(() => {
    const b = box.current;
    if (!b) return;
    b.style.height = 'auto';
    b.style.height = `${Math.min(200, b.scrollHeight)}px`;
  }, [text, listening]);
  const send = () => {
    if (!ready || running) return;
    onSend(text.trim(), chosen);
    setText('');
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      className={cn('@container min-w-0 rounded-[18px] border border-g-hairline bg-g-sunken text-g-ink', className)}
    >
      <div className="relative rounded-[17px] border border-g-line bg-g-surface shadow-g-1">
        <Mist on={listening} />
        {effect === 'halftone' && lit && !listening && (
          <span aria-hidden className="absolute inset-y-0 right-0 w-1/2 rounded-[inherit] [mask:linear-gradient(to_left,#000,transparent)]">
            <Halftone />
          </span>
        )}
        <div className="relative p-3">
          {listening ? (
            <div className="flex min-h-12 items-center gap-3 px-1.5">
              <p role="status" className="text-g-body text-g-muted">
                Listening
              </p>
              <span aria-hidden className="flex h-6 flex-1 items-center gap-[3px]">
                {Array.from({ length: 28 }, (_, i) => (
                  <span
                    key={i}
                    className="h-full w-[2px] rounded-g-full bg-g-ink/70 transition-transform duration-100 ease-out"
                    style={{ transform: `scaleY(${Math.max(0.1, levels[Math.floor((i / 28) * levels.length)] ?? 0)})` }}
                  />
                ))}
              </span>
            </div>
          ) : (
            <textarea
              ref={box}
              rows={1}
              aria-label="Your question"
              placeholder={placeholder}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onFocus={() => setFocus(true)}
              onBlur={() => setFocus(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send();
                }
              }}
              className="block min-h-12 w-full resize-none bg-transparent px-1.5 pt-1 text-g-body text-g-ink outline-none placeholder:text-g-muted pointer-coarse:text-[16px]"
            />
          )}
          <div className="mt-1.5 flex items-center gap-1.5">
            {onAttach && <IconButton size="sm" variant="ghost" icon="plus" label="Add a file" onClick={onAttach} className="bg-g-sunken" />}
            {models.length > 0 && (
              <Dropdown
                align="start"
                label="Model"
                items={models.map((m) => ({
                  label: m.name,
                  icon: m.icon,
                  checked: m.id === chosen,
                  onSelect: () => setChosen(m.id),
                }))}
                trigger={
                  <button
                    type="button"
                    aria-label={`Model: ${now?.name ?? 'none'}`}
                    className="inline-flex h-8 min-w-0 cursor-pointer items-center gap-1.5 rounded-g-md border border-g-line bg-g-surface px-2.5 text-g-label outline-none transition-[background-color,transform] duration-(--g-duration-fast) hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus active:scale-[0.97] pointer-coarse:h-11"
                  >
                    {now?.icon && <Icon name={now.icon} size={14} className="text-g-accent" />}
                    <span className="truncate">{now?.name}</span>
                    <Icon name="chevron-down" size={12} className="text-g-muted" />
                  </button>
                }
              />
            )}
            <span className="flex-1" />
            {onVoice && (
              <IconButton
                size="sm"
                variant="ghost"
                icon={listening ? 'close' : 'microphone'}
                label={listening ? 'Stop listening' : 'Talk'}
                onClick={onVoice}
              />
            )}
            {!listening &&
              (running && onStop ? (
                <IconButton size="sm" variant="primary" icon="stop" label="Stop" onClick={onStop} />
              ) : (
                <IconButton
                  size="sm"
                  variant="primary"
                  icon="arrow-up"
                  label="Send"
                  type="submit"
                  aria-disabled={!ready || undefined}
                />
              ))}
          </div>
        </div>
        <Aura on={lit} mode={listening ? 'full' : effect === 'pulse' ? 'pulse' : 'orbit'} />
      </div>
      {(sources.length > 0 || onAddSource) && (
        <div className="flex min-h-11 flex-wrap items-center gap-1.5 py-1.5 pr-2 pl-3">
          <span className="mr-auto inline-flex items-center gap-1.5 text-g-caption text-g-muted">
            <Icon name="database" size={13} />
            Sources
          </span>
          <ul aria-label="Sources" className="contents">
            {sources.map((s) => (
              <li
                key={s.id}
                className="inline-flex h-7 max-w-full animate-g-in items-center gap-1.5 rounded-g-sm bg-g-surface pr-1 pl-2 text-g-caption shadow-[0_0_0_1px_var(--g-hairline)] pointer-coarse:h-11"
              >
                {s.icon && <Icon name={s.icon} size={13} className="text-g-muted" />}
                <span className="truncate">{s.label}</span>
                {onRemoveSource ? (
                  <button
                    type="button"
                    aria-label={`Remove ${s.label}`}
                    onClick={() => onRemoveSource(s.id)}
                    className="grid size-6 cursor-pointer place-items-center rounded-g-xs text-g-muted outline-none hover:text-g-ink focus-visible:ring-2 focus-visible:ring-g-focus pointer-coarse:size-11"
                  >
                    <Icon name="close" size={11} />
                  </button>
                ) : (
                  <span className="w-1" />
                )}
              </li>
            ))}
          </ul>
          {onAddSource && <IconButton size="sm" variant="ghost" icon="plus" label="Add a source" onClick={onAddSource} />}
        </div>
      )}
    </form>
  );
}
