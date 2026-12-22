import { json, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { own, secretOf } from '@/lib/server/connections';
import { firstModel, models, type AiProvider } from '@/lib/server/ai/providers';
export const GET = route(async (_r, x) => { const u = await requireUser(), c = await own(u, (await x.params).id, 'ai'), fixed = c.config.model as string | undefined; let l: { id: string; name: string }[] = []; try { l = await models({ provider: c.provider as AiProvider, key: secretOf(c).key ?? '', baseUrl: c.config.baseUrl as string }); } catch (e) { if (c.provider !== 'compatible' || !fixed) throw e; } if (fixed && !l.some((m) => m.id === fixed)) l = [{ id: fixed, name: fixed }, ...l]; return json({ models: l, first: fixed || firstModel(c.provider as AiProvider, l) }); });
