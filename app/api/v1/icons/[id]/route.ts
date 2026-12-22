import { z } from 'zod';
import { FORMATS, FORMAT_INFO, generate, MOTION_MAP, STYLES } from '@lumora/core';
import { keyUser } from '@/lib/server/auth';
import { HttpError, json, limit, route } from '@/lib/server/http';
import { dbIcons } from '@/lib/server/db';
const color = z.string().regex(/^(#[0-9a-f]{6}|currentColor)$/i).optional();
export const GET = route<{ params: Promise<{ id: string }> }>(async (req, { params }) => {
  const u = await keyUser(req); limit(`api:${u.id}`, 120, 60e3);
  const { id } = await params, g = (await dbIcons()).find((x) => x.id === id); if (!g) throw new HttpError(404, `No icon called "${id}".`, 'missing');
  const p = z.object({ format: z.enum(['json', ...FORMATS]).default('json'), style: z.enum(STYLES).default('line'), size: z.coerce.number().min(8).max(2048).default(24), color, color2: color, stroke: z.coerce.number().min(.5).max(4).optional() }).parse(Object.fromEntries(new URL(req.url).searchParams));
  if (p.format === 'json') return json({ icon: g });
  const out = generate(g, p.format, { ...p, motion: FORMAT_INFO[p.format].animated ? MOTION_MAP.get(g.anim) : null });
  return new Response(out, { headers: { 'Content-Type': p.format === 'svg' || p.format === 'svg-min' || p.format === 'animated-svg' ? 'image/svg+xml' : 'text/plain; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox" } });
});
