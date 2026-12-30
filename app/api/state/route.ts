import { json, route } from '@/lib/server/http';
import { currentUser, publicUser } from '@/lib/server/auth';
import { col, storageMode } from '@/lib/server/db';
export const GET = route(async () => {
  if (storageMode() === 'missing') return json({ user: null, favorites: [], collections: [], presets: [], storage: false }); const u = await currentUser(); if (!u) return json({ user: null, favorites: [], collections: [], presets: [] });
  const [favorites, collections, presets] = await Promise.all([
    col('favorites').then((c) => c.find({ user_id: u.id }).sort({ created_at: -1, _id: -1 }).toArray()).then((l) => l.map((f) => ({ kind: f.kind, id: f.item_id }))),
    col('collections').then((c) => c.find({ user_id: u.id }).sort({ created_at: 1 }).toArray()).then((l) => l.map((c) => ({ id: c._id, name: c.name, folder: c.folder, shareToken: c.share_token, updatedAt: c.updated_at, items: c.items })).sort((a, b) => a.folder.localeCompare(b.folder))),
    col('presets').then((c) => c.find({ user_id: u.id }).sort({ created_at: 1 }).toArray()).then((l) => l.map((p) => ({ id: p._id, name: p.name, data: JSON.parse(p.data) }))),
  ]);
  return json({ user: publicUser(u), favorites, collections, presets });
});
