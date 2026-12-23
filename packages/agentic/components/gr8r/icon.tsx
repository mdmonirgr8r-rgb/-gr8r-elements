import type { SVGProps } from 'react';
import { icons, type IconName } from '@/lib/gr8r/icons';
import { cn } from '@/lib/gr8r/utils';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  /** Name in the Gr8r icon set. */
  name: IconName;
  /** Side in pixels. */
  size?: number;
  /** Read aloud by screen readers. Leave it out when text beside the icon says the same. */
  label?: string;
}
export function Icon({ name, size = 16, label, className, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={size < 18 ? 1.9 : 1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('shrink-0', className)}
      dangerouslySetInnerHTML={{ __html: icons[name] }}
      {...rest}
    />
  );
}
export type { IconName };
