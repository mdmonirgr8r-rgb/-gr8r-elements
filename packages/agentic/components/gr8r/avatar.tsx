'use client';
import { useState } from 'react';
import { cn, initials } from '@/lib/gr8r/utils';

export interface AvatarProps {
  name: string;
  src?: string;
  size?: number;
  className?: string;
}
/** A person. Shows the initials when there is no picture or it does not load. Agents have their own, see AgentAvatar. */
export function Avatar({ name, src, size = 32, className }: AvatarProps) {
  const [bad, setBad] = useState(false);
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        'inline-grid shrink-0 place-items-center overflow-hidden rounded-g-full bg-g-hover font-medium text-g-muted select-none',
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.36) }}
    >
      {src && !bad ? (
        <img src={src} alt="" className="size-full object-cover" onError={() => setBad(true)} />
      ) : (
        <span aria-hidden>{initials(name)}</span>
      )}
    </span>
  );
}
