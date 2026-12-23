import { json, route } from '@/lib/server/http';
import { currentUser, publicUser } from '@/lib/server/auth';
import { q, storageMode } from '@/lib/server/db';
export const GET = route(async () => {
  if (storageMode() === 'missing') return json({ user: null, favorites: [], collections: [], presets: [], storage: false }); const u = await currentUser(); if (!u) return json({ user: null, favorites: [], collections: [], presets: [] });
  const [favorites, collections, presets] = await Promise.all([
    q('select kind, item_id as id from favorites where user_id = $1 order by created_at desc', [u.id]),
    q(`select c.id,c.name,c.folder,c.share_token as "shareToken",c.updated_at as "updatedAt", coalesce((select json_agg(json_build_object('kind',i.kind,'id',i.item_id) order by i.position) from collection_items i where i.collection_id = c.id),'[]') as items from collections c where user_id = $1 order by c.folder, c.created_at`, [u.id]),
    q('select id,name,data from presets where user_id = $1 order by created_at', [u.id]),
  ]);
  return json({ user: publicUser(u), favorites, collections, presets });
});
