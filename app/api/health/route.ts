import { json, route } from '@/lib/server/http';
import { q, storageMode } from '@/lib/server/db';
import { fileStore } from '@/lib/server/files';
/** For monitoring: can this server keep work? It proves it with a query and names no addresses or accounts. */
export const GET = route(async () => { const mode = storageMode(); if (mode === 'missing') return json({ ok: false, storage: 'missing' }, { status: 503 }); try { const [m] = await q<{ id: string }>('select id from schema_migrations order by id desc limit 1'); return json({ ok: true, storage: mode, files: fileStore(), migration: m?.id ?? null }, { headers: { 'Cache-Control': 'no-store' } }); } catch (e) { console.error('[gr8r-db]', (e as Error).message); return json({ ok: false, storage: 'unreachable' }, { status: 503 }); } });
