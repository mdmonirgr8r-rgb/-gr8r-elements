/** Runtime shared by every icon. It holds the renderer and no icon data. */
import { createElement, forwardRef, useId, type ForwardRefExoticComponent, type RefAttributes, type SVGProps } from 'react';
import { renderIcon, STYLES, type RenderOptions, type StyleId } from '../core/src/render';
import { MOTIONS, type Motion } from '../core/src/motion';
import { motionFor } from '../core/src/signature';
import type { Glyph } from '../core/src/types';
export type { StyleId };
export type MotionId = (typeof MOTIONS)[number]['id'];
export interface Gr8rIconProps extends Omit<SVGProps<SVGSVGElement>, 'ref' | 'color' | 'stroke' | 'children' | 'style' | 'width' | 'height' | 'name'> {
  /** Width and height. Default 24. */ size?: number | string;
  /** Visual style. Default "line". */ variant?: StyleId;
  /** Primary color. Defaults to currentColor in single-color styles and a category palette in rich styles. */ color?: string;
  /** Secondary color for two-tone styles. */ color2?: string;
  /** Stroke width on the 24 unit grid. */ strokeWidth?: number;
  /** Accessible name. Without it the icon is hidden from assistive technology. */ title?: string;
  /** true plays the icon's own motion. Pass an id for a specific one. */ animate?: boolean | MotionId;
  /** When motion plays. Default "hover". */ trigger?: Motion['trigger'];
  style?: React.CSSProperties;
}
export type Gr8rIcon = ForwardRefExoticComponent<Gr8rIconProps & RefAttributes<SVGSVGElement>>;
type Data = Pick<Glyph, 'id' | 'name' | 'category' | 'shape' | 'anim' | 'base'>;
const cache = new Map<string, string>();
export function createIcon(data: Data): Gr8rIcon {
  const Icon = forwardRef<SVGSVGElement, Gr8rIconProps>(({ size = 24, variant = 'line', color, color2, strokeWidth, title, animate, trigger = 'hover', className, style, ...rest }, ref) => {
    // One id per instance keeps gradients and motion separate, and matches between server and client.
    const uid = `lm${useId().replace(/[^a-zA-Z0-9]/g, '')}`, motion = animate ? motionFor(data, animate === true ? null : animate) : null, o: RenderOptions = { style: variant, color, color2, stroke: strokeWidth, uid, motion, trigger, xmlns: false };
    const key = [data.id, variant, color, color2, strokeWidth, motion?.id, trigger].join('|'); let svg = cache.get(key);
    if (!svg) { svg = renderIcon(data as Glyph, { ...o, uid: '__U__' }); if (cache.size > 800) cache.clear(); cache.set(key, svg); }
    const open = /^<svg([^>]*)>/.exec(svg)!, id = / id="([^"]+)"/.exec(open[1])?.[1], cls = / class="([^"]+)"/.exec(open[1])?.[1], viewBox = /viewBox="([^"]+)"/.exec(open[1])![1], fix = (s: string) => s.split('__U__').join(uid);
    return createElement('svg', { ref, width: size, height: size, viewBox, fill: 'none', focusable: false, ...rest, ...(id && motion ? { id: fix(id) } : {}), className: [cls && fix(cls), className].filter(Boolean).join(' ') || undefined, style, ...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true }), dangerouslySetInnerHTML: { __html: (title ? `<title>${title.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`)}</title>` : '') + fix(svg.slice(open[0].length, -6)) } });
  });
  Icon.displayName = `Gr8rElements(${data.name})`; return Icon;
}
export { STYLES, MOTIONS };
