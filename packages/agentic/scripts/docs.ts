/** Writes COMPONENTS.md from the registry. With --check it fails when the file is out of date. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { CATEGORIES, type Category } from '../catalog/index';
const r = JSON.parse(readFileSync('generated/registry.json', 'utf8')) as {
  version: string;
  items: {
    id: string;
    name: string;
    category: string;
    description: string;
    source: string;
    exports: string[];
    states: string[];
  }[];
};
const text = `# Components\n\n${r.items.length} components, version ${r.version}. This file is made by \`npm run generate\`.\n\n${(
  Object.keys(CATEGORIES) as Category[]
)
  .map(
    (c) =>
      `## ${CATEGORIES[c]}\n\n| Component | What it is | Import | States |\n| --- | --- | --- | --- |\n${r.items
        .filter((i) => i.category === c)
        .map(
          (i) =>
            `| [${i.name}](/components/${i.id}) | ${i.description} | \`${i.exports.join(', ')}\` from \`${i.source}\` | ${i.states.join(', ')} |`,
        )
        .join('\n')}`,
  )
  .join('\n\n')}\n`;
if (process.argv.includes('--check')) {
  if (!existsSync('COMPONENTS.md') || readFileSync('COMPONENTS.md', 'utf8') !== text) {
    console.error('COMPONENTS.md is out of date. Run npm run generate.');
    process.exit(1);
  }
  console.log('COMPONENTS.md is up to date');
} else {
  writeFileSync('COMPONENTS.md', text);
  console.log('COMPONENTS.md');
}
