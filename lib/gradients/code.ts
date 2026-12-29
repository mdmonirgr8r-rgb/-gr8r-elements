import type { Gradient, Look } from './data';
import { frag, VERT } from './shader';
/** The player for other sites. It is written once: the types between « and » stay in the React file and are cut out of the web page. */
const PLAYER = `function play(canvas«: HTMLCanvasElement», colors«: string[]», seconds«: number», still«: boolean») {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return () => {};
  const make = () => {
    const p = gl.createProgram()«!»;
    for (const [kind, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]« as [number, string][]») { const s = gl.createShader(kind)«!»; gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const u = (n«: string») => gl.getUniformLocation(p, n);
    gl.uniform3fv(u('C'), colors.flatMap(oklab)); gl.uniform1f(u('S'), LOOK.seed); gl.uniform1f(u('G'), LOOK.grain); gl.uniform1f(u('L'), LOOK.light); gl.uniform4f(u('K'), LOOK.scale, LOOK.warp, LOOK.angle * Math.PI / 180, 0); gl.uniform4fv(u('V'), LOOK.v);
    return { R: u('R'), T: u('T') };
  };
  let at = make(), frame = 0, seen = true;
  const calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw = (ms«: number») => {
    const k = Math.min(devicePixelRatio || 1, 1.5), w = Math.max(1, Math.round(canvas.clientWidth * k)), h = Math.max(1, Math.round(canvas.clientHeight * k));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h); gl.uniform2f(at.R, w, h); gl.uniform1f(at.T, calm ? 0.1 : (ms / 1000 / seconds + 0.1) % 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (ms«: number») => { draw(ms); frame = calm || !seen ? 0 : requestAnimationFrame(loop); }, wake = () => { if (!frame) frame = requestAnimationFrame(loop); };
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }), size = new ResizeObserver(wake);
  const lost = (e«: Event») => { e.preventDefault(); cancelAnimationFrame(frame); frame = 0; }, back = () => { at = make(); wake(); };
  eye.observe(canvas); size.observe(canvas); canvas.addEventListener('webglcontextlost', lost); canvas.addEventListener('webglcontextrestored', back); wake();
  return () => { cancelAnimationFrame(frame); eye.disconnect(); size.disconnect(); canvas.removeEventListener('webglcontextlost', lost); canvas.removeEventListener('webglcontextrestored', back); };
}
function oklab(hex«: string») {
  const n = parseInt(hex.slice(1), 16), f = (v«: number») => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s];
}`;
const typed = PLAYER.replace(/[«»]/g, ''), plain = PLAYER.replace(/«[^»]*»/g, '');
const parts = (g: Gradient, l: Look) => { const { colors, time, ...rest } = l; return { colors: JSON.stringify(colors), time, look: JSON.stringify(rest), vert: JSON.stringify(VERT), frag: `\`${frag(g.set)}\`` }; };
/** Shown until the first frame, and where WebGL is missing. */
export const fallback = (c: readonly string[]) => `linear-gradient(135deg, ${c.slice(0, 4).join(', ')})`;
export const componentName = (g: Gradient) => `${g.name.replace(/[^A-Za-z0-9]/g, '')}Gradient`;
/** One file for React with nothing to install. */
export function gradientReact(g: Gradient, l: Look = g.look): string {
  const p = parts(g, l), n = componentName(g);
  return `'use client';
/* ${g.name}, an animated gradient from Gr8r Elements. It fills its parent, rests off screen and holds still for people who prefer less motion. */
import { useEffect, useRef, type CSSProperties } from 'react';

export interface ${n}Props {
  /** Five hex colors, from the ground to the light. */ colors?: string[];
  /** Length of one loop. */ seconds?: number;
  still?: boolean;
  className?: string;
  style?: CSSProperties;
}
const COLORS = ${p.colors};
const LOOK = ${p.look};
const VERT = ${p.vert};
const FRAG = ${p.frag};

export function ${n}({ colors = COLORS, seconds = ${p.time}, still = false, className, style }: ${n}Props) {
  const ref = useRef<HTMLCanvasElement>(null), key = colors.join();
  useEffect(() => play(ref.current!, key.split(','), seconds, still), [key, seconds, still]);
  return <canvas ref={ref} aria-hidden="true" className={className} style={{ display: 'block', width: '100%', height: '100%', background: \`linear-gradient(135deg, \${colors.slice(0, 4).join(', ')})\`, ...style }} />;
}
export default ${n};

${typed}
`;
}
/** A page of its own, to open, host or put into a frame. */
export function gradientHtml(g: Gradient, l: Look = g.look): string {
  const p = parts(g, l);
  return `<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${g.name}</title>
<style>html, body { height: 100%; margin: 0; } canvas { display: block; width: 100%; height: 100%; background: ${fallback(l.colors)}; }</style>
<canvas id="gradient" aria-hidden="true"></canvas>
<script>
const LOOK = ${p.look};
const VERT = ${p.vert};
const FRAG = ${p.frag};
${plain}
play(document.getElementById('gradient'), ${p.colors}, ${p.time}, false);
</script>
</html>
`;
}
