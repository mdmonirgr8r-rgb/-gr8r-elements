import { cn } from '@/lib/gr8r/utils';

export interface AuraProps {
  /** `orbit` sends one light around the edge, `pulse` breathes, `full` stands still. */ mode?: 'orbit' | 'pulse' | 'full';
  on?: boolean;
  className?: string;
}
/** A line of light on the edge of what is active. Put it last inside a box that has `relative` and a radius. */
export function Aura({ mode = 'orbit', on = true, className }: AuraProps) {
  return <span aria-hidden data-on={on} data-mode={mode} className={cn('g-aura', className)} />;
}
/** Soft color behind the content, for something that listens or creates. */
export function Mist({ on = true, className }: { on?: boolean; className?: string }) {
  return <span aria-hidden data-on={on} className={cn('g-mist', className)} />;
}
/** The same color through a screen of dots. */
export function Halftone({ className }: { className?: string }) {
  return <span aria-hidden className={cn('g-halftone', className)} />;
}
