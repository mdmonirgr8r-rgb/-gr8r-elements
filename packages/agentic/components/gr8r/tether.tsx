import type { connect } from '@/lib/gr8r/graph';
import { cn } from '@/lib/gr8r/utils';

export interface TetherProps {
  /** From `connect()`. */ line: ReturnType<typeof connect>;
  /** Something runs along it now. */ live?: boolean;
  /** Not used yet. */ quiet?: boolean;
  /** Given up or only possible. */ broken?: boolean;
  /** Size of the ends, 1 is 9 px. */ size?: number;
  /** Takes the color of the text, for example `text-g-success`. */ className?: string;
}
/** A line between two parts. It starts at a filled dot and ends in an open ring, so its direction can be read without an arrow. Belongs inside an <svg>. */
export function Tether({ line: { d, p, q }, live, quiet, broken, size = 1, className }: TetherProps) {
  return (
    <g fill="none" stroke="currentColor" className={cn('transition-colors duration-(--g-duration-slow)', className)}>
      <g opacity={quiet ? 0.6 : 1}>
        <path d={d} strokeWidth={1.5} strokeLinecap="round" strokeDasharray={broken ? '1 6' : undefined} />
        <circle cx={p.x} cy={p.y} r={3.2 * size} fill="currentColor" stroke="none" />
        <circle cx={q.x} cy={q.y} r={4 * size} strokeWidth={1.75} className="fill-g-surface" />
      </g>
      {/* Three grains, the first the largest, as if something light were pulled along. */}
      {live && [[5, 0], [3.4, 0.09], [2, 0.17]].map(([w, late]) => <path key={w} d={d} pathLength={1} strokeWidth={w * size} strokeLinecap="round" strokeDasharray="0.0001 0.4999" className="animate-g-grain" style={{ animationDelay: `${late}s` }} />)}
    </g>
  );
}
