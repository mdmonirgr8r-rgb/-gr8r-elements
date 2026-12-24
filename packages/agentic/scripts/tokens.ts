/** One source, every format. Reads tokens/*.json and writes CSS, TypeScript, plain JSON and one file per mode for design tools. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
type Leaf = {
  $value: unknown;
  $type?: string;
  $description?: string;
  $extensions?: { mode?: Record<string, unknown> };
};
const read = (n: string) => JSON.parse(readFileSync(`tokens/${n}.json`, 'utf8')) as Record<string, any>;
export const FILES = ['colors', 'typography', 'spacing', 'radius', 'shadows', 'motion', 'breakpoints'] as const;
export const sources = Object.fromEntries(FILES.map((f) => [f, read(f)])) as Record<
  (typeof FILES)[number],
  Record<string, any>
>;
const leaves = (o: Record<string, any>, type?: string): [string, Leaf][] =>
  Object.entries(o)
    .filter(([k]) => !k.startsWith('$'))
    .map(([k, v]) => [k, { $type: type ?? o.$type, ...v }]);
const color = leaves(sources.colors),
  type = leaves(sources.typography).filter(([k]) => k !== 'family'),
  fam = sources.typography.family,
  r = leaves(sources.radius.radius),
  shadow = leaves(sources.shadows.shadow),
  z = leaves(sources.shadows.z),
  dur = leaves(sources.motion.duration),
  ease = leaves(sources.motion.ease),
  size = leaves(sources.spacing.size),
  layout = leaves(sources.spacing.layout);
const bezier = (v: unknown) => `cubic-bezier(${(v as number[]).join(', ')})`,
  fonts = (v: string[]) => v.map((x) => (/ /.test(x) ? `"${x}"` : x)).join(', ');
const light: Record<string, string> = {},
  dark: Record<string, string> = {},
  mobile: Record<string, string> = {},
  theme: Record<string, string> = {};
for (const [k, t] of color) {
  light[`g-${k}`] = String(t.$value);
  if (t.$extensions?.mode?.dark) dark[`g-${k}`] = String(t.$extensions.mode.dark);
  theme[`color-g-${k}`] = `var(--g-${k})`;
}
for (const [k, t] of shadow) {
  light[`g-shadow-${k}`] = String(t.$value);
  dark[`g-shadow-${k}`] = String(t.$extensions!.mode!.dark);
  theme[`shadow-g-${k}`] = `var(--g-shadow-${k})`;
}
for (const [k, t] of type) {
  const v = t.$value as any,
    m = t.$extensions?.mode?.mobile as any;
  light[`g-text-${k}`] = v.fontSize;
  light[`g-leading-${k}`] = String(v.lineHeight);
  if (m) {
    mobile[`g-text-${k}`] = m.fontSize;
    mobile[`g-leading-${k}`] = String(m.lineHeight);
  }
  theme[`text-g-${k}`] = `var(--g-text-${k})`;
  theme[`text-g-${k}--line-height`] = `var(--g-leading-${k})`;
  theme[`text-g-${k}--font-weight`] = String(v.fontWeight);
  if (v.letterSpacing) theme[`text-g-${k}--letter-spacing`] = v.letterSpacing;
}
theme['font-g-sans'] = `var(--font-geist-sans, ${fonts(fam.sans.$value)})`;
theme['font-g-mono'] = `var(--font-geist-mono, ${fonts(fam.mono.$value)})`;
for (const [k, t] of r) theme[`radius-g-${k}`] = String(t.$value);
for (const [k, t] of ease) theme[`ease-g-${k}`] = bezier(t.$value);
for (const [k, t] of dur) light[`g-duration-${k}`] = String(t.$value);
for (const [k, t] of z) light[`g-z-${k}`] = String(t.$value);
for (const [k, t] of [...size, ...layout]) light[`g-size-${k}`] = String(t.$value);
for (const n of ['pulse', 'sweep', 'caret', 'in', 'up', 'sheet', 'drawer', 'flow', 'spin', 'beads', 'word', 'draw', 'rise', 'grow'])
  theme[`animate-g-${n}`] = {
    pulse: 'g-pulse var(--g-duration-pulse) ease-in-out infinite',
    sweep: 'g-sweep 1.4s linear infinite',
    caret: 'g-caret 1s steps(2, start) infinite',
    in: 'g-in var(--g-duration-base) cubic-bezier(0.23, 1, 0.32, 1)',
    up: 'g-up var(--g-duration-slow) cubic-bezier(0.23, 1, 0.32, 1)',
    sheet: 'g-sheet var(--g-duration-slow) cubic-bezier(0.32, 0.72, 0, 1)',
    drawer: 'g-drawer var(--g-duration-slow) cubic-bezier(0.32, 0.72, 0, 1)',
    flow: 'g-flow 0.9s linear infinite',
    spin: 'g-spin 1s linear infinite',
    beads: 'g-beads 0.8s linear infinite',
    word: 'g-word 480ms cubic-bezier(0.23, 1, 0.32, 1) backwards',
    draw: 'g-draw 1.1s cubic-bezier(0.65, 0, 0.35, 1) backwards',
    rise: 'g-rise 620ms cubic-bezier(0.23, 1, 0.32, 1) backwards',
    grow: 'g-grow 720ms cubic-bezier(0.23, 1, 0.32, 1) backwards',
  }[n]!;
const v = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([k, x]) => [`--${k}`, x]));
/** The same rules as an object, in the shape that a shadcn registry item takes. */
export const css: Record<string, any> = {
  '@custom-variant dark (&:is(.dark *))': {},
  ':root': v(light),
  '.dark': { ...v(dark), 'color-scheme': 'dark' },
  '@media (max-width: 640px)': { ':root': v(mobile) },
  '@theme inline': v(theme),
  '@keyframes g-pulse': { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.45' } },
  '@keyframes g-sweep': { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(320%)' } },
  '@keyframes g-caret': { to: { visibility: 'hidden' } },
  '@keyframes g-spin': { to: { transform: 'rotate(360deg)' } },
  '@keyframes g-in': { from: { opacity: '0', transform: 'scale(0.98)' } },
  '@keyframes g-up': { from: { opacity: '0', transform: 'translateY(6px)' } },
  '@keyframes g-sheet': { from: { transform: 'translateY(100%)' } },
  '@keyframes g-drawer': { from: { transform: 'translateX(var(--g-from, 100%))' } },
  '@keyframes g-flow': { to: { 'stroke-dashoffset': '-14' } },
  '@keyframes g-beads': { to: { 'stroke-dashoffset': '-14' } },
  '@keyframes g-word': { from: { opacity: '0.18', filter: 'blur(3px)' } },
  '@keyframes g-draw': { from: { 'stroke-dashoffset': '1' }, to: { 'stroke-dashoffset': '0' } },
  '@keyframes g-rise': { from: { transform: 'scaleY(0)', opacity: '0.4' } },
  '@keyframes g-grow': { from: { transform: 'scaleX(0)' } },
  '@keyframes g-shimmer': { from: { 'background-position': '130% 0' }, to: { 'background-position': '-60% 0' } },
  /* Words that are still becoming true. A light runs over them. */
  '.g-shimmer': { background: 'linear-gradient(100deg, var(--g-muted) 38%, var(--g-ink) 50%, var(--g-muted) 62%) 130% 0 / 240% 100%', '-webkit-background-clip': 'text', 'background-clip': 'text', color: 'transparent', animation: 'g-shimmer 2.4s linear infinite' },
  '@media (forced-colors: active)': { '.g-shimmer': { color: 'CanvasText' } },
  /* The weave of the library on a bar: small light dots. */
  '.g-weft': { 'background-image': 'radial-gradient(circle, rgb(255 255 255 / 0.38) 0.8px, transparent 1.15px)', 'background-size': '5px 5px' },
  '@keyframes g-grain': { from: { 'stroke-dashoffset': '0.5' }, to: { 'stroke-dashoffset': '0' } },
  '.animate-g-grain': { animation: 'g-grain 1.5s linear infinite' },
  /* A receipt leaves the printer line by line. */
  '@keyframes g-print': { from: { 'clip-path': 'inset(0 0 100% 0)', transform: 'translateY(-10px)' }, to: { 'clip-path': 'inset(0 0 0 0)', transform: 'none' } },
  '.animate-g-print': { animation: 'g-print 1.1s steps(18) both' },
  /* A place in time, dragged. Only the grip is seen. */
  '.g-scrub': { appearance: 'none', background: 'transparent', cursor: 'ew-resize', 'border-radius': '6px' },
  '.g-scrub:focus-visible': { outline: '2px solid var(--g-focus)', 'outline-offset': '-2px' },
  '.g-scrub::-webkit-slider-thumb': { appearance: 'none', width: '14px', height: '14px', 'border-radius': '50%', background: 'var(--g-ink)', border: '3px solid var(--g-surface)', 'box-shadow': '0 0 0 1px var(--g-line-strong)' },
  '.g-scrub::-moz-range-thumb': { width: '8px', height: '8px', 'border-radius': '50%', background: 'var(--g-ink)', border: '3px solid var(--g-surface)', 'box-shadow': '0 0 0 1px var(--g-line-strong)' },
  '@keyframes g-orbit': { from: { transform: 'translate(-50%, -50%) rotate(0deg)' }, to: { transform: 'translate(-50%, -50%) rotate(360deg)' } },
  '@keyframes g-drift': { from: { transform: 'translate3d(-6%, -4%, 0) scale(1)' }, to: { transform: 'translate3d(7%, 6%, 0) scale(1.14)' } },
  '@keyframes g-breathe': { '0%, 100%': { opacity: '0.45' }, '50%': { opacity: '1' } },
  /* A thin line of light on the edge of what is active. Only a transform moves. The parent needs a position and a radius. */
  '.g-aura': { position: 'absolute', inset: '0', padding: '1.5px', overflow: 'hidden', 'border-radius': 'inherit', 'pointer-events': 'none', opacity: '0', transition: 'opacity 320ms cubic-bezier(0.23, 1, 0.32, 1)', mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)' },
  ".g-aura[data-on='true']": { opacity: '1' },
  '.g-aura::before': { content: '""', position: 'absolute', top: '50%', left: '50%', 'min-width': '150%', 'min-height': '150%', 'aspect-ratio': '1', transform: 'translate(-50%, -50%)', background: 'conic-gradient(transparent 0 42%, var(--g-aura-1) 56%, var(--g-aura-3) 66%, var(--g-aura-6) 78%, var(--g-aura-5) 90%, transparent 98%)' },
  ".g-aura[data-on='true']::before": { animation: 'g-orbit 5s linear infinite' },
  ".g-aura[data-mode='full']::before": { background: 'linear-gradient(155deg, var(--g-aura-6), var(--g-aura-5) 28%, var(--g-aura-4) 48%, var(--g-aura-3) 66%, var(--g-aura-1) 88%)', animation: 'none' },
  ".g-aura[data-mode='pulse']::before": { background: 'linear-gradient(120deg, var(--g-aura-5), var(--g-aura-6) 35%, var(--g-aura-3) 65%, var(--g-aura-1))', animation: 'g-breathe 2.6s ease-in-out infinite' },
  /* Soft color behind a panel, brightest at the top. */
  '.g-mist': { position: 'absolute', inset: '0', overflow: 'hidden', 'border-radius': 'inherit', 'pointer-events': 'none', opacity: '0', transition: 'opacity 480ms cubic-bezier(0.23, 1, 0.32, 1)', mask: 'linear-gradient(#000, transparent 78%)' },
  ".g-mist[data-on='true']": { opacity: '0.42' },
  '.g-mist::before': { content: '""', position: 'absolute', inset: '-40% -20% 10%', background: 'radial-gradient(38% 46% at 18% 42%, var(--g-aura-2), transparent), radial-gradient(34% 48% at 42% 30%, var(--g-aura-4), transparent), radial-gradient(34% 44% at 64% 44%, var(--g-aura-1), transparent), radial-gradient(36% 50% at 86% 34%, var(--g-aura-5), transparent)' },
  ".g-mist[data-on='true']::before": { animation: 'g-drift 9s ease-in-out infinite alternate' },
  /* The same color, seen through a screen of dots. */
  '.g-halftone': { position: 'absolute', inset: '0', overflow: 'hidden', 'border-radius': 'inherit', 'pointer-events': 'none', mask: 'radial-gradient(circle, #000 1.15px, transparent 1.5px) 0 0 / 7px 7px' },
  '.g-halftone::before': { content: '""', position: 'absolute', inset: '-20%', background: 'radial-gradient(26% 30% at 36% 36%, var(--g-aura-6), transparent), radial-gradient(20% 24% at 58% 52%, var(--g-aura-3), transparent), radial-gradient(20% 22% at 44% 68%, var(--g-aura-1), transparent), radial-gradient(22% 24% at 62% 30%, var(--g-aura-5), transparent)', animation: 'g-drift 5s ease-in-out infinite alternate' },
  /* Two ways to present a component. Clean is flat: lines, no shadows. Classic is layered: a tray, a raised panel, softer lines. */
  "[data-g-style='clean']": { '--g-glass': 'none', '--g-shadow-1': 'none', '--g-tray': 'transparent', '--g-tray-pad': '0px', '--g-tray-line': 'transparent', '--g-tray-shadow': 'none', '--g-plate-line': 'rgb(0 0 0 / 0.055)', '--g-plate-shadow': '0 1px 2px rgb(0 0 0 / 0.05)', '--g-panel-shadow': 'none' },
  /* The same values where no style is chosen. */
  ':where(:root)': { '--g-muted-well': '#686868', '--g-plate-line': 'rgb(0 0 0 / 0.055)', '--g-plate-shadow': '0 1px 2px rgb(0 0 0 / 0.05)', '--g-panel-shadow': 'none' },
  ':where(.dark)': { '--g-muted-well': '#a1a1aa', '--g-plate-line': 'rgb(255 255 255 / 0.07)', '--g-plate-shadow': '0 1px 0 rgb(255 255 255 / 0.03) inset' },
  ".dark [data-g-style='clean'], .dark[data-g-style='clean']": { '--g-plate-line': 'rgb(255 255 255 / 0.07)', '--g-plate-shadow': '0 1px 0 rgb(255 255 255 / 0.03) inset' },
  "[data-g-style='classic']": { '--g-glass': 'blur(14px) saturate(1.5)', '--g-raised': '#fafafa', '--g-tray': 'rgb(255 255 255 / 0.55)', '--g-tray-pad': '7px', '--g-tray-line': 'rgb(255 255 255 / 0.75)', '--g-panel': 'rgb(244 244 243 / 0.86)', '--g-panel-shadow': '0 1px 0 rgb(255 255 255 / 0.9) inset', '--g-plate-line': 'rgb(0 0 0 / 0.05)', '--g-plate-shadow': '0 1px 0 rgb(255 255 255) inset, 0 1px 2px rgb(0 0 0 / 0.06), 0 6px 14px -8px rgb(0 0 0 / 0.16)', '--g-tray-shadow': '0 0 0 2px rgb(0 0 0 / 0.045), 0 24px 48px -24px rgb(0 0 0 / 0.32)', '--g-shadow-1': '0 1px 1px rgb(0 0 0 / 0.04), 0 3px 8px -3px rgb(0 0 0 / 0.1)' },
  ".dark [data-g-style='classic'], .dark[data-g-style='classic']": { '--g-surface': '#202020', '--g-raised': '#1a1a1a', '--g-hover': '#2b2b2b', '--g-tray': 'rgb(20 20 22 / 0.55)', '--g-tray-line': 'rgb(255 255 255 / 0.12)', '--g-panel': 'rgb(14 14 15 / 0.86)', '--g-panel-shadow': '0 1px 0 rgb(255 255 255 / 0.06) inset', '--g-plate-line': 'rgb(255 255 255 / 0.08)', '--g-plate-shadow': '0 1px 0 rgb(255 255 255 / 0.06) inset, 0 8px 18px -10px rgb(0 0 0 / 0.7)', '--g-tray-shadow': '0 1px 0 rgb(255 255 255 / 0.04) inset, 0 16px 32px -16px rgb(0 0 0 / 0.8)', '--g-shadow-1': '0 1px 0 rgb(255 255 255 / 0.05) inset, 0 2px 6px rgb(0 0 0 / 0.35)' },
  '.g-tray': { 'max-width': '100%', padding: 'var(--g-tray-pad, 0px)', 'border-radius': 'calc(18px + var(--g-tray-pad, 0px))', background: 'var(--g-tray, transparent)', 'backdrop-filter': 'var(--g-glass, none)', 'box-shadow': '0 0 0 1px var(--g-tray-line, transparent), var(--g-tray-shadow, 0 0 transparent)' },
  /* The way every larger component is built: plates in a tray. Headers and footers lie on the tray, each part of the content is a plate of its own. */
  '.g-plate, .g-panel > :not(header, figcaption, footer, [data-bar], .sr-only, .g-aura, .g-panel, .g-plate)': { 'border-width': '0', 'border-radius': '13px', background: 'var(--g-surface)', 'box-shadow': '0 0 0 1px var(--g-plate-line), var(--g-plate-shadow)' },
  '.g-plate': { 'border-radius': '16px' },
  '.g-panel': { '--g-muted': 'var(--g-muted-well)', '--g-faint': 'var(--g-muted-well)', display: 'flex', 'flex-direction': 'column', gap: '5px', padding: '5px', 'border-radius': '18px', border: '1px solid var(--g-line)', background: 'var(--g-panel, var(--g-well))', 'box-shadow': 'var(--g-panel-shadow)' },
  '.g-panel > *': { 'min-width': '0' },
  '.g-panel > :is(header, figcaption, footer, [data-bar])': { 'border-width': '0', background: 'none', 'box-shadow': 'none' },
  '.g-panel .g-panel': { padding: '3px', gap: '3px', 'border-radius': '12px', 'box-shadow': 'none' },
  '.g-panel .g-panel > :not(header, figcaption, footer, [data-bar], .sr-only, .g-aura, .g-panel, .g-plate)': { 'border-radius': '9px' },
  '.g-panel .g-plate': { 'border-radius': '12px' },
  /* The space behind a component in the library: one plain color, or soft light that comes from four sides. */
  '.g-canvas': { position: 'absolute', inset: '0', 'pointer-events': 'none', background: 'var(--g-canvas)', overflow: 'hidden' },
  '.g-canvas > .g-sky, .g-canvas > .g-glow': { position: 'absolute', inset: '-18%' },
  '.g-canvas > .g-glow': { inset: '14% 10%', 'border-radius': '50%', filter: 'blur(56px)', opacity: '0.75' },
  '.dark .g-canvas > .g-glow': { opacity: '0.34' },
  '.dark .g-canvas > .g-sky': { opacity: '0.62' },
  ".g-canvas[data-moving='true'] > .g-sky": { animation: 'g-sky 16s ease-in-out infinite alternate' },
  '@keyframes g-sky': { from: { transform: 'translate3d(0, 0, 0) scale(1)' }, to: { transform: 'translate3d(4%, -5%, 0) scale(1.14)' } },
  ".g-canvas::after": { content: '""', position: 'absolute', inset: '0', opacity: '0', 'background-image': `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")`, 'mix-blend-mode': 'overlay' },
  ".g-canvas[data-mode='gradient']::after": { opacity: '0.4' },
  '@media (prefers-contrast: more)': {
    ':root, .dark': { '--g-line': 'var(--g-faint)', '--g-line-strong': 'var(--g-muted)' },
  },
  '@media (prefers-reduced-motion: reduce)': {
    "[class*='animate-g-'], [data-g-motion], .g-aura::before, .g-mist::before, .g-halftone::before, .g-sky, .g-shimmer": {
      'animation-duration': '0.01ms !important',
      'animation-iteration-count': '1 !important',
      'transition-duration': '0.01ms !important',
    },
  },
};
const print = (o: Record<string, any>, pad = ''): string =>
  Object.entries(o)
    .map(([k, x]) =>
      typeof x === 'string'
        ? `${pad}${k}: ${x};`
        : Object.keys(x).length
          ? `${pad}${k} {\n${print(x, `${pad}  `)}\n${pad}}`
          : `${pad}${k};`,
    )
    .join('\n');
const flat = Object.fromEntries(FILES.map((f) => [f, sources[f]]));
const mode = (m: 'light' | 'dark') => ({
  color: Object.fromEntries(
    color.map(([k, t]) => [
      k,
      {
        $type: 'color',
        $value: m === 'dark' ? (t.$extensions?.mode?.dark ?? t.$value) : t.$value,
        ...(t.$description ? { $description: t.$description } : {}),
      },
    ]),
  ),
});
const rest = () => ({
  space: sources.spacing.space,
  size: sources.spacing.size,
  layout: sources.spacing.layout,
  radius: sources.radius.radius,
  duration: sources.motion.duration,
  z: sources.shadows.z,
  font: Object.fromEntries(
    type.map(([k, t]) => {
      const x = t.$value as any;
      return [
        k,
        {
          size: { $type: 'dimension', $value: x.fontSize },
          'line-height': { $type: 'number', $value: x.lineHeight },
          weight: { $type: 'fontWeight', $value: x.fontWeight },
        },
      ];
    }),
  ),
});
const out: Record<string, string> = {
  'styles/gr8r.css': `/* Generated from tokens/*.json by npm run tokens. Do not edit. */\n${print(css)}\n`,
  'lib/gr8r/tokens.ts': `/** Generated from tokens/*.json by npm run tokens. Do not edit. */\nexport const colors = ${JSON.stringify(Object.fromEntries(color.map(([k, t]) => [k, { light: t.$value, dark: t.$extensions?.mode?.dark ?? t.$value }])), null, 2)} as const;\nexport const radius = ${JSON.stringify(Object.fromEntries(r.map(([k, t]) => [k, t.$value])))} as const;\nexport const space = ${JSON.stringify(Object.fromEntries(leaves(sources.spacing.space).map(([k, t]) => [k, t.$value])))} as const;\nexport const breakpoint = ${JSON.stringify(Object.fromEntries(leaves(sources.breakpoints.breakpoint).map(([k, t]) => [k, parseInt(String(t.$value))])))} as const;\nexport const duration = ${JSON.stringify(Object.fromEntries(dur.map(([k, t]) => [k, parseInt(String(t.$value))])))} as const;\nexport const ease = ${JSON.stringify(Object.fromEntries(ease.map(([k, t]) => [k, t.$value])))} as const;\nexport type ColorToken = keyof typeof colors;\n`,
  'export/tokens.json': JSON.stringify(flat, null, 2),
  'generated/tokens.json': JSON.stringify(flat),
  'export/figma.light.tokens.json': JSON.stringify(mode('light'), null, 2),
  'export/figma.dark.tokens.json': JSON.stringify(mode('dark'), null, 2),
  'export/figma.base.tokens.json': JSON.stringify(rest(), null, 2),
};
out['export/gr8r.css'] = out['styles/gr8r.css'];
export const outputs = out;
if (process.argv[1]?.endsWith('tokens.ts') && process.argv.includes('--check')) {
  const bad = Object.entries(out)
    .filter(([f, t]) => !existsSync(f) || readFileSync(f, 'utf8') !== t)
    .map(([f]) => f);
  if (bad.length) {
    console.error('Out of date: ' + bad.join(', ') + '. Run npm run tokens.');
    process.exit(1);
  }
  console.log('tokens are up to date');
} else if (process.argv[1]?.endsWith('tokens.ts')) {
  for (const [f, t] of Object.entries(out)) {
    mkdirSync(f.split('/').slice(0, -1).join('/'), { recursive: true });
    writeFileSync(f, t);
  }
  console.log(`${color.length} colors, ${type.length} text styles, ${Object.keys(out).length} files`);
}
