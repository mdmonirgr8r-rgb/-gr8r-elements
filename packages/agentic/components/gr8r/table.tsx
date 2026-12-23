'use client';
import { useMemo, useState, type ReactNode } from 'react';
import { Icon } from '@/components/gr8r/icon';
import { cn } from '@/lib/gr8r/utils';

export interface Column<T> {
  key: string;
  label: string;
  /** What the cell shows. The plain value when left out. */ render?: (row: T) => ReactNode;
  /** Value to sort by. Makes the column sortable. */ sort?: (row: T) => string | number;
  align?: 'start' | 'end';
  /** The title of the row on phones. The first column when no one is marked. */ primary?: boolean;
}
export interface TableProps<T> {
  columns: readonly Column<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string;
  /** What the table shows, for screen readers. */ caption: string;
  onRowClick?: (row: T) => void;
  empty?: ReactNode;
  className?: string;
}
/** A real table on wide screens. In a narrow box each row becomes a short list, so nothing scrolls sideways. */
export function Table<T>({
  columns,
  rows,
  rowKey,
  caption,
  onRowClick,
  empty = 'Nothing here yet',
  className,
}: TableProps<T>) {
  const [by, setBy] = useState<{ key: string; down: boolean } | null>(null),
    first = columns.find((c) => c.primary) ?? columns[0];
  const list = useMemo(() => {
    const c = by && columns.find((x) => x.key === by.key);
    if (!by || !c?.sort) return rows;
    return [...rows].sort((a, b) => {
      const x = c.sort!(a),
        y = c.sort!(b);
      return (x < y ? -1 : x > y ? 1 : 0) * (by.down ? -1 : 1);
    });
  }, [rows, by, columns]);
  const cell = (c: Column<T>, r: T) => (c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? ''));
  if (!rows.length) return <div className="px-4 py-8 text-center text-g-body-sm text-g-muted">{empty}</div>;
  return (
    <div className={cn('@container min-w-0', className)}>
      <table className="hidden w-full border-collapse text-left text-g-body-sm @md:table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-g-line">
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                aria-sort={by?.key === c.key ? (by.down ? 'descending' : 'ascending') : undefined}
                className={cn('px-4 py-2 text-g-caption font-medium text-g-muted', c.align === 'end' && 'text-right')}
              >
                {c.sort ? (
                  <button
                    type="button"
                    onClick={() => setBy((b) => ({ key: c.key, down: b?.key === c.key ? !b.down : false }))}
                    className="-mx-1 inline-flex cursor-pointer items-center gap-1 rounded-g-xs px-1 outline-none hover:text-g-ink focus-visible:ring-2 focus-visible:ring-g-focus"
                  >
                    {c.label}
                    <Icon
                      name={by?.key === c.key ? (by.down ? 'arrow-down' : 'arrow-up') : 'sort'}
                      size={12}
                      className={by?.key === c.key ? 'text-g-ink' : 'text-g-faint'}
                    />
                  </button>
                ) : (
                  c.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map((r) => (
            <tr
              key={rowKey(r)}
              onClick={onRowClick && (() => onRowClick(r))}
              className={cn('border-b border-g-line last:border-0', onRowClick && 'cursor-pointer hover:bg-g-hover')}
            >
              {columns.map((c, i) => (
                <td
                  key={c.key}
                  className={cn('px-4 py-2.5 align-middle', c.align === 'end' && 'text-right tabular-nums')}
                >
                  {i === 0 && onRowClick ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRowClick(r);
                      }}
                      className="cursor-pointer rounded-g-xs text-left outline-none focus-visible:ring-2 focus-visible:ring-g-focus"
                    >
                      {cell(c, r)}
                    </button>
                  ) : (
                    cell(c, r)
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <ul aria-label={caption} className="divide-y divide-g-line @md:hidden">
        {list.map((r) => {
          const inner = (
            <>
              <div className="text-g-body font-medium break-words text-g-ink">{cell(first, r)}</div>
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2">
                {columns
                  .filter((c) => c !== first)
                  .map((c) => (
                    <div key={c.key} className="min-w-0">
                      <dt className="text-g-caption text-g-muted">{c.label}</dt>
                      <dd className="text-g-body-sm break-words tabular-nums">{cell(c, r)}</dd>
                    </div>
                  ))}
              </dl>
            </>
          );
          return (
            <li key={rowKey(r)}>
              {onRowClick ? (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onRowClick(r)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onRowClick(r);
                    }
                  }}
                  className="cursor-pointer px-4 py-3 outline-none hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset"
                >
                  {inner}
                </div>
              ) : (
                <div className="px-4 py-3">{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
