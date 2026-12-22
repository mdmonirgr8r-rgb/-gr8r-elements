/** Builds @lumora/icons: one ES module per icon, a shared runtime, a lazy loader and hand-checked types. */
import { build } from 'esbuild';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { GLYPHS, pascal } from '../packages/core/src/index';
import { MOTIONS } from '../packages/core/src/motion';
import { STYLES } from '../packages/core/src/render';
const out = 'packages/icons/dist'; rmSync(out, { recursive: true, force: true }); mkdirSync(`${out}/icons`, { recursive: true });
await build({ entryPoints: ['packages/icons/src.tsx'], outfile: `${out}/runtime.js`, bundle: true, minify: true, format: 'esm', target: 'es2021', external: ['react'], legalComments: 'none' });
const names = new Set<string>(), reserved = new Set(['Map', 'Infinity', 'Symbol']), entry: { id: string; name: string }[] = [];
for (const g of GLYPHS) {
  const base = pascal(g.id), name = reserved.has(base) ? `${base}Icon` : base; if (names.has(name)) throw new Error(`Export name used twice: ${name}`); names.add(name); entry.push({ id: g.id, name });
  const { id, name: label, category, shape, anim, base: host } = g;
  writeFileSync(`${out}/icons/${g.id}.js`, `import { createIcon } from '../runtime.js';\nexport const ${name} = /*#__PURE__*/ createIcon(${JSON.stringify({ id, name: label, category, anim, ...(host ? { base: host } : {}), shape })});\nexport default ${name};\n`);
  writeFileSync(`${out}/icons/${g.id}.d.ts`, `import type { LumoraIcon } from '../runtime.js';\n/** ${g.description.replace(/\*\//g, '')} */\nexport declare const ${name}: LumoraIcon;\nexport default ${name};\n`);
}
const lib = `export { createIcon, STYLES, MOTIONS } from './runtime.js';\n`;
writeFileSync(`${out}/index.js`, lib + entry.map((e) => `export { ${e.name} } from './icons/${e.id}.js';`).join('\n') + '\n');
writeFileSync(`${out}/index.d.ts`, `export { createIcon, STYLES, MOTIONS } from './runtime.js';\nexport type { LumoraIcon, LumoraIconProps, StyleId, MotionId, IconData } from './runtime.js';\n` + entry.map((e) => `export { ${e.name} } from './icons/${e.id}.js';`).join('\n') + '\n');
writeFileSync(`${out}/dynamic.js`, `import { createElement, lazy, Suspense } from 'react';\nconst load = {\n${entry.map((e) => `  '${e.id}': () => import('./icons/${e.id}.js'),`).join('\n')}\n};\nexport const iconNames = Object.keys(load);\nconst made = new Map();\nexport function DynamicIcon({ name, fallback = null, ...props }) {\n  if (!Object.hasOwn(load, name)) return fallback;\n  if (!made.has(name)) made.set(name, lazy(load[name]));\n  return createElement(Suspense, { fallback }, createElement(made.get(name), props));\n}\n`);
writeFileSync(`${out}/dynamic.d.ts`, `import type { ReactElement, ReactNode } from 'react';\nimport type { LumoraIconProps } from './runtime.js';\nexport type IconName = ${entry.map((e) => `'${e.id}'`).join(' | ')};\nexport declare const iconNames: IconName[];\nexport declare function DynamicIcon(props: LumoraIconProps & { name: IconName; fallback?: ReactNode }): ReactElement;\n`);
const u = (l: readonly string[]) => l.map((x) => `'${x}'`).join(' | ');
writeFileSync(`${out}/runtime.d.ts`, `import type { CSSProperties, ForwardRefExoticComponent, RefAttributes, SVGProps } from 'react';
export type StyleId = ${u(STYLES)};
export type MotionId = ${u(MOTIONS.map((m) => m.id))};
export interface LumoraIconProps extends Omit<SVGProps<SVGSVGElement>, 'ref' | 'color' | 'stroke' | 'children' | 'style' | 'width' | 'height' | 'name'> {
  /** Width and height. Default 24. */ size?: number | string;
  /** Visual style. Default "line". */ variant?: StyleId;
  /** Primary color. Defaults to currentColor in single-color styles and a category palette in rich styles. */ color?: string;
  /** Secondary color for two-tone styles. */ color2?: string;
  /** Stroke width on the 24 unit grid. */ strokeWidth?: number;
  /** Accessible name. Without it the icon is hidden from assistive technology. */ title?: string;
  /** true plays the icon's own motion. Pass an id for a specific one. */ animate?: boolean | MotionId;
  /** When motion plays. Default "hover". */ trigger?: 'hover' | 'click' | 'load' | 'loop';
  style?: CSSProperties;
}
export type LumoraIcon = ForwardRefExoticComponent<LumoraIconProps & RefAttributes<SVGSVGElement>>;
export interface IconData { id: string; name: string; category: string; anim: MotionId; base?: string; shape: Record<string, unknown> }
export declare function createIcon(data: IconData): LumoraIcon;
export declare const STYLES: readonly StyleId[];
export declare const MOTIONS: readonly { id: MotionId; name: string; category: string; duration: number }[];
`);
console.log(`${entry.length} icon modules written to ${out}`);
