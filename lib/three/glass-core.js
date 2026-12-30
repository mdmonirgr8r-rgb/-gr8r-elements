/**
 * The shared studio of the glass icon family: soft shapes, materials, light, camera and shadow.
 *
 * Every form is a distance field: a function that says how far a point is from the surface. Fields blend like clay, so
 * each edge is round by construction, and they are turned into fine meshes with exact normals. An icon is a list of parts
 * (body, trim, emblem) in one space. Icons only describe forms; the look lives here once.
 */
import * as T from 'three';

const { min, max, abs, sqrt, cos, sin, PI, floor, ceil, round } = Math;
const len = (a, b) => sqrt(a * a + b * b), len3 = (a, b, c) => sqrt(a * a + b * b + c * c), clamp = (v, a, b) => (v < a ? a : v > b ? b : v), rad = (d) => (d * PI) / 180;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };

/* ---------- flat outlines: { d(x, y), b: [x0, y0, x1, y1] } ---------- */
const box2 = (pts, r = 0) => [min(...pts.map((p) => p[0])) - r, min(...pts.map((p) => p[1])) - r, max(...pts.map((p) => p[0])) + r, max(...pts.map((p) => p[1])) + r];
const join2 = (fs) => [min(...fs.map((f) => f.b[0])), min(...fs.map((f) => f.b[1])), max(...fs.map((f) => f.b[2])), max(...fs.map((f) => f.b[3]))];
const circle = (r, x = 0, y = 0) => ({ d: (a, b) => len(a - x, b - y) - r, b: [x - r, y - r, x + r, y + r] });
const rect = (w, h, r = 0, x = 0, y = 0) => ({ d: (a, b) => { const u = abs(a - x) - w / 2 + r, v = abs(b - y) - h / 2 + r; return min(max(u, v), 0) + len(max(u, 0), max(v, 0)) - r; }, b: [x - w / 2, y - h / 2, x + w / 2, y + h / 2] });
/** A closed outline, grown by r so that its corners are round. */
const poly = (p, r = 0) => {
  const n = p.length;
  return { b: box2(p, r), d: (x, y) => {
    let d = 1e9, s = 1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1], t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1), bx = wx - ex * t, by = wy - ey * t;
      d = min(d, bx * bx + by * by); const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx; if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
    }
    return s * sqrt(d) - r;
  } };
};
/** A round pen stroke along points. */
const line = (p, r) => ({ b: box2(p, r), d: (x, y) => {
  let d = 1e9;
  for (let i = 1; i < p.length; i++) { const ex = p[i][0] - p[i - 1][0], ey = p[i][1] - p[i - 1][1], wx = x - p[i - 1][0], wy = y - p[i - 1][1], t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1), bx = wx - ex * t, by = wy - ey * t; d = min(d, bx * bx + by * by); }
  return sqrt(d) - r;
} });
const arc = (x, y, r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = rad(a0 + ((a1 - a0) * i) / n); return [x + cos(a) * r, y + sin(a) * r]; });
/** A smooth curve through points, in two or three dimensions. */
const spline = (p, closed = false, n = 8) => {
  const m = p.length, at = (i) => (closed ? p[(i + m) % m] : p[clamp(i, 0, m - 1)]), out = [];
  for (let i = 0; i < (closed ? m : m - 1); i++) for (let k = 0; k < n; k++) { const t = k / n, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); out.push(b.map((_, q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); }
  if (!closed) out.push(p[m - 1]); return out;
};
const or2 = (...f) => ({ b: join2(f), d: (x, y) => { let d = 1e9; for (const g of f) d = min(d, g.d(x, y)); return d; } });
const sor2 = (k, ...f) => ({ b: join2(f), d: (x, y) => { let d = f[0].d(x, y); for (let i = 1; i < f.length; i++) d = smin(d, f[i].d(x, y), k); return d; } });
const cut2 = (f, g, k = 0) => ({ b: f.b, d: (x, y) => (k ? -smin(-f.d(x, y), g.d(x, y), k) : max(f.d(x, y), -g.d(x, y))) });
const grow2 = (f, r) => ({ b: [f.b[0] - r, f.b[1] - r, f.b[2] + r, f.b[3] + r], d: (x, y) => f.d(x, y) - r });
const put2 = (f, x = 0, y = 0, s = 1, a = 0) => {
  const c = cos(rad(a)), n = sin(rad(a)), q = [[0, 1], [2, 1], [2, 3], [0, 3]].map(([i, j]) => [x + (f.b[i] * c - f.b[j] * n) * s, y + (f.b[i] * n + f.b[j] * c) * s]);
  return { b: box2(q), d: (u, v) => { const X = (u - x) / s, Y = (v - y) / s; return f.d(X * c + Y * n, Y * c - X * n) * s; } };
};
/** The same outline read from a fine table, for outlines with many points. */
const bake2 = (f, n = 220, pad = .3) => {
  const [x0, y0] = [f.b[0] - pad, f.b[1] - pad], w = f.b[2] + pad - x0, h = f.b[3] + pad - y0, s = max(w, h) / n, nx = ceil(w / s) + 1, ny = ceil(h / s) + 1, v = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[j * nx + i] = f.d(x0 + i * s, y0 + j * s);
  return { b: f.b, d: (x, y) => { const u = (x - x0) / s, q = (y - y0) / s, U = clamp(u, 0, nx - 1.001), Q = clamp(q, 0, ny - 1.001), i = U | 0, j = Q | 0, a = U - i, b = Q - j, k = j * nx + i, o = len(u - U, q - Q) * s; return (v[k] * (1 - a) + v[k + 1] * a) * (1 - b) + (v[k + nx] * (1 - a) + v[k + nx + 1] * a) * b + o; } };
};
const star = (n, R, r, e, a = 90) => poly(Array.from({ length: n * 2 }, (_, i) => { const q = rad(a + (i * 180) / n), k = (i % 2 ? r : R) - e; return [cos(q) * k, sin(q) * k]; }), e);

/* ---------- solid forms: { d(x, y, z), b: [x0, y0, z0, x1, y1, z1] } ---------- */
const F = (d, b) => ({ d, b });
const ball = (r, x = 0, y = 0, z = 0) => F((a, b, c) => len3(a - x, b - y, c - z) - r, [x - r, y - r, z - r, x + r, y + r, z + r]);
const egg = (rx, ry, rz, x = 0, y = 0, z = 0) => F((a, b, c) => { const p = a - x, q = b - y, s = c - z, k = len3(p / rx, q / ry, s / rz), m = len3(p / (rx * rx), q / (ry * ry), s / (rz * rz)); return m < 1e-6 ? -min(rx, ry, rz) : (k * (k - 1)) / m; }, [x - rx, y - ry, z - rz, x + rx, y + ry, z + rz]);
const box = (w, h, d, r, x = 0, y = 0, z = 0) => F((a, b, c) => { const u = abs(a - x) - w / 2 + r, v = abs(b - y) - h / 2 + r, s = abs(c - z) - d / 2 + r; return min(max(u, v, s), 0) + len3(max(u, 0), max(v, 0), max(s, 0)) - r; }, [x - w / 2, y - h / 2, z - d / 2, x + w / 2, y + h / 2, z + d / 2]);
/** An upright round slab: radius r, height h, edge radius e. */
const cyl = (r, h, e, x = 0, y = 0, z = 0) => F((a, b, c) => { const u = len(a - x, c - z) - r + e, v = abs(b - y) - h / 2 + e; return min(max(u, v), 0) + len(max(u, 0), max(v, 0)) - e; }, [x - r, y - h / 2, z - r, x + r, y + h / 2, z + r]);
/** The same slab facing the viewer. */
const disc = (r, h, e, x = 0, y = 0, z = 0) => F((a, b, c) => { const u = len(a - x, b - y) - r + e, v = abs(c - z) - h / 2 + e; return min(max(u, v), 0) + len(max(u, 0), max(v, 0)) - e; }, [x - r, y - r, z - h / 2, x + r, y + r, z + h / 2]);
/** A bar with round ends that may taper. */
const rod = (p, q, r1, r2 = r1) => { const e = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = e[0] * e[0] + e[1] * e[1] + e[2] * e[2]; return F((x, y, z) => { const a = x - p[0], b = y - p[1], c = z - p[2], t = clamp((a * e[0] + b * e[1] + c * e[2]) / l, 0, 1); return len3(a - e[0] * t, b - e[1] * t, c - e[2] * t) - (r1 + (r2 - r1) * t); }, [0, 1, 2].map((i) => min(p[i] - r1, q[i] - r2)).concat([0, 1, 2].map((i) => max(p[i] + r1, q[i] + r2)))); };
/** A hoop: axis 'y' lies flat, 'z' faces the viewer, 'x' stands sideways. */
const hoop = (R, r, axis = 'z', x = 0, y = 0, z = 0) => { const e = R + r; return axis === 'y' ? F((a, b, c) => len(len(a - x, c - z) - R, b - y) - r, [x - e, y - r, z - e, x + e, y + r, z + e]) : axis === 'z' ? F((a, b, c) => len(len(a - x, b - y) - R, c - z) - r, [x - e, y - e, z - r, x + e, y + e, z + r]) : F((a, b, c) => len(len(b - y, c - z) - R, a - x) - r, [x - r, y - e, z - e, x + r, y + e, z + e]); };
/** A bent bar along points; r may be a function of the way from 0 to 1. */
const tube = (p, r, closed = false) => {
  const q = closed ? [...p, p[0]] : p, n = q.length - 1, R = typeof r === 'function' ? r : () => r, w = q.map((_, i) => R(i / n)), m = max(...w), S = [];
  for (let i = 0; i < n; i++) { const a = q[i], e = [q[i + 1][0] - a[0], q[i + 1][1] - a[1], q[i + 1][2] - a[2]]; S.push([a[0], a[1], a[2], e[0], e[1], e[2], 1 / (e[0] * e[0] + e[1] * e[1] + e[2] * e[2]), w[i], w[i + 1] - w[i]]); }
  return F((x, y, z) => { let d = 1e9; for (let i = 0; i < n; i++) { const s = S[i], a = x - s[0], b = y - s[1], c = z - s[2], t = clamp((a * s[3] + b * s[4] + c * s[5]) * s[6], 0, 1), v = len3(a - s[3] * t, b - s[4] * t, c - s[5] * t) - s[7] - s[8] * t; if (v < d) d = v; } return d; }, [0, 1, 2].map((i) => min(...q.map((a) => a[i])) - m).concat([0, 1, 2].map((i) => max(...q.map((a) => a[i])) + m)));
};
/** An outline given depth d and edge radius e. Puff swells the face like a cushion over the width w. */
const slab = (f, d, e, z = 0, puff = 0, w = .3) => F((x, y, c) => { const q = f.d(x, y), t = puff ? clamp(-q / w, 0, 1) : 0, u = q + e, v = abs(c - z) - d / 2 - puff * (1 - (1 - t) * (1 - t)) + e; return min(max(u, v), 0) + len(max(u, 0), max(v, 0)) - e; }, [f.b[0], f.b[1], z - d / 2 - puff, f.b[2], f.b[3], z + d / 2 + puff]);
/** A round cord along an outline. */
const cord = (f, r, z = 0) => F((x, y, c) => len(f.d(x, y), c - z) - r, [f.b[0] - r, f.b[1] - r, z - r, f.b[2] + r, f.b[3] + r, z + r]);
/** An outline turned around the upright axis: x of the outline is the distance from it. */
const lathe = (f, x = 0, z = 0) => { const R = max(f.b[2], -f.b[0]); return F((a, b, c) => f.d(len(a - x, c - z), b), [x - R, f.b[1], z - R, x + R, f.b[3], z + R]); };
const joinB = (f) => [0, 1, 2].map((i) => min(...f.map((g) => g.b[i]))).concat([3, 4, 5].map((i) => max(...f.map((g) => g.b[i]))));
const or = (...f) => F((x, y, z) => { let d = 1e9; for (let i = 0; i < f.length; i++) { const v = f[i].d(x, y, z); if (v < d) d = v; } return d; }, joinB(f));
/** Forms melted together; k is how soft the seam is. */
const melt = (k, ...f) => F((x, y, z) => { let d = f[0].d(x, y, z); for (let i = 1; i < f.length; i++) d = smin(d, f[i].d(x, y, z), k); return d; }, joinB(f));
const cut = (f, g, k = .04) => F((x, y, z) => -smin(-f.d(x, y, z), g.d(x, y, z), k), f.b);
const both = (f, g, k = .04) => F((x, y, z) => -smin(-f.d(x, y, z), -g.d(x, y, z), k), [0, 1, 2].map((i) => max(f.b[i], g.b[i])).concat([3, 4, 5].map((i) => min(f.b[i], g.b[i]))));
const grow = (f, r) => F((x, y, z) => f.d(x, y, z) - r, f.b.map((v, i) => (i < 3 ? v - r : v + r)));
/** Only the skin of a form, t thick. */
const skin = (f, t) => F((x, y, z) => abs(f.d(x, y, z)) - t / 2, f.b.map((v, i) => (i < 3 ? v - t / 2 : v + t / 2)));
const put = (f, x = 0, y = 0, z = 0, s = 1) => F((a, b, c) => f.d((a - x) / s, (b - y) / s, (c - z) / s) * s, f.b.map((v, i) => v * s + [x, y, z][i % 3]));
/** Turned by degrees around x, then y, then z. */
const turn = (f, ax = 0, ay = 0, az = 0) => {
  const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(rad(ax), rad(ay), rad(az), 'ZYX')).elements, c = [];
  for (const i of [0, 3]) for (const j of [1, 4]) for (const k of [2, 5]) c.push([0, 1, 2].map((q) => m[q] * f.b[i] + m[4 + q] * f.b[j] + m[8 + q] * f.b[k]));
  return F((x, y, z) => f.d(m[0] * x + m[1] * y + m[2] * z, m[4] * x + m[5] * y + m[6] * z, m[8] * x + m[9] * y + m[10] * z), [0, 1, 2].map((q) => min(...c.map((p) => p[q]))).concat([0, 1, 2].map((q) => max(...c.map((p) => p[q])))));
};
/** The form and its mirror image on the other side. */
const twin = (f) => { const m = max(f.b[3], -f.b[0]); return F((x, y, z) => f.d(abs(x), y, z), [-m, f.b[1], f.b[2], m, f.b[4], f.b[5]]); };
const bend = (d, b) => F(d, b);

/** Heights of a form as seen from the front, so that an emblem can lie on it. */
function relief(f, b, n = 44) {
  const nx = n + 1, w = (b[2] - b[0]) / n, h = (b[3] - b[1]) / n, top = f.b[5] + .02, low = f.b[2]; let v = new Float32Array(nx * nx);
  for (let j = 0; j < nx; j++) for (let i = 0; i < nx; i++) { const x = b[0] + i * w, y = b[1] + j * h; let z = top, k = 0; for (; k < 90; k++) { const d = f.d(x, y, z); if (d < .0015) break; z -= max(d * .85, .002); if (z < low) break; } v[j * nx + i] = z < low ? NaN : z; }
  const known = v.filter((q) => q === q), floorZ = known.length ? min(...known) : 0; v = v.map((q) => (q === q ? q : floorZ));
  for (let p = 0; p < 3; p++) { const u = v.slice(); for (let j = 0; j < nx; j++) for (let i = 0; i < nx; i++) { let s = 0, c = 0; for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) { const a = i + r, e = j + q; if (a >= 0 && a < nx && e >= 0 && e < nx) { s += v[e * nx + a]; c++; } } u[j * nx + i] = s / c; } v = u; }
  return (x, y) => { const p = clamp((x - b[0]) / w, 0, n - .001), q = clamp((y - b[1]) / h, 0, n - .001), i = p | 0, j = q | 0, a = p - i, e = q - j, k = j * nx + i; return (v[k] * (1 - a) + v[k + 1] * a) * (1 - e) + (v[k + nx] * (1 - a) + v[k + nx + 1] * a) * e; };
}

/* ---------- from field to mesh ---------- */
/** Walks only the cells near the surface, puts one point in each, and slides it onto the exact surface. */
function skinMesh(f, h) {
  const B = 4, b = f.b, p = h * 1.6, o = [b[0] - p, b[1] - p, b[2] - p], N = [0, 1, 2].map((i) => max(1, ceil((b[i + 3] - b[i] + 2 * p) / h / B)) * B), [nx, ny, nz] = N, X = nx + 1, XY = X * (ny + 1), V = new Float32Array(XY * (nz + 1)).fill(NaN), C = new Int32Array(nx * ny * nz).fill(-1), live = [], reach = h * B * .8661 * 1.35, d = f.d;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) if (abs(d(o[0] + (i + 2) * h, o[1] + (j + 2) * h, o[2] + (k + 2) * h)) < reach) {
    live.push([i, j, k]);
    for (let c = k; c <= k + B; c++) for (let q = j; q <= j + B; q++) for (let a = i; a <= i + B; a++) { const n = c * XY + q * X + a; if (V[n] !== V[n]) V[n] = d(o[0] + a * h, o[1] + q * h, o[2] + c * h); }
  }
  const P = [], M = [], e = h * .7, idx = [], cell = [];
  for (const [I, J, K] of live) for (let k = K; k < K + B; k++) for (let j = J; j < J + B; j++) for (let i = I; i < I + B; i++) {
    const n = k * XY + j * X + i, c = [V[n], V[n + 1], V[n + X], V[n + X + 1], V[n + XY], V[n + XY + 1], V[n + XY + X], V[n + XY + X + 1]]; let m = 0; for (let q = 0; q < 8; q++) if (c[q] < 0) m |= 1 << q;
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, s = 0;
    for (let q = 0; q < 8; q++) for (const w of [1, 2, 4]) if (!(q & w)) { const u = c[q], v = c[q | w]; if (u < 0 !== v < 0) { const t = u / (u - v); x += (q & 1) + (w === 1 ? t : 0); y += ((q >> 1) & 1) + (w === 2 ? t : 0); z += (q >> 2) + (w === 4 ? t : 0); s++; } }
    x = o[0] + (i + x / s) * h; y = o[1] + (j + y / s) * h; z = o[2] + (k + z / s) * h; let gx, gy, gz;
    for (let t = 0; t < 2; t++) {
      const a = d(x + e, y - e, z - e), r = d(x - e, y - e, z + e), v = d(x - e, y + e, z - e), w = d(x + e, y + e, z + e); gx = a - r - v + w; gy = -a - r + v + w; gz = -a + r - v + w; const g = len3(gx, gy, gz) || 1; gx /= g; gy /= g; gz /= g;
      if (t === 0) { const q = clamp(d(x, y, z), -h, h); x -= gx * q; y -= gy * q; z -= gz * q; }
    }
    C[k * nx * ny + j * nx + i] = P.length / 3; P.push(x, y, z); M.push(gx, gy, gz); cell.push(i, j, k);
  }
  const at = (i, j, k) => (i < 0 || j < 0 || k < 0 ? -1 : C[k * nx * ny + j * nx + i]), dist = (a, c) => (P[a * 3] - P[c * 3]) ** 2 + (P[a * 3 + 1] - P[c * 3 + 1]) ** 2 + (P[a * 3 + 2] - P[c * 3 + 2]) ** 2;
  const quad = (a, q, c, r, flip) => { if (a < 0 || q < 0 || c < 0 || r < 0) return; if (!flip) [q, r] = [r, q]; if (dist(a, c) < dist(q, r)) idx.push(a, q, c, a, c, r); else idx.push(a, q, r, q, c, r); };
  for (let t = 0; t < cell.length; t += 3) {
    const i = cell[t], j = cell[t + 1], k = cell[t + 2], n = k * XY + j * X + i, v = V[n] < 0;
    if (v !== V[n + 1] < 0) quad(at(i, j, k), at(i, j - 1, k), at(i, j - 1, k - 1), at(i, j, k - 1), v);
    if (v !== V[n + X] < 0) quad(at(i, j, k), at(i, j, k - 1), at(i - 1, j, k - 1), at(i - 1, j, k), v);
    if (v !== V[n + XY] < 0) quad(at(i, j, k), at(i - 1, j, k), at(i - 1, j - 1, k), at(i, j - 1, k), v);
  }
  return { P: new Float32Array(P), M: new Float32Array(M), idx: new Uint32Array(idx) };
}

/* ---------- the look ---------- */
const lin = (hex) => { const c = new T.Color(hex); return [c.r, c.g, c.b]; };
const MILK = lin('#FFF3EC'), PEACH = lin('#FFC9B0'), AMBER = lin('#FF9A4A'), VIVID = lin('#F2601A');
const STOPS = [[0, MILK], [.13, MILK], [.4, PEACH], [.66, AMBER], [.93, VIVID]];
const ramp = (t, out) => { t = clamp(t, 0, 1); let i = 1; while (i < STOPS.length - 1 && t > STOPS[i][0]) i++; const [a, p] = STOPS[i - 1], [b, q] = STOPS[i], u = smooth(a, b, t) * .5 + (.5 * (t - a)) / (b - a); for (let k = 0; k < 3; k++) out[k] = p[k] + (q[k] - p[k]) * u; return out; };

const EDGE = `
  outgoingLight = mix( outgoingLight, diffuseColor.rgb, GLOW );
  float rimEdge = pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 2.4 );
  outgoingLight = mix( outgoingLight, vec3( 1.0, 0.68, 0.51 ), rimEdge * mix( EDGE_VIVID, EDGE_MILK, smoothstep( 0.25, 0.8, diffuseColor.b ) ) );
  float peak = max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) );
  if ( peak > 1.0 ) outgoingLight = mix( outgoingLight, outgoingLight / peak, HUE );
#include <opaque_fragment>`;
/** Pulls the lit color toward the base color, keeps its hue where the light is strong, and lays a soft peach-white edge over it, stronger where the glass is milky. */
const glow = (m, mix, vivid, milk, hue) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', EDGE.replace('GLOW', mix.toFixed(2)).replace('EDGE_VIVID', vivid.toFixed(2)).replace('EDGE_MILK', milk.toFixed(2)).replace('HUE', hue.toFixed(2))); }; m.customProgramCacheKey = () => `glow${mix}${vivid}${milk}${hue}`; return m; };
const materials = () => ({
  body: glow(new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, clearcoat: .35, clearcoatRoughness: .3, envMapIntensity: .55 }), .6, .24, .62, .55),
  clear: glow(new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, clearcoat: .35, clearcoatRoughness: .3, envMapIntensity: .55, transparent: true, opacity: .46, depthWrite: false }), .6, .5, .8, .55),
  trim: new T.MeshPhysicalMaterial({ vertexColors: true, color: '#F2601A', roughness: .18, clearcoat: 1, clearcoatRoughness: .06, emissive: '#F2601A', emissiveIntensity: .35, envMapIntensity: .62 }),
  emblem: glow(new T.MeshPhysicalMaterial({ vertexColors: true, color: '#FFF7F2', roughness: .3, clearcoat: .6, clearcoatRoughness: .2, emissive: '#FFF1EA', emissiveIntensity: .35, envMapIntensity: .13 }), .1, .5, .5, .1),
});
/** How a crease is tinted: always a warmer tone, never gray. */
const CREASE = { body: [.93, .5, .3], clear: [.95, .6, .4], trim: [.78, .42, .3], emblem: [.98, .72, .56] };

/** A white photo studio: a large soft box at the upper left, a strip at the right, a warm floor. */
function studioLight() {
  const s = new T.Scene(), add = (g, c, k, x, y, z) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); return m; };
  add(new T.SphereGeometry(20, 32, 16), '#FFC9AB', .62, 0, 0, 0); add(new T.PlaneGeometry(6, 6), '#FFFFFF', 13, -8, 9, 7); add(new T.PlaneGeometry(1.6, 11), '#FFF2EA', 7, 11, 3, 3); add(new T.PlaneGeometry(14, 3), '#FFFFFF', 5, 0, 13, -4); add(new T.PlaneGeometry(26, 26), '#FFDCCB', .7, 0, -9, 0); return s;
}

/* ---------- parts of an icon ---------- */
class Kit {
  parts = [];
  add(kind, f, o = {}) { this.parts.push({ kind, f, ...o }); return f; }
  body(f, o) { return this.add('body', f, o); }
  clear(f, o) { return this.add('clear', f, o); }
  trim(f, o) { return this.add('trim', f, o); }
  white(f, o) { return this.add('emblem', f, o); }
  /** Puts a flat outline on the front of a form, following its curve. */
  mark(f2, on, o = {}) {
    const f = put2(f2, o.x ?? 0, o.y ?? 0, o.s ?? 1, o.a ?? 0), t = o.t ?? .17, e = o.e ?? .07, lift = o.lift ?? .045, b = [f.b[0] - .06, f.b[1] - .06, f.b[2] + .06, f.b[3] + .06], z = typeof on === 'number' ? () => on : relief(on, b), flat = slab(f, t, e), hs = [];
    if (typeof on === 'number') hs.push(on); else for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) hs.push(z(b[0] + ((b[2] - b[0]) * i) / 8, b[1] + ((b[3] - b[1]) * j) / 8));
    return this.add(o.kind ?? 'emblem', F((x, y, c) => flat.d(x, y, c - z(x, y) - lift), [f.b[0], f.b[1], min(...hs) + lift - t / 2 - .02, f.b[2], f.b[3], max(...hs) + lift + t / 2 + .02]), { grain: .7, ...o });
  }
}

/** One renderer for the whole family. draw() leaves the finished icon on its canvas. */
export function openStudio(canvas) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }); gl.toneMapping = T.NoToneMapping; gl.outputColorSpace = T.SRGBColorSpace; gl.setClearColor(0xffffff, 0); gl.setPixelRatio(1);
  const scene = new T.Scene(), pm = new T.PMREMGenerator(gl), room = studioLight(), env = pm.fromScene(room, .035); scene.environment = env.texture; pm.dispose();
  const key = new T.DirectionalLight('#FFFFFF', 1.35), rim = new T.DirectionalLight('#FFC6A0', 1.3), fill = new T.HemisphereLight('#FFFFFF', '#FFD2BC', .75); key.position.set(-4, 6, 6); rim.position.set(5, 3, -5); scene.add(key, rim, fill);
  // The same camera for every icon: straight from the front, a little above eye level.
  const cam = new T.PerspectiveCamera(24, 1, .1, 40), up = rad(11); cam.position.set(0, sin(up) * 9, cos(up) * 9); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const mats = materials(), order = { body: 0, trim: 0, emblem: 0, clear: 2 };

  /** Builds the meshes of one icon. Fine is 1 for a 2048 px picture and about .55 for a tile. */
  function build(make, fine = 1) {
    const kit = new Kit(); make(kit); const parts = kit.parts, all = joinB(parts.map((p) => p.f)), size = max(all[3] - all[0], all[4] - all[1]), group = new T.Group();
    for (const p of parts) { const b = p.f.b, thin = min(b[3] - b[0], b[4] - b[1], b[5] - b[2]); p.h = clamp(thin / 11, size / 260, size / 105) * (p.grain ?? 1) / fine; p.g = skinMesh(p.f, p.h); }
    const near = (x, y, z, lim) => { let d = lim; for (const p of parts) { const b = p.f.b, q = max(b[0] - x, x - b[3], b[1] - y, y - b[4], b[2] - z, z - b[5]); if (q < d && p.kind !== 'clear') { const v = p.f.d(x, y, z); if (v < d) d = v; } } return d; };
    let lo = 1e9, hi = -1e9; for (const p of parts) if (p.kind === 'body' && !p.span) for (let i = 1; i < p.g.P.length; i += 3) { lo = min(lo, p.g.P[i]); hi = max(hi, p.g.P[i]); }
    const marks = parts.filter((p) => p.kind === 'emblem').map((p) => p.f), touch = (x, y, z, lim) => { let d = lim; for (const f of marks) { const b = f.b; if (max(b[0] - x, x - b[3], b[1] - y, y - b[4], b[2] - z, z - b[5]) < d) d = min(d, f.d(x, y, z)); } return clamp(1 - d / lim, 0, 1); };
    const s = size / 2.2, reach = [.05 * s, .14 * s, .32 * s], c = [0, 0, 0];
    for (const p of parts) {
      const { P, M, idx } = p.g, n = P.length / 3, col = new Float32Array(P.length), tint = CREASE[p.kind], [a, b] = p.span ?? [lo, hi], f = p.f.d;
      for (let i = 0; i < n; i++) {
        const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], u = M[i * 3], v = M[i * 3 + 1], w = M[i * 3 + 2]; let o = 0;
        for (let k = 0; k < 3; k++) { const t = reach[k]; o += max(0, t - near(x + u * t, y + v * t, z + w * t, t)) / t * [.42, .4, .34][k]; } o = clamp(o * (p.kind === 'emblem' ? .7 : 1) - .04, 0, .85);
        if (p.kind === 'body' || p.kind === 'clear') {
          const g = typeof p.tone === 'function' ? p.tone(x, y, z, u, v, w) : p.tone ?? (y - a) / (b - a || 1); ramp(g, c); o = min(.85, o + .42 * touch(x, y, z, .17 * s) ** 2);
          // Thin places let light through, and light gathers low on the side away from the lamp.
          const t = .2 * s, thin = clamp(1 + f(x - u * t, y - v * t, z - w * t) / t, 0, 1) * .26, pool = clamp(u * .75 - v * .35 + .1, 0, 1) * clamp(1.25 - abs(g - .62) * 1.7, 0, 1) * .3;
          const bounce = clamp(-v, 0, 1) * .34 * (1 - g * .6); for (let q = 0; q < 3; q++) c[q] += ([1, .5, .3][q] - c[q]) * bounce; for (let q = 0; q < 3; q++) c[q] += ([1, .6, .34][q] - c[q]) * thin * smooth(.45, 1, g) + ([1, .7, .5][q] - c[q]) * pool;
        } else if (p.kind === 'trim') c[0] = c[1] = c[2] = .62;
        else { const side = (1 - clamp(w, 0, 1)) ** 1.3 * (.62 - v * .38 + u * .12); for (let q = 0; q < 3; q++) c[q] = [.95, .95, .97][q] + ([.98, .62, .48][q] - .95) * clamp(side, 0, .9); }
        for (let q = 0; q < 3; q++) col[i * 3 + q] = c[q] * (1 - o + o * tint[q]);
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(M, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(new T.BufferAttribute(idx, 1)); const m = new T.Mesh(g, mats[p.kind]); m.userData.face = p.face; m.renderOrder = p.layer ?? order[p.kind]; group.add(m);
    }
    fit(group, parts); group.add(shadow(parts, group.matrixWorld)); return group;
  }

  /** A soft orange shade on the floor, in the shape of what stands near it. */
  function shadow(parts, place) {
    const b = joinB(parts.map((p) => p.f)), floorY = min(...parts.map((p) => { let m = 1e9; for (let i = 1; i < p.g.P.length; i += 3) m = min(m, p.g.P[i]); return m; })), w = b[3] - b[0], full = max(w, b[4] - b[1]), pad = min((full * 1.333 - w) / 2, full * .3), x0 = b[0] - pad, z0 = b[2] - full * .3, W = w + 2 * pad, D = b[5] - b[2] + full * .6, n = 96, high = (b[4] - floorY) * .55; let v = new Float32Array(n * n);
    for (const { g } of parts) for (let i = 0; i < g.P.length; i += 3) { const y = g.P[i + 1] - floorY; if (y < high) { const X = ((g.P[i] - x0) / W) * n | 0, Z = ((g.P[i + 2] - z0) / D) * n | 0; v[Z * n + X] = max(v[Z * n + X], (1 - y / high) ** 1.6); } }
    const blur = (rx, rz) => { for (const [a, q, r] of [[1, n, rx], [n, 1, rz]]) { const u = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let t = 0; for (let k = -r; k <= r; k++) { const e = i + k; if (e >= 0 && e < n) t += v[j * q + e * a]; } u[j * q + i * a] = t / (2 * r + 1); } v = u; } };
    const soft = full * .058; for (let i = 0; i < 3; i++) blur(clamp(round(soft / W * n), 2, 9), clamp(round(soft * 1.3 / D * n), 2, 9)); const px = new Uint8Array(n * n * 4), top = max(...v) || 1, at = new T.Vector3();
    // It also fades out before the edge of the picture, so nothing is ever cut.
    for (let i = 0; i < n * n; i++) { const a = i % n, q = (i / n) | 0, e = min(a, n - 1 - a, q, n - 1 - q) / 10; at.set(x0 + ((a + .5) / n) * W, floorY, z0 + ((q + .5) / n) * D).applyMatrix4(place).project(cam); px.set([255, 255, 255, 255 * min(1, (v[i] / top) * 1.05) * smooth(0, 1, e) * (1 - smooth(.8, .97, max(abs(at.x), abs(at.y))))], i * 4); }
    const t = new T.DataTexture(px, n, n); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; const m = new T.Mesh(new T.PlaneGeometry(W, D), new T.MeshBasicMaterial({ map: t, color: '#FF7A3A', transparent: true, opacity: .36, depthWrite: false })); m.rotation.x = -PI / 2; m.scale.y = -1; m.position.set(x0 + W / 2, floorY - full * .004, z0 + D / 2 + full * .02); m.material.side = T.DoubleSide; m.renderOrder = -1; m.name = 'shadow'; return m;
  }

  /** Centers the object and lets it fill three quarters of the frame. */
  function fit(group, parts) {
    const v = new T.Vector3(), b = joinB(parts.map((p) => p.f)); let s = 2.6 / max(b[3] - b[0], b[4] - b[1]); group.position.set(-(b[0] + b[3]) / 2 * s, -(b[1] + b[4]) / 2 * s, -(b[2] + b[5]) / 2 * s);
    for (let k = 0; k < 6; k++) {
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9; group.scale.setScalar(s); group.updateMatrixWorld();
      for (const { g } of parts) for (let i = 0; i < g.P.length; i += 9) { v.set(g.P[i], g.P[i + 1], g.P[i + 2]).applyMatrix4(group.matrixWorld).project(cam); x0 = min(x0, v.x); x1 = max(x1, v.x); y0 = min(y0, v.y); y1 = max(y1, v.y); }
      const q = 1.5 / max(x1 - x0, y1 - y0), half = 9 * Math.tan(rad(12)); s *= q; group.position.multiplyScalar(q); group.position.x -= (x0 + x1) / 2 * half * q; const dy = (y0 + y1) / 2 * half * q; group.position.y -= dy * cos(up); group.position.z += dy * sin(up);
    }
    group.scale.setScalar(s); group.updateMatrixWorld();
  }
  const drop = (g) => g.traverse((o) => { o.geometry?.dispose(); if (o.name === 'shadow') { o.material.map.dispose(); o.material.dispose(); } });
  /** How much of the emblem can be seen, and the box the object fills, for the build check. */
  function measure(make, px = 256) {
    const g = build(make, .55), on = new T.MeshBasicMaterial({ color: '#ffffff' }), off = new T.MeshBasicMaterial({ color: '#0000ff' }), saw = (f) => { g.children.forEach((m) => { m.visible = m.name !== 'shadow' && f(m); }); gl.setSize(px, px, false); gl.render(scene, cam); const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'); x.drawImage(gl.domElement, 0, 0); return x.getImageData(0, 0, px, px).data; };
    const mark = new Set(g.children.filter((m) => m.material === mats.emblem)), glass = new Set(g.children.filter((m) => m.material === mats.clear)); g.children.forEach((m) => { if (m.name !== 'shadow') m.material = mark.has(m) || m.userData.face ? on : off; }); scene.background = null; scene.add(g); const alone = saw((m) => mark.has(m)), all = saw((m) => !glass.has(m)), full = saw(() => true); let a = 0, b = 0, x0 = px, x1 = 0, y0 = px, y1 = 0;
    for (let i = 0; i < px * px; i++) { if (alone[i * 4 + 3] > 128) { a++; if (all[i * 4] > 128) b++; } if (full[i * 4 + 3] > 128) { const x = i % px, y = (i / px) | 0; x0 = min(x0, x); x1 = max(x1, x + 1); y0 = min(y0, y); y1 = max(y1, y + 1); } }
    scene.remove(g); drop(g); on.dispose(); off.dispose(); return { emblem: a / px / px, seen: b / (a || 1), box: [x0 / px, y0 / px, x1 / px, y1 / px] };
  }
  return {
    gl, scene, cam, build, measure,
    /** Draws one icon at px by px with a clear background, or on the given color. */
    draw(make, px, fine, back) { if (gl.domElement.width !== px || gl.domElement.height !== px) gl.setSize(px, px, false); const g = build(make, fine); scene.background = back ? new T.Color(back) : null; scene.add(g); gl.render(scene, cam); scene.remove(g); drop(g); return gl.domElement; },
    dispose() { env.dispose(); Object.values(mats).forEach((m) => m.dispose()); room.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); gl.dispose(); },
  };
}

export { abs, arc, bake2, ball, bend, both, box, ceil, circle, clamp, cord, cos, cut, cut2, cyl, disc, egg, floor, grow, grow2, hoop, lathe, len, len3, line, max, melt, min, or, or2, PI, poly, put, put2, rad, rect, rod, round, sin, skin, slab, smin, smooth, sor2, spline, sqrt, star, tube, turn, twin };
