import { cn } from '@/lib/gr8r/utils';

export interface SkeletonProps {
  /** Lines of text to stand in for. */ lines?: number;
  /** A round mark before the lines. */ avatar?: boolean;
  /** Read aloud once. */ label?: string;
  className?: string;
}
/** Holds the place of content that is loading, in about its shape. */
export function Skeleton({ lines = 3, avatar = false, label = 'Loading', className }: SkeletonProps) {
  const bar = 'animate-g-pulse rounded-g-xs bg-g-hover';
  return (
    <div role="status" aria-label={label} className={cn('flex gap-3', className)}>
      {avatar && <span className={cn(bar, 'size-8 shrink-0 rounded-g-md')} />}
      <div className="grid min-w-0 flex-1 gap-2.5 py-1">
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} className={cn(bar, 'h-3')} style={{ width: `${[92, 78, 60, 84, 48][i % 5]}%` }} />
        ))}
      </div>
    </div>
  );
}
