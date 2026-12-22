import { build } from 'esbuild';
await build({ entryPoints: ['packages/mcp-server/src/stdio.ts'], outfile: 'packages/mcp-server/dist/stdio.js', bundle: true, platform: 'node', format: 'esm', target: 'node20', minify: true, tsconfig: 'tsconfig.json', banner: { js: "import{createRequire as __cr}from'module';const require=__cr(import.meta.url);" } });
console.log('packages/mcp-server/dist/stdio.js');
