import { Icon } from '@/components/gr8r/icon';
import { cn } from '@/lib/gr8r/utils';

export interface Citation {
  id: string;
  title: string;
  url?: string;
  /** The passage that was used. */ quote?: string;
  date?: string;
}
const host = (u?: string) => {
  try {
    return u ? new URL(u).hostname.replace(/^www\./, '') : '';
  } catch {
    return '';
  }
};
export interface CitationCardProps {
  source: Citation;
  /** Number used in the text. */ index?: number;
  className?: string;
}
export function CitationCard({ source: s, index, className }: CitationCardProps) {
  const safe = s.url && /^https?:/i.test(s.url) ? s.url : undefined,
    W = safe ? 'a' : 'div';
  return (
    <W
      {...(safe ? { href: safe, target: '_blank', rel: 'noreferrer noopener' } : {})}
      className={cn(
        'group flex min-w-0 gap-3 rounded-g-md border border-g-line bg-g-surface p-3 text-left outline-none',
        safe && 'hover:border-g-line-strong hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus',
        className,
      )}
    >
      {index !== undefined && (
        <span className="grid size-5 shrink-0 place-items-center rounded-g-xs bg-g-sunken text-g-caption font-medium text-g-muted tabular-nums">
          {index}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-g-label break-words text-g-ink">{s.title}</span>
        {s.quote && <span className="mt-1 line-clamp-3 text-g-body-sm break-words text-g-muted">{s.quote}</span>}
        <span className="mt-1.5 flex min-w-0 items-center gap-1.5 text-g-caption text-g-muted">
          <Icon name={safe ? 'globe' : 'file-text'} size={12} />
          <span className="truncate">{[host(safe) || 'Document', s.date].filter(Boolean).join(', ')}</span>
        </span>
      </span>
    </W>
  );
}
