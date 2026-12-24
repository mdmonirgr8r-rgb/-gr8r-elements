'use client';
import { useState } from 'react';
import { Aura, Halftone, Mist } from '@/components/gr8r/aura';
import { Button, IconButton } from '@/components/gr8r/button';
import { Icon } from '@/components/gr8r/icon';
import { cn } from '@/lib/gr8r/utils';

export interface ImageVariation {
  id: string;
  src: string;
  /** What the picture shows. */ alt: string;
}
export interface ImageProcessingProps {
  /** The picture, and other versions of it. The first one is shown. */ images: readonly ImageVariation[];
  /** 0 to 1. The picture grows clear with it. At 1 it is done. */ progress: number;
  /** What the canvas shows before there is something to see. */ effect?: 'halftone' | 'neutral' | 'glow';
  /** What was asked for. */ prompt?: string;
  /** A sentence that says what went wrong. */ error?: string;
  onRetry?: () => void;
  onPick?: (id: string) => void;
  onDownload?: (id: string) => void;
  onStop?: () => void;
  className?: string;
}
/** A picture while it is made: from dots to the finished image, then its versions. */
export function ImageProcessing({
  images,
  progress,
  effect = 'halftone',
  prompt,
  error,
  onRetry,
  onPick,
  onDownload,
  onStop,
  className,
}: ImageProcessingProps) {
  const p = Math.min(1, Math.max(0, progress)),
    done = p >= 1 && !error,
    [at, setAt] = useState(images[0]?.id),
    now = images.find((i) => i.id === at) ?? images[0],
    seen = Math.max(0, (p - 0.3) / 0.7);
  return (
    <figure className={cn('@container min-w-0 rounded-g-xl border border-g-line bg-g-surface p-1.5 text-g-ink shadow-g-1', className)}>
      <div className="relative aspect-square overflow-hidden rounded-g-lg bg-g-raised">
        {!done && !error && effect === 'halftone' && (
          <span className="absolute inset-0" style={{ opacity: 1 - seen * 0.9 }}>
            <Halftone />
          </span>
        )}
        {!done && !error && effect === 'glow' && <Mist className="[mask:none]" />}
        {!done && !error && effect === 'neutral' && (
          <span aria-hidden className="absolute inset-0 overflow-hidden">
            <span className="absolute inset-y-0 w-1/3 animate-g-sweep bg-linear-to-r from-transparent via-g-line to-transparent" />
          </span>
        )}
        {now && !error && (
          <img
            key={now.id}
            src={now.src}
            alt={done ? now.alt : ''}
            aria-hidden={!done || undefined}
            className="absolute inset-0 size-full object-cover transition-[opacity,filter,transform] duration-500 ease-out"
            style={{
              opacity: done ? 1 : seen * 0.92,
              filter: done ? 'none' : `blur(${((1 - seen) * 16).toFixed(1)}px)`,
              transform: done ? 'none' : `scale(${(1.06 - seen * 0.06).toFixed(3)})`,
            }}
          />
        )}
        {error && (
          <div role="alert" className="absolute inset-0 grid place-content-center justify-items-center gap-3 p-5 text-center">
            <Icon name="alert-triangle" size={20} className="text-g-error" />
            <p className="max-w-56 text-g-body-sm">{error}</p>
            {onRetry && (
              <Button size="sm" variant="secondary" icon="refresh" onClick={onRetry}>
                Try again
              </Button>
            )}
          </div>
        )}
        <Aura mode="full" on={!done && !error} />
      </div>
      <figcaption className="flex min-h-10 items-center gap-2 pt-1 pr-1 pl-2 text-g-body-sm">
        {done ? (
          <>
            <span className="min-w-0 flex-1 truncate" title={prompt}>
              {prompt ?? now?.alt}
            </span>
            {onRetry && <IconButton size="sm" icon="refresh" label="Make it again" onClick={onRetry} />}
            {onDownload && now && <IconButton size="sm" icon="download" label="Download" onClick={() => onDownload(now.id)} />}
          </>
        ) : error ? (
          <span className="text-g-muted">No picture was made</span>
        ) : (
          <>
            <span aria-hidden className="size-3.5 shrink-0 animate-g-spin rounded-g-full border-[1.5px] border-g-line-strong border-t-g-ink" />
            <span role="status" className="min-w-0 flex-1 truncate">
              {p < 0.3 ? 'Reading the request' : 'Generating image'}
            </span>
            <span className="text-g-caption text-g-muted tabular-nums">{Math.round(p * 100)}%</span>
            {onStop && <IconButton size="sm" icon="close" label="Stop" onClick={onStop} />}
          </>
        )}
      </figcaption>
      {done && images.length > 1 && (
        <ul aria-label="Versions" className="grid animate-g-up grid-cols-4 gap-1.5 pt-1">
          {images.slice(0, 4).map((i, n) => (
            <li key={i.id}>
              <button
                type="button"
                aria-pressed={i.id === now?.id}
                aria-label={`Version ${n + 1}, ${i.alt}`}
                onClick={() => {
                  setAt(i.id);
                  onPick?.(i.id);
                }}
                className={cn(
                  'block aspect-square w-full cursor-pointer overflow-hidden rounded-g-md outline-none transition-[box-shadow,transform] duration-(--g-duration-fast) focus-visible:ring-2 focus-visible:ring-g-focus active:scale-[0.97]',
                  i.id === now?.id ? 'shadow-[0_0_0_2px_var(--g-surface),0_0_0_3.5px_var(--g-ink)]' : 'opacity-75 hover:opacity-100',
                )}
              >
                <img src={i.src} alt="" className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}
