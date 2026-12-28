/* A small ray marcher for the 3D and robot avatars. gcc -O3 -ffast-math -march=native render.c -lm -o /tmp/avr
   Reads a scene from stdin, writes raw RGBA to stdout. One frame for each angle. See scenes.py. */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct { float x, y, z; } V;
static inline V v(float x, float y, float z) { V r = {x, y, z}; return r; }
static inline V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V mul(V a, float s) { return v(a.x * s, a.y * s, a.z * s); }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline float len(V a) { return sqrtf(dot(a, a)); }
static inline V norm(V a) { return mul(a, 1 / (len(a) + 1e-9f)); }
static inline float cl(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static inline float mx(float a, float b) { return a > b ? a : b; }
static inline float mn(float a, float b) { return a < b ? a : b; }
/* type: E ellipsoid, B box, C capsule with two radii, T torus, Y cylinder, K cone. mat: 0 clay, 1 plastic, 2 metal, 3 soft, 4 dark glass, 5 light */
typedef struct { char t; int mir, mat; float k, p[8], rot[3]; V col; float R[9]; V bc; float br; } P;
static P S[96]; static int N; static float cy, sy;
static void mat3(P *s) { float a = s->rot[0], b = s->rot[1], c = s->rot[2], ca = cosf(a), sa = sinf(a), cb = cosf(b), sb = sinf(b), cc = cosf(c), sc = sinf(c); float m[9] = {cb * cc, sa * sb * cc - ca * sc, ca * sb * cc + sa * sc, cb * sc, sa * sb * sc + ca * cc, ca * sb * sc - sa * cc, -sb, sa * cb, ca * cb}; memcpy(s->R, m, sizeof m); }
static float prim(const P *s, V q) {
  if (s->mir) q.x = fabsf(q.x);
  const float *p = s->p; V d;
  if (s->t == 'C') { V a = v(p[0], p[1], p[2]), b = v(p[3], p[4], p[5]), pa = sub(q, a), ba = sub(b, a); float h = cl(dot(pa, ba) / dot(ba, ba), 0, 1); return len(sub(pa, mul(ba, h))) - (p[6] + (p[7] - p[6]) * h); }
  d = sub(q, v(p[0], p[1], p[2])); const float *R = s->R; V e = v(R[0] * d.x + R[3] * d.y + R[6] * d.z, R[1] * d.x + R[4] * d.y + R[7] * d.z, R[2] * d.x + R[5] * d.y + R[8] * d.z);
  if (s->t == 'E') { V a = v(e.x / p[3], e.y / p[4], e.z / p[5]), b = v(a.x / p[3], a.y / p[4], a.z / p[5]); float k0 = len(a), k1 = len(b); return k0 < 1e-4f ? -mn(p[3], mn(p[4], p[5])) : k0 * (k0 - 1) / k1; }
  if (s->t == 'B') { float r = p[6]; V a = v(fabsf(e.x) - p[3] + r, fabsf(e.y) - p[4] + r, fabsf(e.z) - p[5] + r); return len(v(mx(a.x, 0), mx(a.y, 0), mx(a.z, 0))) + mn(mx(a.x, mx(a.y, a.z)), 0) - r; }
  if (s->t == 'T') { float a = sqrtf(e.x * e.x + e.z * e.z) - p[3]; return sqrtf(a * a + e.y * e.y) - p[4]; }
  if (s->t == 'Y') { float r = p[5], a = sqrtf(e.x * e.x + e.z * e.z) - p[3] + r, b = fabsf(e.y) - p[4] + r; return mn(mx(a, b), 0) + sqrtf(mx(a, 0) * mx(a, 0) + mx(b, 0) * mx(b, 0)) - r; }
  /* K: rounded cone frustum, p3 low radius, p4 high radius, p5 half height, p6 round */
  { float r = p[6], r1 = p[3] - r, r2 = p[4] - r, h = p[5] - r, qx = sqrtf(e.x * e.x + e.z * e.z), qy = e.y, k2x = r2 - r1, k2y = 2 * h, cax = qx - mn(qx, qy < 0 ? r1 : r2), cay = fabsf(qy) - h, t = cl(((r2 - qx) * k2x + (h - qy) * k2y) / (k2x * k2x + k2y * k2y), 0, 1), cbx = qx - r2 + k2x * t, cby = qy - h + k2y * t, sg = (cbx < 0 && cay < 0) ? -1 : 1; return sg * sqrtf(mn(cax * cax + cay * cay, cbx * cbx + cby * cby)) - r; }
}
static float map(V q, V *col, float *mt) {
  float d = 1e9f; V c = v(0, 0, 0); float m[6] = {0};
  for (int i = 0; i < N; i++) {
    const P *s = &S[i]; float k = fabsf(s->k);
    if (!col) { V b = s->bc; if (s->mir) { V a = q; a.x = fabsf(a.x); b = sub(a, b); } else b = sub(q, b); float e = len(b) - s->br; if (s->k >= 0 && e > d + k) continue; if (s->k < 0 && -e < d - k && e > k) continue; }
    float a = prim(s, q);
    if (s->k < 0) { float h = cl(.5f - .5f * (d + a) / k, 0, 1), nd = d + (-a - d) * h + k * h * (1 - h); if (col && s->mat >= 0) { float w = h > .5f ? 1 : 0; c = add(mul(c, 1 - w), mul(s->col, w)); for (int j = 0; j < 6; j++) m[j] *= 1 - w; m[s->mat] += w; } d = nd; continue; }
    if (k < .002f) { if (a < d) { d = a; if (col) { c = s->col; memset(m, 0, sizeof m); m[s->mat] = 1; } } continue; }
    float h = cl(.5f + .5f * (d - a) / k, 0, 1);
    if (col) { float w = cl((h - .5f) * 1.0f + .5f, 0, 1); c = add(mul(c, 1 - w), mul(s->col, w)); for (int j = 0; j < 6; j++) m[j] *= 1 - w; m[s->mat] += w; }
    d = d * (1 - h) + a * h - k * h * (1 - h);
  }
  if (col) { *col = c; memcpy(mt, m, sizeof m); }
  return d;
}
static inline V turn(V a) { return v(cy * a.x - sy * a.z, a.y, sy * a.x + cy * a.z); } /* world to character */
static inline float M(V q) { return map(turn(q), 0, 0); }
static V nrm(V p) { float e = .0016f; V k = v(M(v(p.x + e, p.y - e, p.z - e)), M(v(p.x - e, p.y - e, p.z + e)), M(v(p.x - e, p.y + e, p.z - e))); float f = M(v(p.x + e, p.y + e, p.z + e)); return norm(v(k.x - k.y - k.z + f, -k.x - k.y + k.z + f, -k.x + k.y - k.z + f)); }
static float march(V o, V d, float t0, float t1) { float t = t0; for (int i = 0; i < 110 && t < t1; i++) { float h = M(add(o, mul(d, t))); if (h < .0007f * t) return t; t += h * .86f; } return -1; }
static float shade(V o, V d, float k) { float r = 1, t = .03f; for (int i = 0; i < 26 && t < 3; i++) { float h = M(add(o, mul(d, t))); r = mn(r, k * h / t); if (r < .005f) return 0; t += cl(h, .03f, .22f); } r = cl(r, 0, 1); return r * r * (3 - 2 * r); }
static float ao(V p, V n) { float o = 0, w = 1; for (int i = 1; i < 6; i++) { float h = .055f * i * i * .42f + .02f; o += (h - M(add(p, mul(n, h)))) * w; w *= .72f; } return cl(1 - 1.5f * o, 0, 1); }
static float box(V d, V c, V u, V r, float w, float h, float s) { float z = dot(d, c); if (z <= .05f) return 0; float a = fabsf(dot(d, u) / z), b = fabsf(dot(d, r) / z); return cl((w - a) / s + .5f, 0, 1) * cl((h - b) / s + .5f, 0, 1); }
/* The studio: a large soft box from above left, a strip on the right, a warm floor and a cool ceiling. */
static V env(V d, float s) { float g = d.y * .5f + .5f; V c = add(mul(v(.30f, .27f, .29f), 1 - g), mul(v(.72f, .76f, .86f), g)); V a = norm(v(-.55f, .75f, .5f)), u = norm(v(.75f, .55f, 0)), r = norm(v(-.3f, .3f, -.9f)); c = add(c, mul(v(2.7f, 2.6f, 2.45f), box(d, a, u, r, .42f, .55f, .1f + s))); V a2 = norm(v(.95f, .1f, .25f)); c = add(c, mul(v(1.25f, 1.3f, 1.5f), box(d, a2, v(0, 1, 0), norm(v(-.25f, 0, .95f)), 1.1f, .14f, .08f + s))); return c; }
static V aces(V x) { float a[3] = {x.x, x.y, x.z}; for (int i = 0; i < 3; i++) { float c = a[i] * .82f; a[i] = cl((c * (2.51f * c + .03f)) / (c * (2.43f * c + .59f) + .14f), 0, 1); a[i] = a[i] <= .0031308f ? a[i] * 12.92f : 1.055f * powf(a[i], 1 / 2.4f) - .055f; } return v(a[0], a[1], a[2]); }
static int ray(float px, float py, V *out) {
  /* A long lens from slightly above. */
  V o = v(0, .55f, 7.2f), f = norm(sub(v(0, 0, 0), o)), r = norm(v(-f.z, 0, f.x)), u = v(r.y * f.z - r.z * f.y, r.z * f.x - r.x * f.z, r.x * f.y - r.y * f.x), d = norm(add(mul(f, 4.6f), add(mul(r, px), mul(u, py))));
  if (u.y < 0) { u = mul(u, -1); d = norm(add(mul(f, 4.6f), add(mul(r, px), mul(u, py)))); }
  float t = march(o, d, 5.0f, 9.4f); if (t < 0) return 0;
  V p = add(o, mul(d, t)), n = nrm(p), c, q = turn(p); float m[6]; map(q, &c, m); { float s = 0; for (int i = 0; i < 6; i++) s += m[i]; if (s > 0) for (int i = 0; i < 6; i++) m[i] /= s; }
  if (m[3] > .02f || m[0] > .02f) { float a = sinf(q.x * 61 + sinf(q.y * 47) * 2) * sinf(q.y * 57 + sinf(q.z * 43) * 2) * sinf(q.z * 53 + sinf(q.x * 51) * 2); n = norm(add(n, mul(v(a, a * .7f, -a * .6f), m[3] * .16f + m[0] * .035f))); }
  V L = norm(v(-.55f, .8f, .62f)), F = norm(v(.8f, .15f, .55f)), B = norm(v(.35f, .5f, -.9f)), pn = add(p, mul(n, .006f)); float A = ao(p, n), sh = shade(pn, L, 7), nl = dot(n, L), wrap = .22f + .2f * m[3], di = cl((nl + wrap) / (1 + wrap), 0, 1) * (sh * .88f + .12f), fi = cl(dot(n, F) * .5f + .5f, 0, 1), sky = .5f + .5f * n.y, bo = cl(-n.y * .6f + .3f, 0, 1), nv = cl(-dot(n, d), 0, 1), fr = powf(1 - nv, 5);
  V deep = v(c.x * c.x * .9f + .1f * c.x, c.y * c.y * .85f + .1f * c.y, c.z * c.z * .9f + .12f * c.z); /* shadows keep their color */
  V lit = add(add(mul(v(2.05f, 1.98f, 1.86f), di), mul(v(.30f, .33f, .42f), sky * A)), add(mul(v(.26f, .28f, .36f), fi * A), mul(v(.24f, .19f, .17f), bo * A)));
  float sd = cl(di * 1.35f, 0, 1); V alb = add(mul(deep, 1 - sd), mul(c, sd)); V dif = v(alb.x * lit.x, alb.y * lit.y, alb.z * lit.z);
  V re = sub(d, mul(n, 2 * dot(d, n))); float occ = mn(1, A * 1.15f), rs = shade(pn, norm(add(re, v(0, .02f, 0))), 5) * .6f + .4f; V e0 = env(re, .05f), e1 = env(re, .42f);
  float rim = powf(1 - nv, 3) * cl(dot(n, B) + .75f, 0, 1) * .55f;
  V res = v(0, 0, 0);
  res = add(res, mul(add(dif, mul(e1, (.018f + .11f * fr) * occ)), m[0]));
  res = add(res, mul(add(dif, mul(e0, (.045f + .5f * fr) * occ * rs)), m[1]));
  { float a = occ * rs; V k = add(mul(e0, .62f), mul(e1, .38f)); float f1 = .25f + .75f * fr; V t1 = add(mul(c, 1 - .5f * fr), v(.5f * fr, .5f * fr, .5f * fr)); (void)f1; res = add(res, mul(add(v(k.x * t1.x * a, k.y * t1.y * a, k.z * t1.z * a), mul(dif, .28f)), m[2])); }
  res = add(res, mul(add(dif, mul(c, powf(1 - nv, 2.2f) * .55f * A)), m[3]));
  res = add(res, mul(add(mul(dif, .5f), mul(e0, (.05f + .8f * fr) * occ)), m[4]));
  res = add(res, mul(add(mul(c, 1.7f), mul(e0, .03f)), m[5]));
  res = add(res, mul(v(.85f, .9f, 1.05f), rim * (.5f * m[0] + .5f * m[1] + .35f * m[2] + .3f * m[3])));
  *out = aces(res); return 1;
}
int main(int ac, char **av) {
  int W = atoi(av[1]), na = atoi(av[2]), ss = atoi(av[3]); float ang[64]; for (int i = 0; W && i < na; i++) ang[i] = atof(av[4 + i]) * .0174533f;
  char l[512]; while (fgets(l, sizeof l, stdin)) { P *s = &S[N]; memset(s, 0, sizeof *s); if (sscanf(l, "%c %d %d %f %f %f %f %f %f %f %f %f %f %f %f %f %f %f", &s->t, &s->mir, &s->mat, &s->k, &s->p[0], &s->p[1], &s->p[2], &s->p[3], &s->p[4], &s->p[5], &s->p[6], &s->p[7], &s->rot[0], &s->rot[1], &s->rot[2], &s->col.x, &s->col.y, &s->col.z) != 18) continue; mat3(s); float *p = s->p; s->bc = v(p[0], p[1], p[2]); s->br = s->t == 'E' ? mx(p[3], mx(p[4], p[5])) : s->t == 'B' ? sqrtf(p[3] * p[3] + p[4] * p[4] + p[5] * p[5]) : s->t == 'T' ? p[3] + p[4] : s->t == 'Y' ? sqrtf(p[3] * p[3] + p[4] * p[4]) : sqrtf(mx(p[3], p[4]) * mx(p[3], p[4]) + p[5] * p[5]); if (s->t == 'C') { V b = v(p[3], p[4], p[5]); s->br = len(sub(b, s->bc)) * .5f + mx(p[6], p[7]); s->bc = mul(add(s->bc, b), .5f); } N++; }
  if (!W) { cy = 1; sy = 0; for (int i = 0; i < na; i++) { float x = atof(av[4 + i * 2]), y = atof(av[5 + i * 2]), z = 1.6f; for (int j = 0; j < 400; j++) { float h = M(v(x, y, z)); if (h < .001f || z < -1.5f) break; z -= h * .7f; } printf("%.3f ", z); } return 0; }
  unsigned char *o = malloc(W * W * 4);
  for (int a = 0; a < na; a++) { cy = cosf(ang[a]); sy = sinf(ang[a]);
    for (int y = 0; y < W; y++) for (int x = 0; x < W; x++) { float r = 0, g = 0, b = 0, h = 0; for (int j = 0; j < ss; j++) for (int i = 0; i < ss; i++) { V c; float px = ((x + (i + .5f) / ss) / W * 2 - 1) * .94f, py = (1 - (y + (j + .5f) / ss) / W * 2) * .94f; if (ray(px, py, &c)) { r += c.x; g += c.y; b += c.z; h++; } } unsigned char *q = o + (y * W + x) * 4; if (h) { q[0] = r / h * 255 + .5f; q[1] = g / h * 255 + .5f; q[2] = b / h * 255 + .5f; } else q[0] = q[1] = q[2] = 0; q[3] = h * 255 / (ss * ss) + .5f; }
    fwrite(o, 1, W * W * 4, stdout); }
  return 0;
}
