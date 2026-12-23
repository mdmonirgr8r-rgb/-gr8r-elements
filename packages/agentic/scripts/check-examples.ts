/** Compiles every example of the documentation as a file of its own, the way a reader would paste it. */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const r = JSON.parse(readFileSync('generated/registry.json', 'utf8')) as {
    items: { id: string; code: Record<string, string> }[];
  },
  dir = 'tmp-examples';
let n = 0;
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir);
for (const i of r.items) for (const c of Object.values(i.code)) writeFileSync(`${dir}/${i.id}.${n++}.tsx`, c);
writeFileSync(
  `${dir}/tsconfig.json`,
  JSON.stringify({
    extends: '../tsconfig.json',
    compilerOptions: { incremental: false, paths: { '@/*': ['../*'] } },
    include: ['*.tsx'],
    exclude: [],
  }),
);
try {
  execFileSync(process.execPath, [createRequire(import.meta.url).resolve('typescript-5/bin/tsc'), '-p', dir], { stdio: 'inherit' });
  console.log(`${n} examples compile`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
