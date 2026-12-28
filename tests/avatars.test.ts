import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { AVATARS, avatarParts, colorsOf, COLORS, drawing, findAvatars, isSolid, PACKS, renderAvatar, STATES } from '../lib/avatars';
import { SOLIDS } from '../lib/avatars/render';

test('avatars: eight packs of twenty, each with its own name, words and colors', () => {
  assert.equal(AVATARS.length, 160); for (const p of Object.keys(PACKS)) assert.equal(AVATARS.filter((a) => a.pack === p).length, 20, p);
  for (const k of ['id', 'name', 'note'] as const) assert.equal(new Set(AVATARS.map((a) => a[k])).size, 160, k);
  for (const a of AVATARS) { assert.match(a.id, /^[a-z]+$/); assert.ok(a.tags.length >= 1 && a.note.length > 12 && a.colors.every((c) => /^#[0-9a-f]{6}$/.test(c)) && colorsOf(a).every((c) => (COLORS as readonly string[]).includes(c)), a.id); assert.doesNotMatch([a.name, a.note, ...a.tags].join(' '), /\b(she|her|hers|woman|women|girl|lady|female|queen|princess)\b/i, a.id); assert.doesNotMatch(a.note, /[—–]/); }
});
test('avatars: every one can be drawn in every state, as a file that stands on its own', async () => {
  const art = new Set<string>();
  for (const a of AVATARS) {
    const d = await drawing(a); if (isSolid(a.pack)) { assert.ok(SOLIDS[a.id], a.id); for (const f of [`${a.id}.webp`, `${a.id}-large.webp`, `${a.id}-small.webp`]) assert.ok(statSync(`public/avatars/solid/${f}`).size > 4000, f); } assert.ok(existsSync(`public/avatars/still/${a.id}.webp`), a.id);
    const faces = new Set(STATES.map((state) => { const p = avatarParts(a, d, { state, animated: true }); return p.face + p.sign; })); assert.equal(faces.size, 6, `${a.id} has states that look the same`);
    const s = renderAvatar(a, d, { animated: true, styles: true, uid: 'x-' }); assert.doesNotMatch(s, /NaN|undefined|§|Infinity/, a.id); assert.doesNotMatch(s, /<style>[^<]*'<number/); const ids = [...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); assert.equal(new Set(ids).size, ids.length, `${a.id}: an id stands twice`); for (const m of s.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(m[1]), `${a.id}: ${m[1]} is missing`);
    art.add(createHash('sha1').update(isSolid(a.pack) ? a.id : d!.body.replace(/§[a-z]+\d*/g, '')).digest('hex'));
  }
  assert.equal(art.size, 160);
});
test('avatars: search reads names, styles, jobs and colors', () => { const f = (q: string) => findAvatars(q).map((a) => a.id); assert.equal(f('pomo')[0], 'pomo'); assert.ok(f('music').includes('fader') && f('music').includes('tunde')); assert.equal(f('robots').length, 20); assert.ok(f('blue robot').length > 0); assert.ok(f('isometric cat').includes('carton')); assert.deepEqual(f('zzzz'), []); assert.equal(f('').length, 160); });
