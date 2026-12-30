import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

/* The locked look of the studio icon pack. Every object uses these colors, five materials, one light setup and one camera. */
const { PI, sin, cos, tan, abs, min, max, hypot, sqrt, atan2, round, sign, exp } = Math, TAU = PI * 2, rad = (d) => d * PI / 180, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, range = (n, f) => Array.from({ length: n }, (_, i) => f(i, n));
const PALETTE = { blue: '#1F7AE0', deep: '#1B3FA8', green: '#2FA84F', lime: '#8FD02A', red: '#E0262E', orange: '#F2762E', yellow: '#F7B916', gold: '#E0A021', purple: '#8A5BD6', pink: '#F08BB0', sand: '#DCC08A', brown: '#8A4B22', charcoal: '#2B2D33', grey: '#A9ADB5', white: '#F4F4F2' };
const FINISH = {
  satin: { roughness: .38, metalness: 0, clearcoat: .35, clearcoatRoughness: .3 },
  clay: { roughness: .65, metalness: 0 },
  rubber: { roughness: .8, metalness: 0 },
  metal: { roughness: .25, metalness: 1 },
  glass: { transmission: 1, roughness: .05, ior: 1.45, thickness: .3 },
};

/* ---------- geometry ---------- */
const V = (p) => p.isVector3 ? p.clone() : new T.Vector3(p[0], p[1], p[2] ?? 0);
const lean = (g) => { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') g.deleteAttribute(k); g.clearGroups(); return g; };
const matrix = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1 } = {}) => new T.Matrix4().compose(V(p), new T.Quaternion().setFromEuler(new T.Euler(rad(r[0]), rad(r[1]), rad(r[2]))), typeof s === 'number' ? new T.Vector3(s, s, s) : V(s));
const at = (g, o) => g.clone().applyMatrix4(matrix(o));
/** Several forms as one mesh. */
const join = (list) => { const flat = list.some((g) => !g.index); return mergeGeometries(list.map((g) => (flat && g.index ? g.toNonIndexed() : g)), false); };
/** The same small form in many places, as one mesh. */
const many = (g, list) => join(list.map((o) => o.isMatrix4 ? g.clone().applyMatrix4(o) : at(g, o)));
/** Moves every point and turns its normal with it, so a bent form keeps its clean shading. */
const warp = (g, f) => {
  const P = g.attributes.position, N = g.attributes.normal, h = 1e-3;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), u = N.getX(i), v = N.getY(i), w = N.getZ(i), o = f(x, y, z);
    const d = (a, b) => [(a[0] - b[0]) / (2 * h), (a[1] - b[1]) / (2 * h), (a[2] - b[2]) / (2 * h)], X = d(f(x + h, y, z), f(x - h, y, z)), Y = d(f(x, y + h, z), f(x, y - h, z)), Z = d(f(x, y, z + h), f(x, y, z - h));
    const c = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], A = c(Y, Z), B = c(Z, X), C = c(X, Y), n = [0, 1, 2].map((k) => A[k] * u + B[k] * v + C[k] * w), l = hypot(...n) || 1;
    P.setXYZ(i, o[0], o[1], o[2]); N.setXYZ(i, n[0] / l, n[1] / l, n[2] / l);
  }
  return g;
};
/** Smooth shading over curves and bevels, weighted by area, so large flat faces stay flat. */
const smooth = (g, crease = 38) => {
  const P = g.attributes.position, n = P.count, F = new Float32Array(n), N = new Float32Array(n * 3), seen = new Map(), lim = cos(rad(crease)), a = V([0, 0, 0]), b = V([0, 0, 0]), c = V([0, 0, 0]);
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); c.fromBufferAttribute(P, i + 2).sub(a); b.cross(c); F.set([b.x, b.y, b.z], i); for (let k = 0; k < 3; k++) { const q = i + k, key = `${round(P.getX(q) * 1e4)},${round(P.getY(q) * 1e4)},${round(P.getZ(q) * 1e4)}`; (seen.get(key) ?? seen.set(key, []).get(key)).push(i, q); } }
  for (const l of seen.values()) for (let i = 0; i < l.length; i += 2) { const f = l[i], x = F[f], y = F[f + 1], z = F[f + 2], m = hypot(x, y, z) || 1; let X = 0, Y = 0, Z = 0; for (let j = 0; j < l.length; j += 2) { const h = l[j], u = F[h], v = F[h + 1], w = F[h + 2], q = hypot(u, v, w); if (q && (x * u + y * v + z * w) / (m * q) > lim) { X += u; Y += v; Z += w; } } const k = hypot(X, Y, Z) || 1; N.set([X / k, Y / k, Z / k], l[i + 1] * 3); }
  g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g;
};
/** Rounds the corners of an outline. A point may bring its own radius as a third number. */
const soften = (pts, r = 0, closed = true, n = 16) => {
  const out = [], m = pts.length;
  pts.forEach((p, i) => {
    const q = p[2] ?? r; if (!q || (!closed && (i === 0 || i === m - 1))) { out.push([p[0], p[1]]); return; }
    const a = pts[(i + m - 1) % m], b = pts[(i + 1) % m], ax = a[0] - p[0], ay = a[1] - p[1], bx = b[0] - p[0], by = b[1] - p[1], la = hypot(ax, ay), lb = hypot(bx, by), dot = clamp((ax * bx + ay * by) / (la * lb), -1, 1), half = Math.acos(dot) / 2; if (PI / 2 - half < .01) { out.push([p[0], p[1]]); return; }
    const t = min(q / tan(half), la * .499, lb * .499), R = t * tan(half), x = ax / la + bx / lb, y = ay / la + by / lb, l = hypot(x, y), cx = p[0] + x / l * (R / sin(half)), cy = p[1] + y / l * (R / sin(half)); let s = atan2(p[1] + ay / la * t - cy, p[0] + ax / la * t - cx), e = atan2(p[1] + by / lb * t - cy, p[0] + bx / lb * t - cx) - s; while (e > PI) e -= TAU; while (e < -PI) e += TAU;
    const k = max(6, Math.ceil(abs(e) / (PI / 2) * n)); for (let j = 0; j <= k; j++) out.push([cx + cos(s + e * j / k) * R, cy + sin(s + e * j / k) * R]);
  }); return out;
};
const oval = (a, b = a, n = 96) => range(n, (i) => [cos(i / n * TAU) * a, sin(i / n * TAU) * b]);
const rrect = (w, h, r) => soften([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], r);
const star = (n, R, r, soft) => soften(range(n * 2, (i) => { const a = PI / 2 + i / n * PI, q = i % 2 ? r : R; return [cos(a) * q, sin(a) * q]; }), soft);
const flow = (pts, closed = true, n = 160) => new T.CatmullRomCurve3(pts.map((p) => V(p)), closed, 'centripetal').getSpacedPoints(n).slice(0, closed ? n : n + 1).map((p) => [p.x, p.y, p.z]);
/** A plate with soft edges in the shape of an outline, facing forward. */
const plate = (pts, depth, bevel = .05, holes = [], seg = 8) => { const way = (l) => { const v = l.map((p) => new T.Vector2(p[0], p[1])); return T.ShapeUtils.isClockWise(v) ? v.reverse() : v; }, s = new T.Shape(way(pts)); s.holes = holes.map((h) => new T.Path(way(h))); const b = min(bevel, depth / 2 - .001), g = new T.ExtrudeGeometry(s, { depth: depth - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: seg, curveSegments: 64, steps: 1 }); g.translate(0, 0, b - depth / 2); return smooth(lean(g)); };
/** A band of even thickness along a drawn line, for straps, handles and arms. Width runs along z. */
const strip = (line, thick, width, bevel = .04, ends = true) => { const pts = line.length < 24 ? flow(line, false, 96) : line, n = pts.length, L = [], R = []; pts.forEach((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * thick / 2, y = (b[0] - a[0]) / l * thick / 2; L.push([p[0] + x, p[1] + y]); R.push([p[0] - x, p[1] - y]); }); const cap = (p, q) => { const cx = (p[0] + q[0]) / 2, cy = (p[1] + q[1]) / 2, s = atan2(p[1] - cy, p[0] - cx); return range(15, (i) => [cx + cos(s - (i + 1) / 16 * PI) * thick / 2, cy + sin(s - (i + 1) / 16 * PI) * thick / 2]); }; return plate((ends ? [...L, ...cap(L[n - 1], R[n - 1]), ...R.reverse(), ...cap(R[n - 1], L[0])] : [...L, ...R.reverse()]).reverse(), width, bevel); };
/** A turned form from a profile of radius and height, bottom to top. The third number rounds that corner. */
const turn = (profile, { seg = 96, step = 0, from = 0, arc = TAU } = {}) => { let p = soften(profile, 0, false, 10); if (step) p = p.flatMap((a, i) => { const b = p[i + 1]; if (!b) return [a]; const k = max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / step)); return range(k, (j) => [lerp(a[0], b[0], j / k), lerp(a[1], b[1], j / k)]); }); return lean(new T.LatheGeometry(p.map((q) => new T.Vector2(max(0, q[0]), q[1])), seg, from, arc)); };
const cyl = (r, h, soft = .04, r2 = r, seg = 96) => turn([[0, -h / 2], [r, -h / 2, min(soft, r * .98, h * .49)], [r2, h / 2, min(soft, r2 * .98, h * .49)], [0, h / 2]], { seg });
const ball = (a, b = a, c = a, seg = 96) => { const n = max(16, round(seg / 2)), g = lean(new T.LatheGeometry(range(n + 1, (i) => new T.Vector2(i % n ? sin(i / n * PI) : 0, -cos(i / n * PI))), seg)); g.scale(a, b, c); return g; };
const pill = (r, h, seg = 64) => turn([[0, -h / 2], [r, -h / 2, r * .999], [r, h / 2, r * .999], [0, h / 2]], { seg });
const box = (w, h, d, r = .06) => lean(new RoundedBoxGeometry(w, h, d, 8, min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)));
/** A rounded box with points inside its faces, for forms that bend. */
const soft = (w, h, d, r = .06, nx = 24, ny = 24, nz = 12) => {
  const q = 7, line = (size, n) => { const half = size / 2 - r; return [...range(q, (i) => -half - r * tan((1 - i / q) * PI / 4)), ...range(n + 1, (i) => lerp(-half, half, i / n)), ...range(q, (i) => half + r * tan((i + 1) / q * PI / 4))]; }, X = line(w, nx), Y = line(h, ny), Z = line(d, nz), a = X.length - 1, b = Y.length - 1, c = Z.length - 1, g = lean(new T.BoxGeometry(1, 1, 1, a, b, c)), P = g.attributes.position, N = g.attributes.normal;
  for (let i = 0; i < P.count; i++) { const x = X[round((P.getX(i) + .5) * a)], y = Y[round((P.getY(i) + .5) * b)], z = Z[round((P.getZ(i) + .5) * c)], u = clamp(x, r - w / 2, w / 2 - r), v = clamp(y, r - h / 2, h / 2 - r), t = clamp(z, r - d / 2, d / 2 - r), l = hypot(x - u, y - v, z - t) || 1; N.setXYZ(i, (x - u) / l, (y - v) / l, (z - t) / l); P.setXYZ(i, u + (x - u) / l * r, v + (y - v) / l * r, t + (z - t) / l * r); }
  return g;
};
/** A round slab whose outline is a radius for each angle, with points all over, for leaves, sheets, puddles and puffy stars. */
const puck = (R, t, { rings = 20, seg = 160, edge = .12, dome = 0 } = {}) => { const g = turn([[0, -.5], ...range(rings, (i) => [(1 - edge) * (i + 1) / rings, -.5]).slice(0, -1), ...range(17, (i) => [1 - edge + edge * cos((i / 16 - .5) * PI), .5 * sin((i / 16 - .5) * PI)]), ...range(rings, (i) => [(1 - edge) * (1 - (i + 1) / rings), .5])], { seg }); g.rotateX(PI / 2); return warp(g, (x, y, z) => { const q = R(atan2(y, x)), d = hypot(x, y); return [x * q, y * q, z * t * (1 + dome * (1 - d * d))]; }); };
/** The outline of a leaf: pointed at both ends, along x. */
const lens = (L, w) => (t) => { const c = cos(t) ** 2, s = abs(sin(t)), q = w * c / (L * L); return q < 1e-4 ? w / s : (sqrt(s * s + 4 * w * q) - s) / (2 * q); };
/** How far a closed outline reaches from its middle in every direction, for a puck. */
const reach = (pts) => { const q = pts.map(([x, y]) => [atan2(y, x), hypot(x, y)]).sort((a, b) => a[0] - b[0]), n = q.length; return (t) => { while (t > PI) t -= TAU; while (t < -PI) t += TAU; let i = q.findIndex((p) => p[0] > t); if (i < 0) i = 0; const b = q[i], a = q[(i + n - 1) % n], A = a[0] > t ? a[0] - TAU : a[0], B = b[0] < t ? b[0] + TAU : b[0]; return lerp(a[1], b[1], clamp((t - A) / (B - A || 1))); }; };
/** A cushion with any outline: it swells from the edge to the middle without a crease. w is how far in the edge is round. */
const cushion = (pts, t, w, k = 14, { seg = 160, rings = 10 } = {}) => {
  const step = max(1, Math.ceil(pts.length / 72)), o = pts.filter((_, i) => i % step === 0), L = o.map((p, i) => { const q = o[(i + 1) % o.length], c = q[0] - p[0], d = q[1] - p[1]; return [p[0], p[1], c, d, hypot(c, d)]; }).filter((l) => l[4] > 1e-9);
  const R = reach(o), high = (x, y) => { let s = 0, m = 9; for (const [a, b, c, d, l] of L) { const u = clamp(((x - a) * c + (y - b) * d) / (l * l)), e = hypot(x - a - u * c, y - b - u * d); m = min(m, e); s += l * exp(-k * e); } const f = -Math.log(s * k / 2) / k, q = clamp(.3 * m / w + .7 * max(0, Math.log(1 + exp(24 * f / w)) - Math.log(2)) / 24, 0, clamp(6 * (1 - hypot(x, y) / R(atan2(y, x))))); return t / 2 * sqrt(1 - (1 - q) ** 2); };
  return smooth(warp(puck(R, 1, { edge: .4, seg, rings }), (x, y, z) => [x, y, sign(z) * high(x, y)]).toNonIndexed(), 70);
};
/** A thick bent line with even sides, as an outline: check marks and frames. */
const elbow = (line, w, r = .06) => { const n = line.length, L = [], R = [], dir = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }; line.forEach((p, i) => { const a = dir(line[max(0, i - 1)], line[max(1, i)]), b = dir(line[min(n - 2, i)], line[min(n - 1, i + 1)]), x = -(a[1] + b[1]), y = a[0] + b[0], l = hypot(x, y), k = w / 2 / max(.3, (-a[1] * x + a[0] * y) / l) / l; L.push([p[0] + x * k, p[1] + y * k]); R.push([p[0] - x * k, p[1] - y * k]); }); return soften([...L, ...R.reverse()], r); };
/** One smooth cloud from many balls: seen from a point inside, every direction ends at the outermost ball. */
const puff = (from, balls, k = 14) => warp((() => { const g = lean(new T.LatheGeometry(range(97, (i) => new T.Vector2(i % 96 ? sin(i / 96 * PI) : 0, -cos(i / 96 * PI))), 192)); return g; })(), (x, y, z) => { const l = hypot(x, y, z), u = x / l, v = y / l, w = z / l; let s = 0; for (const [a, b, c, r, q = r, t = r] of balls) { const A = (from[0] - a) / r, B = (from[1] - b) / q, C = (from[2] - c) / t, U = u / r, W = v / q, X = w / t, aa = U * U + W * W + X * X, bb = -(A * U + B * W + C * X) / aa, d = bb * bb - (A * A + B * B + C * C - 1) / aa; s += exp(k * (d > 0 ? bb + sqrt(d) : bb - 2 * sqrt(-d))); } const o = Math.log(s) / k * l; return [from[0] + u * o, from[1] + v * o, from[2] + w * o]; });
class Line3 extends T.Curve { constructor(f) { super(); this.f = f; } getPoint(t, o = new T.Vector3()) { const p = this.f(t); return o.set(p[0], p[1], p[2] ?? 0); } }
const curve = (c, closed = false) => { if (typeof c === 'function') return new Line3(c); if (c.isCurve) return c; const q = new T.CatmullRomCurve3(c.map(V), closed, 'centripetal'); q.arcLengthDivisions = 400; return q; };
/** A round wire along a line, with round ends. Taper scales the thickness along the way. */
const tube = (line, r, { closed = false, seg = 96, sides = 32, taper, caps = !closed, flat } = {}) => {
  const c = curve(line, closed), g = lean(new T.TubeGeometry(c, seg, r, sides, closed)), P = g.attributes.position;
  if (taper) for (let i = 0; i <= seg; i++) { const o = c.getPointAt(i / seg), k = taper(i / seg); for (let j = 0; j <= sides; j++) { const q = i * (sides + 1) + j; P.setXYZ(q, o.x + (P.getX(q) - o.x) * k, o.y + (P.getY(q) - o.y) * k, o.z + (P.getZ(q) - o.z) * k); } }
  const out = caps ? join([g, ...[0, 1].map((t) => { const k = r * (taper ? taper(t) : 1), b = ball(max(k, 1e-3), undefined, undefined, sides); b.translate(...c.getPointAt(t)); return b; })]) : g; if (flat) out.scale(...flat); return out;
};
const ring = (R, r, { from = 0, arc = 360, sides = 48, seg = 128, b = R } = {}) => tube((t) => [cos(rad(from + arc * t)) * R, sin(rad(from + arc * t)) * b, 0], r, { closed: arc === 360, seg, sides });
/** A straight round bar between two points. */
const aim = (a, b) => { const p = V(a), q = V(b), d = q.clone().sub(p); return new T.Matrix4().compose(p.add(q).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()), new T.Vector3(1, 1, 1)); };
const rod = (a, b, r, soft = r * .6, r2 = r, seg = 64) => cyl(r, V(a).distanceTo(V(b)), soft, r2, seg).applyMatrix4(aim(a, b));
/** Stitches along a line. */
const stitch = (line, n, len, r = .022, closed = true) => { const c = curve(line, closed), g = pill(r, len, 24); return many(g, range(n, (i) => { const t = closed ? i / n : (i + .5) / n, p = c.getPointAt(t), d = c.getTangentAt(t); return new T.Matrix4().compose(p, new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d), new T.Vector3(1, 1, 1)); })); };
const lift = (pts, z) => pts.map((p) => [p[0], p[1], z]);
/** A skin over part of a ball, from the top down to an edge that may differ all around: icing, sauce, snow. */
const icing = (R, reach, t, { seg = 160, edge = .1, dome = .3, rings = 24 } = {}) => { const g = puck(() => 1, 1, { seg, edge, rings }); return warp(g, (x, y, z) => { const a = atan2(y, x), d = hypot(x, y), q = d * reach(a), k = R + (z + .5) * t * (1 + dome * (1 - d)); return [sin(q) * cos(a) * k, cos(q) * k, -sin(q) * sin(a) * k]; }); };
/** A blend of two pack colors over one form. */
const MIX = new WeakMap(), tint = (g, tone) => { const [a, b] = g.userData.colors.map((c) => new T.Color(tone[c])), m = MIX.get(g), c = new Float32Array(m.length * 3), q = new T.Color(); m.forEach((t, i) => { q.lerpColors(a, b, t); c.set([q.r, q.g, q.b], i * 3); }); g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
const blend = (g, a, b, f) => { const P = g.attributes.position; MIX.set(g, Float32Array.from({ length: P.count }, (_, i) => clamp(f(P.getX(i), P.getY(i), P.getZ(i))))); g.userData.colors = [a, b]; return tint(g, PALETTE); };

/* ---------- materials ---------- */
/** Glass over nothing must stay clear in a picture without a background, yet show its edges and lights. */
const clearGlass = (m) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
  { vec3 tint = sRGBTransferOETF( vec4( attenuationColor, 1.0 ) ).rgb; float full = 1.0 - min( tint.r, min( tint.g, tint.b ) ), rim = pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 2.4 ), seen = saturate( ( material.transmissionAlpha - mix( 0.5, 0.86, step( 0.02, full ) ) ) * mix( 2.0, 7.0, step( 0.02, full ) ) ), light = saturate( max( totalSpecular.r, max( totalSpecular.g, totalSpecular.b ) ) * 1.2 ), a = max( mix( 0.2 + 0.4 * full + ( 0.6 - 0.3 * full ) * rim, 1.0, seen ), light );
  gl_FragColor.rgb = mix( mix( gl_FragColor.rgb, tint + ( 1.0 - tint ) * light * 0.8, step( 0.02, full ) ), gl_FragColor.rgb, seen );
  gl_FragColor = vec4( gl_FragColor.rgb * ( 1.0 - ( 0.34 - 0.2 * full ) * rim ) * a, a ); }`); }; m.customProgramCacheKey = () => 'pack-glass'; return m; };
/** 'blue' is satin plastic. 'metal:gold', 'clay:green', 'rubber:orange' and 'glass:white' name the other four. 'glow:yellow' is satin that gives light. */
const paint = (name, tone = PALETTE) => { const [a, b] = name.includes(':') ? name.split(':') : ['satin', name], glow = a === 'glow', f = FINISH[glow ? 'satin' : a]; if (!f || !(b === 'blend' || PALETTE[b])) throw new Error(`No such material: ${name}`); const m = new T.MeshPhysicalMaterial({ ...f, color: b === 'blend' ? '#FFFFFF' : tone[b], vertexColors: b === 'blend' }); if (glow) { m.emissive.set(tone[b]); m.emissiveIntensity = .55; } if (a === 'glass') { m.color.set('#FFFFFF'); m.attenuationColor.set(tone[b] === PALETTE.white ? '#FFFFFF' : tone[b]); m.attenuationDistance = .42; } m.name = name.includes(':') ? name.replace(':', ' ') : `satin ${name}`; return a === 'glass' ? clearGlass(m) : m; };

/** The material that each part was made with. A change of look starts from it, so every change can be undone. */
const HOME = new WeakMap(), homeOf = (o) => { const n = HOME.get(o); return n.includes(':') ? n.split(':') : ['satin', n]; };
/** The colors of an object, the one that shows most from the locked side first. Every part is drawn small in a flat mark of its color, and the marks are counted. A quiet color counts half. */
const tones = (g, { gl, scene, cam, lock }) => {
  const all = [...g.userData.colors], size = new Map(all.map((c) => [c, 0])), flat = all.map((_, i) => new T.MeshBasicMaterial({ color: new T.Color().setRGB((i + 1) / 255, 0, 0, T.LinearSRGBColorSpace), toneMapped: false })), own = new Map(), to = new T.WebGLRenderTarget(128, 128), px = new Uint8Array(128 * 128 * 4), keep = [cam.position.clone(), cam.quaternion.clone(), cam.aspect];
  g.traverse((o) => { if (o.isMesh) { own.set(o, o.material); o.material = flat[all.indexOf((o.geometry.userData.colors ?? [homeOf(o)[1]])[0])]; } }); lock(); gl.setRenderTarget(to); gl.clear(); gl.render(scene, cam); gl.readRenderTargetPixels(to, 0, 0, 128, 128, px); gl.setRenderTarget(null); for (const [o, m] of own) o.material = m;
  for (let i = 0; i < px.length; i += 4) if (px[i]) size.set(all[px[i] - 1], size.get(all[px[i] - 1]) + (['white', 'grey', 'charcoal', 'sand'].includes(all[px[i] - 1]) ? .5 : 1)); g.traverse((o) => { const c = o.isMesh && o.geometry.userData.colors; if (c) size.set(c[1], max(size.get(c[1]), size.get(c[0]) * .6)); }); cam.position.copy(keep[0]); cam.quaternion.copy(keep[1]); cam.aspect = keep[2]; cam.updateProjectionMatrix(); to.dispose(); for (const m of flat) m.dispose(); return all.sort((a, b) => size.get(b) - size.get(a));
};
/** Dresses an object: another finish on every part, or glass on the parts in the main color, and other hex values for its colors. Light and clear parts keep what they are. */
const dress = (g, { finish = '', colors = {} } = {}, main) => { const tone = { ...PALETTE, ...colors }, made = new Map(), old = new Set(); g.traverse((o) => { if (!o.isMesh) return; old.add(o.material); const [a, b] = homeOf(o), all = o.geometry.userData.colors ?? [b], kind = !finish || a === 'glow' || a === 'glass' || (finish === 'glass' && (b === 'blend' || !all.includes(main))) ? a : finish, key = `${kind}:${b}`; if (!made.has(key)) { const m = paint(key, tone); if (kind === 'metal' && a !== 'metal') { m.metalness = .82; m.roughness = .34; } made.set(key, m); } o.material = made.get(key); o.castShadow = o.receiveShadow = kind !== 'glass'; if (MIX.has(o.geometry)) tint(o.geometry, tone); }); for (const m of old) m.dispose(); };

class Kit {
  constructor(group, bag = { mats: new Map(), names: new Map(), colors: new Set() }) { this.node = group; this.bag = bag; }
  name(n) { const k = (this.bag.names.get(n) ?? 0) + 1; this.bag.names.set(n, k); return k > 1 ? `${n} ${k}` : n; }
  place(o, w) { matrix(w).decompose(o.position, o.quaternion, o.scale); this.node.add(o); }
  /** A named part that holds other parts. Turns are in degrees. */
  group(name, w) { const g = new T.Group(); g.name = this.name(name); this.place(g, w); return new Kit(g, this.bag); }
  add(name, geo, mat = 'white', w) { let m = this.bag.mats.get(mat); if (!m) this.bag.mats.set(mat, m = paint(mat)); for (const c of geo.userData.colors ?? [mat.split(':').pop()]) this.bag.colors.add(c); const o = new T.Mesh(geo, m); HOME.set(o, mat); o.name = this.name(name); o.castShadow = !m.transmission; o.receiveShadow = !m.transmission; this.place(o, w); return this; }
}
/** Builds one object. Its colors are listed on the group. */
export function build(make, name = 'Icon') { const g = new T.Group(); g.name = name; const k = new Kit(g); make(k); g.userData = { colors: [...k.bag.colors] }; g.updateMatrixWorld(true); return g; }
export const drop = (g) => g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });

/* ---------- light and camera ---------- */
const AZ = rad(30), EL = rad(20), VIEW = new T.Vector3(sin(AZ) * cos(EL), sin(EL), cos(AZ) * cos(EL)), RIGHT = new T.Vector3(cos(AZ), 0, -sin(AZ)), UP = new T.Vector3().crossVectors(VIEW, RIGHT), from = (r, u, f) => new T.Vector3().addScaledVector(RIGHT, r).addScaledVector(UP, u).addScaledVector(VIEW, f).normalize();
const KEY = { panel: 5.5, card: 2.3, key: .44, fill: .08, rim: .9, exposure: .74 };
export function openStudio(canvas) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }); gl.setPixelRatio(1); gl.setClearColor(0xffffff, 0); gl.outputColorSpace = T.SRGBColorSpace; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = KEY.exposure; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), pm = new T.PMREMGenerator(gl), room = new RoomEnvironment(), screen = (r, u, f, size, v) => { const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ color: new T.Color(v, v, v), side: T.DoubleSide })); m.position.copy(from(r, u, f)).multiplyScalar(9); m.lookAt(0, 0, 0); room.add(m); }; screen(-.8, .9, 1, 9, KEY.panel); screen(1.15, .12, .8, 10, KEY.card); const env = pm.fromScene(room, .04); scene.environment = env.texture; scene.environmentIntensity = .6; pm.dispose(); room.dispose();
  // The key is one large soft lamp at the top left: a panel that shines in reflections, and four lamps for soft shade between the parts. A dim card fills from the right.
  const keys = [[-.95, .95], [-.6, 1.2], [-1.15, .62], [-.72, .8]].map(([r, u]) => { const l = new T.DirectionalLight('#FFFFFF', KEY.key); l.userData.at = from(r, u, 1); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 5; l.shadow.intensity = .8; return l; }), fill = new T.DirectionalLight('#FFFFFF', KEY.fill), rim = new T.DirectionalLight('#FFFFFF', KEY.rim); fill.userData.at = from(1.3, .1, .7); rim.userData.at = from(.5, .9, -1); scene.add(...[...keys, fill, rim].flatMap((l) => [l, l.target]));
  const cam = new T.PerspectiveCamera(25, 1, .1, 100); let now = null;
  /** Looks at the middle of the object from the locked side and lets it fill 80% of the frame. */
  const frame = (g) => {
    const pts = [], v = new T.Vector3(); g.traverse((o) => { if (!o.isMesh) return; const P = o.geometry.attributes.position, s = max(1, P.count / 2500 | 0); for (let i = 0; i < P.count; i += s) pts.push(v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).clone()); });
    const ball = new T.Box3().setFromPoints(pts).getBoundingSphere(new T.Sphere()), aimAt = ball.center.clone(), c = new T.PerspectiveCamera(25, 1, .1, 200); let d = ball.radius * 5, size = [0, 0];
    for (let k = 0; k < 12; k++) { c.position.copy(aimAt).addScaledVector(VIEW, d); c.lookAt(aimAt); c.updateMatrixWorld(); let a = 9, b = -9, e = 9, f = -9; for (const p of pts) { v.copy(p).project(c); a = min(a, v.x); b = max(b, v.x); e = min(e, v.y); f = max(f, v.y); } const half = d * tan(rad(12.5)); aimAt.addScaledVector(RIGHT, (a + b) / 2 * half).addScaledVector(UP, (e + f) / 2 * half); size = [(b - a) / 2, (f - e) / 2]; d *= max(...size) / .8; }
    for (const l of [...keys, fill, rim]) { l.position.copy(ball.center).addScaledVector(l.userData.at, ball.radius * 3); l.target.position.copy(ball.center); if (l.castShadow) { const s = l.shadow.camera, r = ball.radius * 1.02; s.left = s.bottom = -r; s.right = s.top = r; s.near = ball.radius; s.far = ball.radius * 5; s.updateProjectionMatrix(); l.shadow.normalBias = ball.radius * .012; l.shadow.bias = -.0004; } }
    return { target: aimAt, distance: d, size };
  };
  const show = (g) => { if (now) scene.remove(now.group); now = { group: g, ...frame(g) }; scene.add(g); return now; };
  const lock = () => { cam.aspect = 1; cam.position.copy(now.target).addScaledVector(VIEW, now.distance); cam.near = now.distance / 20; cam.far = now.distance * 4; cam.lookAt(now.target); cam.updateProjectionMatrix(); };
  /** A picture from the locked camera, on nothing. */
  const picture = (px) => { const w = canvas.width, h = canvas.height, big = px <= 1024 ? px * 2 : px, keep = [cam.position.clone(), cam.quaternion.clone(), cam.aspect]; gl.setSize(big, big, false); lock(); gl.render(scene, cam); const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(canvas, 0, 0, px, px); gl.setSize(w, h, false); cam.position.copy(keep[0]); cam.quaternion.copy(keep[1]); cam.aspect = keep[2]; cam.updateProjectionMatrix(); return c; };
  return { gl, scene, cam, show, lock, picture, get now() { return now; }, dispose: () => { if (now) { scene.remove(now.group); drop(now.group); now = null; } for (const l of keys) l.dispose(); env.dispose(); gl.dispose(); } };
}
const blobOf = (c, type) => new Promise((ok, no) => c.toBlob((b) => (b && b.type === type ? ok(b) : no(new Error(`This browser cannot write ${type.split('/')[1].toUpperCase()} files.`))), type, .95));
/** The preview that turns, and the files. Pictures always come from the locked camera. */
export function openStage(canvas, frameBox) {
  const s = openStudio(canvas), ctl = new OrbitControls(s.cam, canvas); ctl.enablePan = false; ctl.enableDamping = true; let dirty = 0, id = 0, order = []; const wake = () => { dirty = 30; }, size = () => { const w = frameBox.clientWidth, h = frameBox.clientHeight, r = min(2, devicePixelRatio || 1); if (!w || !h) return; s.gl.setSize(round(w * r), round(h * r), false); s.cam.aspect = w / h; s.cam.updateProjectionMatrix(); wake(); }, ro = new ResizeObserver(size); ro.observe(frameBox); ctl.addEventListener('change', wake);
  const reset = () => { if (!s.now) return; s.lock(); s.cam.aspect = frameBox.clientWidth / max(1, frameBox.clientHeight); if (s.cam.aspect < 1) s.cam.position.sub(s.now.target).multiplyScalar(1 / s.cam.aspect).add(s.now.target); s.cam.updateProjectionMatrix(); ctl.target.copy(s.now.target); ctl.minDistance = s.now.distance * .45; ctl.maxDistance = s.now.distance * 2.6; ctl.update(); wake(); };
  const loop = () => { id = requestAnimationFrame(loop); if (document.hidden) return; ctl.update(); if (dirty > 0) { dirty--; if (s.now) s.gl.render(s.scene, s.cam); } }; size(); loop();
  return { studio: s, reset, set: (make, name) => { const old = s.now?.group; const g = build(make, name); s.show(g); if (old) drop(old); reset(); order = tones(g, s); return order.map((k) => PALETTE[k]); },
    /** A finish ('', satin, clay, metal or glass) and hex values in the order that set() gave. */
    look: (finish, hex) => { dress(s.now.group, { finish, colors: Object.fromEntries(hex.map((h, i) => [order[i], h])) }, order[0]); wake(); }, spin: (v) => { ctl.autoRotate = v; wake(); }, turn: (x, y) => { const o = s.cam.position.clone().sub(ctl.target), q = new T.Spherical().setFromVector3(o); q.theta += x; q.phi = clamp(q.phi + y, .05, PI - .05); s.cam.position.setFromSpherical(q).add(ctl.target); wake(); }, image: async (px, type, back = '') => { if (px > s.gl.capabilities.maxTextureSize) throw new Error(`This device cannot draw ${px} pixels.`); const c = s.picture(px); wake(); if (!back) return blobOf(c, type); const d = document.createElement('canvas'), x = d.getContext('2d'); d.width = d.height = px; x.fillStyle = back; x.fillRect(0, 0, px, px); x.drawImage(c, 0, 0); return blobOf(d, type); }, glb: async () => { const g = s.now.group.clone(), own = []; g.traverse((o) => { if (o.isMesh && !o.geometry.index) own.push(o.geometry = mergeVertices(o.geometry, 1e-5)); }); try { return new Blob([await new GLTFExporter().parseAsync(g, { binary: true })], { type: 'model/gltf-binary' }); } finally { for (const q of own) q.dispose(); } }, dispose: () => { cancelAnimationFrame(id); ro.disconnect(); ctl.dispose(); s.dispose(); } };
}
export { sin, cos, abs, min, max, hypot, sqrt, atan2, exp, sign, T, PALETTE, PI, TAU, rad, clamp, lerp, ease, range, V, at, join, many, warp, soften, oval, rrect, star, flow, plate, strip, turn, cyl, ball, pill, box, soft, puck, lens, reach, cushion, elbow, puff, curve, tube, ring, aim, rod, stitch, lift, icing, blend };
