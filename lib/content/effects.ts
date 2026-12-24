/** Motion for interfaces, in plain HTML, CSS and a little JavaScript. Everything is a CSS animation or a Web Animation, so it can be paused, slowed down and played again. */
export type EffectValue = string | number;
export type EffectControl = { type: 'color'; value: string } | { type: 'text'; value: string } | { type: 'number'; value: number; min: number; max: number; step: number; unit?: string };
type V = Record<string, EffectValue>;
export interface Effect { id: string; name: string; note: string; use: string; /** What people see who ask for less motion. */ still: string; loops: boolean; controls: Record<string, EffectControl>; html: (v: V) => string; css: (v: V) => string; /** Body of a function that gets the root element. It may return a function that cleans up. */ js?: (v: V) => string }
const color = (value: string): EffectControl => ({ type: 'color', value }), num = (value: number, min: number, max: number, step = 1, unit = ''): EffectControl => ({ type: 'number', value, min, max, step, unit }), text = (value: string): EffectControl => ({ type: 'text', value });
const esc = (s: EffectValue) => String(s).replace(/[&<>"{}]/g, (c) => `&#${c.charCodeAt(0)};`);
const CALM = '@media (prefers-reduced-motion: reduce)', OUT = 'cubic-bezier(0.23, 1, 0.32, 1)', IO = 'cubic-bezier(0.77, 0, 0.175, 1)';
const blobs = (id: string, note: string, a: string, b: string, c: string, base: string, secs: number): Omit<Effect, 'name' | 'use'> => ({ id, note, still: 'The colors stay where they are.', loops: true, controls: { first: color(a), second: color(b), third: color(c), ground: color(base), seconds: num(secs, 6, 40, 1, 's') }, html: () => `<div class="${id}"><span></span><span></span><span></span></div>`, css: (v) => `.${id} {
  position: relative;
  height: 280px;
  overflow: hidden;
  border-radius: 14px;
  background: ${v.ground};
}
.${id} span {
  position: absolute;
  width: 70%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(closest-side, var(--c), transparent);
  animation: ${id} ${v.seconds}s ${IO} infinite alternate;
}
.${id} span:nth-child(1) { --c: ${v.first}; top: -40%; left: -15%; --to: translate(45%, 30%) scale(1.2); }
.${id} span:nth-child(2) { --c: ${v.second}; top: -10%; right: -20%; --to: translate(-50%, 15%) scale(0.85); animation-delay: -${Math.round(+v.seconds / 3)}s; }
.${id} span:nth-child(3) { --c: ${v.third}; bottom: -60%; left: 20%; --to: translate(10%, -35%) scale(1.15); animation-delay: -${Math.round(+v.seconds / 1.5)}s; }
@keyframes ${id} { to { transform: var(--to); } }
${CALM} { .${id} span { animation: none; } }` });
export const EFFECTS: Effect[] = [
  { ...blobs('apricot-gradient', 'Three soft colors drift slowly behind your content.', '#ff9d5c', '#ffd08a', '#ff7a6b', '#fff3e6', 16), name: 'Apricot Gradient', use: 'Behind a headline. Never behind long text' },
  { id: 'blur-crossfade', name: 'Blur Crossfade', note: 'One text becomes another. A little blur hides the moment between them.', use: 'A button or a label that changes its words', still: 'The texts fade without blur.', loops: true, controls: { from: text('Copy the source'), to: text('Copied'), blur: num(4, 0, 12, 1, 'px'), seconds: num(4, 2, 10, 0.5, 's') }, html: (v) => `<p class="blur-crossfade"><span>${esc(v.from)}</span><span aria-hidden="true">${esc(v.to)}</span></p>`, css: (v) => `.blur-crossfade {
  display: grid;
  place-items: center;
  margin: 0;
  font-size: 32px;
  font-weight: 600;
}
.blur-crossfade span { grid-area: 1 / 1; animation: blur-crossfade ${v.seconds}s ease-in-out infinite; }
.blur-crossfade span:last-child { animation-delay: -${+v.seconds / 2}s; }
@keyframes blur-crossfade {
  0%, 44% { opacity: 1; filter: blur(0); }
  50%, 94% { opacity: 0; filter: blur(${v.blur}px); }
  100% { opacity: 1; filter: blur(0); }
}
${CALM} { .blur-crossfade span { animation-name: blur-crossfade-calm; } }
@keyframes blur-crossfade-calm { 0%, 44%, 100% { opacity: 1; } 50%, 94% { opacity: 0; } }` },
  { id: 'gradient-floor', name: 'Gradient Floor', note: 'A floor with lines that runs towards you and fades at the horizon.', use: 'The end of a page, or behind a product picture', still: 'The floor stands still.', loops: true, controls: { line: color('#8b7bff'), ground: color('#14172b'), size: num(48, 24, 96, 4, 'px'), seconds: num(3, 1, 12, 0.5, 's') }, html: () => '<div class="gradient-floor"><div></div></div>', css: (v) => `.gradient-floor {
  position: relative;
  height: 280px;
  overflow: hidden;
  border-radius: 14px;
  background: linear-gradient(${v.ground} 45%, color-mix(in srgb, ${v.line} 45%, ${v.ground}));
  perspective: 260px;
}
.gradient-floor div {
  position: absolute;
  inset: 45% -60% -40%;
  overflow: hidden;
  transform: rotateX(62deg);
  transform-origin: top;
  mask-image: linear-gradient(transparent, #000 55%);
}
.gradient-floor div::before {
  content: '';
  position: absolute;
  inset: -${v.size}px 0 0;
  background:
    linear-gradient(${v.line} 1.5px, transparent 0) 0 0 / 100% ${v.size}px,
    linear-gradient(90deg, ${v.line} 1.5px, transparent 0) 50% 0 / ${v.size}px 100%;
  animation: gradient-floor ${v.seconds}s linear infinite;
}
@keyframes gradient-floor { to { transform: translateY(${v.size}px); } }
${CALM} { .gradient-floor div::before { animation: none; } }` },
  { id: 'gradient-text', name: 'Gradient Text', note: 'Colors move through the letters.', use: 'One short headline on a page. Check that every color can be read', still: 'The colors stand still.', loops: true, controls: { text: text('Agents that ask first'), first: color('#d02b06'), second: color('#8b3fd9'), third: color('#1d5fd1'), seconds: num(6, 2, 20, 1, 's') }, html: (v) => `<h2 class="gradient-text">${esc(v.text)}</h2>`, css: (v) => `.gradient-text {
  margin: 0;
  font-size: clamp(28px, 7vw, 56px);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.03em;
  text-align: center;
  color: transparent;
  background: linear-gradient(90deg, ${v.first}, ${v.second}, ${v.third}, ${v.first}) 0 0 / 300% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  animation: gradient-text ${v.seconds}s linear infinite;
}
@keyframes gradient-text { to { background-position: 300% 0; } }
${CALM} { .gradient-text { animation: none; } }` },
  { id: 'grid-background', name: 'Grid Background', note: 'A quiet grid in which single fields light up.', use: 'Behind a product picture or an empty page', still: 'The grid stays, the fields do not light up.', loops: true, controls: { line: color('#dcdce2'), light: color('#ff6a45'), size: num(40, 20, 80, 4, 'px'), seconds: num(5, 2, 12, 0.5, 's') }, html: () => `<div class="grid-background">${'<i></i>'.repeat(7)}</div>`, css: (v) => { const s = +v.size, at = [[2, 1], [6, 3], [9, 0], [4, 5], [11, 4], [1, 4], [8, 5]]; return `.grid-background {
  position: relative;
  height: 280px;
  background:
    linear-gradient(${v.line} 1px, transparent 0) 0 0 / ${s}px ${s}px,
    linear-gradient(90deg, ${v.line} 1px, transparent 0) 0 0 / ${s}px ${s}px;
  mask-image: radial-gradient(ellipse at center, #000 40%, transparent 78%);
}
.grid-background i {
  position: absolute;
  width: ${s - 1}px;
  height: ${s - 1}px;
  background: ${v.light};
  opacity: 0;
  animation: grid-background ${v.seconds}s ease-in-out infinite;
}
${at.map(([x, y], i) => `.grid-background i:nth-child(${i + 1}) { left: ${x * s + 1}px; top: ${y * s + 1}px; animation-delay: ${(i * +v.seconds / 7).toFixed(1)}s; }`).join('\n')}
@keyframes grid-background { 0%, 40%, 100% { opacity: 0; } 15% { opacity: 0.35; } }
${CALM} { .grid-background i { animation: none; } }`; } },
  { ...blobs('iris-gradient', 'Violet, pink and blue drift slowly behind your content.', '#8b7bff', '#f59ec4', '#5ba8ff', '#f1f0fe', 18), name: 'Iris Gradient', use: 'Behind a headline or a sign-in page' },
  { ...blobs('lagoon-gradient', 'Green and blue drift slowly behind your content.', '#12a594', '#2f7bff', '#b8e45c', '#e6f7f4', 20), name: 'Lagoon Gradient', use: 'Behind a headline or a sign-in page' },
  { id: 'number-ticker', name: 'Number Ticker', note: 'Each digit rolls to its place. Screen readers get the number once.', use: 'A figure that changes while someone looks at it', still: 'The number is there at once.', loops: false, controls: { value: num(1284, 0, 99999, 1), seconds: num(1.2, 0.3, 4, 0.1, 's'), stagger: num(80, 0, 300, 10, 'ms') }, html: (v) => `<p class="number-ticker" role="img" aria-label="${Number(v.value).toLocaleString('en-US')}">${[...Number(v.value).toLocaleString('en-US')].map((c) => (/\d/.test(c) ? `<span data-digit="${c}"><b>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].join('<br>')}</b></span>` : `<span>${c}</span>`)).join('')}</p>`, css: () => `.number-ticker {
  display: flex;
  justify-content: center;
  margin: 0;
  font-size: 72px;
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums;
}
.number-ticker span { height: 1.1em; overflow: hidden; }
.number-ticker b { display: block; font-weight: inherit; }`, js: (v) => `const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.querySelectorAll('[data-digit]').forEach((digit, i) => {
  const end = \`translateY(-\${digit.dataset.digit * 10}%)\`;
  digit.firstElementChild.animate([{ transform: 'translateY(0)' }, { transform: end }], {
    duration: calm ? 0 : ${Math.round(+v.seconds * 1000)},
    delay: calm ? 0 : i * ${v.stagger},
    easing: '${OUT}',
    fill: 'both',
  });
});` },
  { id: 'shimmer-loader', name: 'Shimmer Loader', note: 'Light runs over the shape of what is coming.', use: 'Loading that takes one to three seconds', still: 'The shapes stay, without the light.', loops: true, controls: { base: color('#e9e9ec'), light: color('#fafafa'), seconds: num(1.6, 0.8, 4, 0.1, 's') }, html: () => '<div class="shimmer-loader" role="status" aria-label="Loading"><i></i><i></i><i></i><i></i></div>', css: (v) => `.shimmer-loader { display: grid; gap: 12px; width: min(340px, 100%); margin: auto; }
.shimmer-loader i {
  height: 14px;
  border-radius: 7px;
  background: linear-gradient(100deg, ${v.base} 40%, ${v.light} 50%, ${v.base} 60%) 100% 0 / 300% 100% fixed;
  animation: shimmer-loader ${v.seconds}s linear infinite;
}
.shimmer-loader i:nth-child(1) { width: 48px; height: 48px; border-radius: 12px; }
.shimmer-loader i:nth-child(3) { width: 86%; }
.shimmer-loader i:nth-child(4) { width: 55%; }
@keyframes shimmer-loader { to { background-position: -100% 0; } }
${CALM} { .shimmer-loader i { animation: none; } }` },
  { id: 'text-reveal', name: 'Text Reveal', note: 'Words rise one after the other. Screen readers get the whole sentence.', use: 'One headline, once, when a page opens', still: 'The sentence fades in as one.', loops: false, controls: { text: text('Work that shows how it was done'), seconds: num(0.7, 0.2, 2, 0.1, 's'), stagger: num(70, 0, 250, 10, 'ms') }, html: (v) => `<h2 class="text-reveal" aria-label="${esc(v.text)}">${String(v.text).split(/\s+/).filter(Boolean).map((w) => `<span aria-hidden="true"><b>${esc(w)}</b></span>`).join(' ')}</h2>`, css: (v) => `.text-reveal {
  margin: 0;
  font-size: clamp(26px, 6vw, 48px);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.03em;
  text-align: center;
  text-wrap: balance;
}
.text-reveal span { display: inline-block; overflow: hidden; vertical-align: bottom; padding-bottom: 0.12em; }
.text-reveal b { display: inline-block; font-weight: inherit; animation: text-reveal ${v.seconds}s ${OUT} backwards; }
${String(v.text).split(/\s+/).filter(Boolean).map((_, i) => `.text-reveal span:nth-child(${i + 1}) b { animation-delay: ${i * +v.stagger}ms; }`).join('\n')}
@keyframes text-reveal { from { transform: translateY(110%); } }
${CALM} { .text-reveal b { animation: text-reveal-calm 0.3s ease backwards; animation-delay: 0s !important; } }
@keyframes text-reveal-calm { from { opacity: 0; } }` },
  { id: 'tilt-card', name: 'Tilt Card', note: 'A card leans towards the pointer and lies flat when it leaves. Play shows one round.', use: 'One card that should invite a closer look. Not for lists', still: 'The card does not move.', loops: false, controls: { title: text('Scout'), angle: num(9, 2, 20, 1, '°'), color: color('#2f6fde') }, html: (v) => `<div class="tilt-card"><div><i></i><strong>${esc(v.title)}</strong><p>Finds and reads sources</p></div></div>`, css: (v) => `.tilt-card { width: 240px; margin: auto; perspective: 700px; }
.tilt-card div {
  padding: 20px;
  border: 1px solid #dcdce2;
  border-radius: 16px;
  background: #fff;
  color: #171717;
  box-shadow: 0 12px 28px -14px rgb(0 0 0 / 0.25);
  transition: transform 0.25s ${OUT};
  will-change: transform;
}
.tilt-card i { display: block; height: 110px; margin-bottom: 16px; border-radius: 10px; background: linear-gradient(140deg, ${v.color}, color-mix(in srgb, ${v.color} 45%, #fff)); }
.tilt-card p { margin: 4px 0 0; font-size: 14px; color: #5f5f5f; }`, js: (v) => `const card = root.querySelector('.tilt-card'), face = card.firstElementChild;
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const lean = (x, y) => \`rotateX(\${-y * ${v.angle}}deg) rotateY(\${x * ${v.angle}}deg)\`;
face.animate([[0, 0], [1, -1], [1, 1], [-1, 1], [-1, -1], [0, 0]].map(([x, y]) => ({ transform: lean(x, y) })), { duration: 2600, easing: 'ease-in-out' });
const move = (e) => {
  if (e.pointerType !== 'mouse') return;
  const r = card.getBoundingClientRect();
  face.style.transform = lean(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
};
const rest = () => { face.style.transform = ''; };
card.addEventListener('pointermove', move);
card.addEventListener('pointerleave', rest);
return () => { card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', rest); };` },
];
export const effectDefaults = (e: Effect): V => Object.fromEntries(Object.entries(e.controls).map(([k, c]) => [k, c.value]));
export const effectHtml = (e: Effect, v: V) => `<style>\n${e.css(v)}\n</style>\n${e.html(v)}${e.js ? `\n<script>\n(function (root) {\n${e.js(v).replace(/^/gm, '  ')}\n})(document);\n</script>` : ''}\n`;
export const effectReact = (e: Effect, v: V) => { const name = e.name.replace(/\W/g, ''), jsx = e.html(v).replace(/ class="/g, ' className="').replace(/<br>/g, '<br />'); return `${e.js ? "'use client';\nimport { useEffect, useRef } from 'react';\n\n" : ''}const css = \`${e.css(v).replace(/[\\`]|\$\{/g, '\\$&')}\`;\n\nexport function ${name}() {\n${e.js ? `  const ref = useRef<HTMLDivElement>(null);\n  useEffect(() => {\n    const root: any = ref.current;\n    if (!root) return;\n${e.js(v).replace(/^/gm, '    ').replace(/forEach\(\(digit, i\)/, 'forEach((digit: HTMLElement, i: number)').replace('lean = (x, y)', 'lean = (x: number, y: number)').replace('move = (e)', 'move = (e: PointerEvent)')}\n  }, []);\n` : ''}  return (\n    <div${e.js ? ' ref={ref}' : ''}>\n      <style>{css}</style>\n      ${jsx}\n    </div>\n  );\n}\n`; };
