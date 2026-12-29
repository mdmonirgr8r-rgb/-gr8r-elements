import { GLYPH_MAP } from '../../packages/core/src/index';
/** npx tsx show.ts id… : prints the shared drawing of an icon. */
for (const id of process.argv.slice(2)) console.log(id, GLYPH_MAP.get(id)?.anim, JSON.stringify(GLYPH_MAP.get(id)?.shape, null, 1));
