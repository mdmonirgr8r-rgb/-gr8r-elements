'use client';
import { IconButton } from '@/components/gr8r/button';
import { useControlled } from '@/lib/gr8r/hooks';
import { cn } from '@/lib/gr8r/utils';

export interface PaginationProps {
  /** Number of pages. */ pages: number;
  /** From 1. */ page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  label?: string;
  className?: string;
}
const around = (n: number, at: number) => {
  const s = new Set([1, n, at - 1, at, at + 1].filter((x) => x >= 1 && x <= n));
  return [...s].sort((a, b) => a - b).flatMap((x, i, l) => (i && x - l[i - 1] > 1 ? [0, x] : [x]));
};
/** Page numbers on wide screens, "3 of 12" in a narrow box. */
export function Pagination({
  pages,
  page,
  defaultPage = 1,
  onPageChange,
  label = 'Pages',
  className,
}: PaginationProps) {
  const [now, set] = useControlled(page, defaultPage, onPageChange);
  return (
    <nav aria-label={label} className={cn('@container flex items-center justify-between gap-1', className)}>
      <IconButton icon="chevron-left" label="Previous page" disabled={now <= 1} onClick={() => set(now - 1)} />
      <p className="text-g-body-sm text-g-muted tabular-nums @sm:hidden">
        {now} of {pages}
      </p>
      <ul className="hidden items-center gap-0.5 @sm:flex">
        {around(pages, now).map((p, i) => (
          <li key={p || `gap${i}`}>
            {p ? (
              <button
                type="button"
                aria-label={`Page ${p}`}
                aria-current={p === now ? 'page' : undefined}
                onClick={() => set(p)}
                className={cn(
                  'h-9 min-w-9 cursor-pointer rounded-g-md px-2 text-g-body-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-g-focus pointer-coarse:h-11 pointer-coarse:min-w-11',
                  p === now ? 'bg-g-hover font-medium text-g-ink' : 'text-g-muted hover:bg-g-hover hover:text-g-ink',
                )}
              >
                {p}
              </button>
            ) : (
              <span aria-hidden className="px-1 text-g-faint">
                …
              </span>
            )}
          </li>
        ))}
      </ul>
      <IconButton icon="chevron-right" label="Next page" disabled={now >= pages} onClick={() => set(now + 1)} />
    </nav>
  );
}
