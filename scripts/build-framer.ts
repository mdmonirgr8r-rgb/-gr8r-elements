/** Builds the shared engine for the /framer page and a ready-made component with a starter set. */
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { GLYPH_MAP, MOTIONS, STYLE_INFO, STYLES } from '../packages/core/src/index';
import { composeFramer, FRAMER_DEFAULT } from '../lib/content/framer';
const r = await build({ stdin: { contents: `export { renderIcon } from './packages/core/src/render'; export { MOTION_MAP } from './packages/core/src/motion';`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, minify: true, format: 'iife', globalName: 'LumoraEngine', target: 'es2020', write: false });
mkdirSync('public/framer', { recursive: true }); mkdirSync('integrations/framer', { recursive: true });
writeFileSync('public/framer/engine.js', r.outputFiles[0].text);
const sound = (n: string) => `data:audio/mpeg;base64,${readFileSync(`public/sounds/hover/${n}.mp3`).toString('base64')}`;
const src = composeFramer({ engine: r.outputFiles[0].text, glyphs: FRAMER_DEFAULT.map((i) => { const g = GLYPH_MAP.get(i); if (!g) throw new Error(i); return g; }), sounds: { 'soft-hover': sound('soft-hover'), 'glass-chime': sound('glass-chime') }, styles: STYLES.map((s) => [s, STYLE_INFO[s].name] as const), motions: MOTIONS.map((m) => [m.id, m.name] as const), style: 'line' });
writeFileSync('integrations/framer/LumoraIcon.tsx', src); console.log(`engine ${Math.round(r.outputFiles[0].text.length / 1024)} KB, component ${Math.round(src.length / 1024)} KB`);
