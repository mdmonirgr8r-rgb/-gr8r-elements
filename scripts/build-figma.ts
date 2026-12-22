import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
mkdirSync('plugins/figma/dist', { recursive: true });
await build({ entryPoints: ['plugins/figma/src/code.ts'], outfile: 'plugins/figma/dist/code.js', bundle: true, target: 'es2017', format: 'iife' });
const ui = await build({ entryPoints: ['plugins/figma/src/ui.ts'], bundle: true, minify: true, write: false, target: 'es2020', format: 'iife', tsconfig: 'tsconfig.json' });
// A function replacer keeps "$&" and friends in the bundle intact. "</script" must not end the tag early.
writeFileSync('plugins/figma/dist/ui.html', readFileSync('plugins/figma/src/ui.html', 'utf8').replace('/*APP*/', () => ui.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')));
console.log(`code.js and ui.html written, ui is ${Math.round(ui.outputFiles[0].text.length / 1024)} KB`);
