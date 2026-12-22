import { z } from 'zod';
export const KINDS = ['icon', 'illustration', 'motion', '3d', 'avatar', 'component', 'palette', 'template'] as const;
export const item = z.object({ kind: z.enum(KINDS), id: z.string().regex(/^[a-z0-9:_.-]{1,120}$/i) });
