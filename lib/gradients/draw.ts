import type { Look } from './data';
import { frag, VERT, type SceneId } from './shader';
/** Hex to OKLab, so that two colors meet without a gray middle. */
export function oklab(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16), f = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s];
}
type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
/** One drawing surface for any number of gradients. Browsers allow only a few of them, so the library shares a single one. */
export class Painter {
  readonly canvas: HTMLCanvasElement; private gl: WebGLRenderingContext; private progs = new Map<SceneId, Prog>();
  constructor(canvas?: HTMLCanvasElement) {
    this.canvas = canvas ?? document.createElement('canvas'); const gl = this.canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('This browser cannot draw live gradients. The still pictures work everywhere.'); this.gl = gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }
  get lost() { return this.gl.isContextLost(); }
  get max() { return this.gl.getParameter(this.gl.MAX_RENDERBUFFER_SIZE) as number; }
  private prog(s: SceneId): Prog {
    const old = this.progs.get(s); if (old) return old; const gl = this.gl, p = gl.createProgram()!;
    for (const [t, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag(s)]] as const) { const x = gl.createShader(t)!; gl.shaderSource(x, src); gl.compileShader(x); gl.attachShader(p, x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(`${s}: ${gl.getShaderInfoLog(x)}`); }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); const u = Object.fromEntries(['R', 'T', 'S', 'G', 'L', 'C', 'K', 'V'].map((n) => [n, gl.getUniformLocation(p, n)])), o = { p, u }; this.progs.set(s, o); return o;
  }
  /** `at` runs from 0 to 1 over one loop. */
  draw(s: SceneId, l: Look, w: number, h: number, at: number) {
    const gl = this.gl, { p, u } = this.prog(s), c = this.canvas; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } gl.viewport(0, 0, w, h); gl.useProgram(p);
    gl.uniform2f(u.R, w, h); gl.uniform1f(u.T, at - Math.floor(at)); gl.uniform1f(u.S, l.seed); gl.uniform1f(u.G, l.grain); gl.uniform1f(u.L, l.light); gl.uniform3fv(u.C, l.colors.flatMap(oklab)); gl.uniform4f(u.K, l.scale, l.warp, (l.angle * Math.PI) / 180, 0); gl.uniform4fv(u.V, l.v); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  free() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); this.progs.clear(); }
}
