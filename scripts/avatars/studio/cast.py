"""The characters. Each function builds one and returns its face: gap, height of eyes and mouth, kind, size, color."""
import math, random
from kit import *
from kit import _me as kit_me
CAST = {}
def char(f): CAST[f.__name__] = f; return f
def face(gap, y, m=None, eye='dot', size=15, color='#17131f', mouth='smile', x=0, flat=0, w=9, **k): return dict(k, gap=gap, y=y, m=m, eye=eye, size=size, color=color, mouth=mouth, x=x, flat=flat, w=w)
# ---- 3D characters: glaze, fur, jelly and stone ---------------------------------------------------
@char
def pomo():
    skin = glaze('#5f9a2c', bands=[(0, '#4f8a2a'), (.42, '#8fbf3a'), (.72, '#d3d653'), (1, '#f0b23e')], span=(-1.1, .95), speck=None)
    lathe(skin, [(0, -1.12), (.5, -1.12), (.98, -.86), (.98, -.3), (.66, .1), (.5, .5), (.36, .86), (.08, .84), (0, .74)], sm=4)
    tube(mat('#6a4527', .7, bump=.5, scale=30), [(0, .72, 0, .06), (.02, .95, 0, .05), (.1, 1.16, .02, .075)])
    leaf = [(0, 0), (.2, .2), (.52, .24), (.86, .04), (.56, -.12), (.2, -.12)]
    plate(glaze('#3f8a35'), leaf, 0, .035, .034, (.06, .98, .04), (-28, -24, 12), sm=8); tube(glaze('#76b04c'), [(.1, 1.0, .06, .014), (.4, 1.04, .25, .014), (.74, .97, .4, .006)])
    for s in (1, -1):
        blend(skin, [ball(None, s * .9, -.42, .2, .17, .2, .17, rot=(0, 0, s * 30)), ball(None, s * 1.04, -.62, .3, .16, .16, .16)], smooth=6); ball(glaze('#3d6d26'), s * .4, -1.1, .34, .27, .13, .34)
    for s in (1, -1): ball(mat('#ef7f5a', .6, sss=.3), s * .52, -.33, .765, .13, .085, .03, rot=(0, s * 32, 0))
    return face(.27, -.1, -.34, size=18, w=9, tall=1.12)
@char
def tuft():
    b = ball(satin('#ff8f86'), 0, -.12, 0, .8, .92, .74, sq=.92); fur(b, mat('#ffb9a6', .5, sheen=.5, glow=.16), .56, 4600, .07, thick=.014)
    wood = mat('#f6e7cf', .5, coat=.4, bump=.15, scale=30, bands=[(0, '#b98457'), (1, '#fff3de')], span=(.5, 1.35))
    for s in (1, -1):
        tube(wood, [(s * .3, .62, .05, .085), (s * .42, .9, .05, .075), (s * .66, 1.08, .08, .06), (s * .74, 1.3, .1, .035)]); tube(wood, [(s * .42, .9, .05, .06), (s * .34, 1.12, .1, .05), (s * .4, 1.3, .12, .03)]); ball(glaze('#7a2d5c'), s * .34, -1.13, .26, .29, .12, .36)
    ball(satin('#ffe3cf', '#fff1e4', span=(-.4, .4)), 0, .04, .52, .56, .4, .46, sq=.9); ball(glaze('#7a2d5c'), 0, .0, 1.0, .1, .07, .06)
    return face(.3, .14, -.16, 'dot', 16, w=9, mouth='cat', tall=1.05)
@char
def fathom():
    br, dk = metal('#e0a043', .2, bump=.04, scale=20), metal('#a8642a', .3)
    lathe(br, [(0, 1.12), (.42, 1.1), (.84, .8), (.94, .3), (.86, -.2), (.68, -.42), (.68, -.5)], sm=3); tube(dk, spline([(0, -.4, -.9, .035), (0, .3, -.96, .035), (0, 1.0, -.42, .035), (0, 1.13, 0, .035), (0, 1.03, .4, .035)], 8), raw=True)
    lathe(satin('#d9cdb2', bump=.25, scale=60), [(.7, -.46), (.98, -.6), (1.16, -.94), (1.1, -1.14), (0, -1.14)], sm=3, sz=.82); ring(br, 0, -.52, 0, .74, .1); [ball(dk, .8 * math.cos(a), -.45, .8 * math.sin(a), .055) for a in [i * math.pi / 6 for i in range(12)]]
    disc(br, 0, .28, .74, .62, .2, .08); ring(dk, 0, .28, .94, .555, .07, (90, 0, 0)); disc(BLACK(), 0, .28, .95, .5, .02); [ball(br, .555 * math.cos(a), .28 + .555 * math.sin(a), 1.0, .045) for a in [i * math.pi / 5 + .3 for i in range(10)]]
    ball(glass('#9be8ee', .0, .25), 0, .28, .96, .5, .5, .17)
    for s in (1, -1): disc(br, s * .9, .3, .12, .3, .1, .05, (0, 0, 90)); disc(BLACK(), s * .98, .3, .12, .2, .04, .02, (0, 0, 90)); [tube(br, [(s * 1.03, .12, .12 + k * .1, .02), (s * 1.03, .48, .12 + k * .1, .02)]) for k in (-1, 0, 1)]
    lathe(br, [(0, 1.3), (.13, 1.29), (.15, 1.2), (.1, 1.1), (.2, 1.06)], sm=2); tube(satin('#c9402f'), [(.62, .84, -.4, .075), (1.05, .8, -.6, .075), (1.2, .2, -.55, .075), (1.12, -.5, -.3, .075)])
    return face(.21, .3, .1, 'bar', 19, '#8df6ff', flat=1, w=7, mouth='flat')
@char
def syntax():
    amber = glaze('#ff9a1f', bands=[(0, '#ff4f3a'), (.5, '#ff8f1f'), (1, '#ffcf45')], span=(-1.05, 1.05), sss=.3, rough=.2)
    for s in (1, -1): tube(amber, [(s * .7, 1.0, 0, .15), (s * .9, .98, 0, .17), (s * 1.0, .8, 0, .18), (s * 1.0, .3, 0, .18), (s * 1.24, 0, 0, .17), (s * 1.0, -.3, 0, .18), (s * 1.0, -.8, 0, .18), (s * .9, -.98, 0, .17), (s * .7, -1.0, 0, .15)], n=14)
    ball(glass('#8b7bff', .02, .9, film=380), 0, 0, 0, .7, .7, .66); ball(mat('#1b1464', .3, coat=1, bands=[(0, '#0f0b3a'), (1, '#4331c4')], span=(-.5, .5)), 0, 0, 0, .54, .54, .5)
    for k in range(3): a = k * 2.094 + .4; tube(light(['#ff7ad1', '#69e6ff', '#ffd45e'][k], 2.4), [(math.cos(a + t * .5) * .6, math.sin(a + t * .5) * .6, .1 - t * .06, .02 + .014 * math.sin(math.pi * t / 4)) for t in range(5)])
    return face(.22, .05, -.17, 'led', 16, '#ffe08a', w=8, air=1, mouth='smirk')
@char
def leo():
    import colorsys
    A, B, W = lacquer('#ee7a1c'), lacquer('#c9451c'), oak('#e3b06c')
    for k, (R, w, z, m, n, o) in enumerate([(1.22, .2, -.2, B, 14, .5), (1.06, .19, -.02, A, 14, 0), (.86, .15, .14, W, 14, .5)]):
        for i in range(n): a = 2 * math.pi * (i + o) / n; ca, sa = math.cos(a), math.sin(a); r0 = R * .52; P = [(r0, -w * .5), (R * .8, -w), (R, 0), (R * .8, w), (r0, w * .5)]; plate(m, [(p * ca - q * sa, p * sa + q * ca) for p, q in P], z, .085, .03)
    disc(oak('#f0c48a', .8, grain=(5, 5, .5)), 0, -.02, .34, .62, .16, .07); 
    for s in (1, -1): disc(A, s * .5, .52, .3, .19, .11, .05); disc(W, s * .5, .52, .37, .1, .08, .03); disc(lacquer('#fff2da'), s * .16, -.27, .5, .19, .1, .06)
    plate(lacquer('#3a1c14'), [(-.14, .08), (.14, .08), (0, -.1)], 0, .07, .035, (0, -.1, .66), sm=0); ball(A, 0, -.5, .44, .14, .1, .1)
    return face(.26, .14, None, size=17, w=9, brow='#c9451c', lean=-10)

@char
def umber():
    stalk = satin('#fbeedd', sss=.3); lathe(stalk, [(0, -1.14), (.52, -1.14), (.64, -.92), (.5, -.5), (.4, -.1), (.42, .2)], sm=4)
    cap = jelly('#7a3ff0', bands=[(0, '#3f1fb0'), (.5, '#7a46f2'), (1, '#d79bff')], span=(-.05, 1.0), trans=.3)
    lathe(cap, [(0, 1.02), (.5, .98), (.98, .66), (1.2, .18), (1.14, -.06), (.96, -.04), (.8, .08), (.36, .14)], sm=4)
    for i in range(40): a = i * math.pi / 20; box(satin('#e9d3f5'), .74 * math.cos(a), .06, .74 * math.sin(a), .3, .05, .008, .006, (0, -math.degrees(a), 0), seg=2)
    cream = glaze('#fff3d6', sss=.3); P = [(-.42, .8, .2), (.3, .74, .23), (.02, .42, .2), (-.75, .32, .17), (.76, .36, .2), (.38, .12, .1), (-.36, .13, .12), (-.02, .98, .13)]
    for x, y, r in P: q = max(0, 1 - (x / 1.2) ** 2 - ((y - .05) / .98) ** 2) ** .5; ball(cream, x, y, 1.12 * q, r, r * .92, .07 + .04 * q, rot=(-math.degrees(math.atan2(y * .9, q + .01)) * .8, math.degrees(math.atan2(x, q + .01)) * .8, 0))
    for s in (1, -1): tube(stalk, [(s * .5, -.62, .1, .1), (s * .72, -.7, .22, .1), (s * .78, -.9, .32, .11)])
    return face(.2, -.36, -.6, size=18, w=6, skin='#c9b6ab', mouth='smirk')
@char
def magma():
    rock = mat('#2b2230', .28, coat=.8, coatr=.15, bump=.5, scale=5, bands=[(0, '#1b1626'), (.7, '#4a3346'), (1, '#7a3a34')], span=(-1.1, .6)); lathe(rock, [(0, -1.14), (1.0, -1.08), (1.14, -.92), (.92, -.4), (.66, .2), (.52, .56), (.36, .56), (.3, .4), (0, .36)], sm=3, n=11, smooth=True)
    hot = light('#ff5a14', .85, bands=[(0, '#ff1f04'), (.55, '#ff5208'), (1, '#ffa41c')], span=(-.9, .7), coat=1, rough=.2)
    parts = [ring(None, 0, .54, 0, .42, .15), ball(None, 0, .56, 0, .4, .14, .4)]
    for x0, x1, y1, z0, z1, r in [(-.3, -.52, -.2, .36, .74, .12), (.12, .02, .18, .44, .62, .11), (.36, .6, -.5, .26, .72, .13), (-.42, -.86, -.55, .05, .3, .1), (.44, .74, .0, .0, .2, .1)]: parts += [tube(None, [(x0, .52, z0, r), ((x0 + x1) / 2, (.5 + y1) / 2, (z0 + z1) / 2, r * .75), (x1, y1, z1, r * 1.25)])]
    blend(hot, parts, .026, 8)
    puff = satin('#fff0e2', '#ffd2b0', span=(1.35, .7), sss=.4); blend(puff, [ball(None, x, y, z, r) for x, y, z, r in [(-.16, .84, 0, .2), (.12, .9, .05, .23), (-.02, 1.1, 0, .2), (.2, 1.18, -.03, .13)]], .026, 5)
    for s in (1, -1): ball(rock, s * .5, -1.06, .72, .26, .13, .24)
    return face(.25, -.34, -.6, 'led', 18, '#ffd35c', w=10, lean=16, mouth='fang')
@char
def kettle():
    cu, br, wd = metal('#f08a5c', .13, bump=-.18, scale=7), metal('#ffcf7a', .18), oak('#7a4526', 1, coat=1, grain=(.6, 5, 5))
    lathe(cu, [(0, -1.0), (.7, -1.0), (1.02, -.62), (1.0, -.1), (.72, .32), (.5, .4)], sm=4); ring(br, 0, .4, 0, .5, .05); lathe(cu, [(.46, .4), (.42, .54), (.2, .64), (0, .66)], sm=3); ball(wd, 0, .78, 0, .13, .12, .13)
    tube(cu, [(.8, -.5, .1, .24), (1.02, -.28, .14, .17), (1.12, .1, .18, .11), (1.3, .3, .22, .1)]); ring(br, 1.31, .31, .22, .1, .025, (0, 0, -40))
    tube(br, [(-.66, .34, 0, .045), (-.76, .8, 0, .045), (-.5, 1.12, 0, .045)]); tube(br, [(.66, .34, 0, .045), (.76, .8, 0, .045), (.5, 1.12, 0, .045)]); tube(wd, [(-.52, 1.12, 0, .085), (0, 1.24, 0, .105), (.52, 1.12, 0, .085)])
    box(br, 0, -.34, .84, .62, .33, .2, .19, (-6, 0, 0)); box(BLACK(), 0, -.34, .89, .55, .26, .2, .18, (-6, 0, 0))
    for s in (1, -1): ball(br, s * .5, -1.08, .42, .15, .11, .15); ball(br, s * .54, -1.08, -.4, .15, .11, .15)
    return face(.28, -.32, -.42, 'one', 18, '#ffc46b', flat=1, w=6, mouth='flat')
@char
def lantern():
    ir, br = mat('#23343f', .35, metal=.4, coat=1, coatr=.1), metal('#e9b45a', .2)
    lathe(ir, [(0, -1.16), (.78, -1.16), (.86, -1.02), (.72, -.86), (.62, -.8), (0, -.8)], sm=2); ring(br, 0, -.78, 0, .62, .05); lathe(ir, [(.66, .56), (.78, .62), (.62, .8), (.3, .92), (.26, 1.02), (0, 1.04)], sm=2); ring(br, 0, .56, 0, .64, .05)
    lathe(glass('#ffe6b0', .02, .35), [(.56, -.78), (.8, -.4), (.8, .16), (.56, .56)], sm=3, close=True)
    blend(light('#ffb52e', .95, bands=[(0, '#ff5a12'), (.45, '#ff9a1a'), (1, '#ffe27a')], span=(-.7, .45)), [ball(None, 0, -.36, 0, .4, .34, .36), tube(None, [(.02, -.1, 0, .27), (.12, .16, 0, .14), (-.02, .42, 0, .02)]), tube(None, [(-.28, -.2, 0, .13), (-.38, .06, 0, .02)]), tube(None, [(.3, -.24, 0, .12), (.4, -.04, 0, .02)])], .022, 6)
    for a in (45, 135, 225, 315): c, d = math.cos(math.radians(a)), math.sin(math.radians(a)); tube(ir, [(.62 * c, -.8, .62 * d, .035), (.88 * c, -.4, .88 * d, .035), (.88 * c, .16, .88 * d, .035), (.64 * c, .58, .64 * d, .035)])
    tube(br, [(-.7, .66, 0, .04), (-.62, 1.2, 0, .04), (0, 1.36, 0, .04), (.62, 1.2, 0, .04), (.7, .66, 0, .04)])
    return dict(face(.17, -.28, -.46, 'dot', 14, '#5e1c04', w=8, mouth='teeth'), z=[.4, .4, .4])
@char
def hatch():
    egg, core, st = glaze('#f7f1e6', rough=.24), glaze('#ff6b35', rough=.4), metal('#c9d2dd', .2); n = 144
    R = lambda y: .98 * max(0, 1 - ((y + .15) / (1.1 if y > -.15 else .95)) ** 2) ** (.5 if y < -.15 else .56)
    zig = lambda i, k: .1 * (abs((i * 10 / n) % 1 - .5) * 4 - 1)
    def shell(y0, up, dy, rot):
        v, f = [], []; m = 26
        for w in (1, .93):
            for j in range(m + 1):
                for i in range(n):
                    e = y0 + zig(i, 0); y = e + (( .949 if up else -1.099) - e) * math.sin(j / m * math.pi / 2); r = R(y) * w; a = 2 * math.pi * i / n; v.append((r * math.cos(a), y * (1 if w == 1 else .97), r * math.sin(a)))
        q = (m + 1) * n
        for w in (0, 1):
            for j in range(m):
                for i in range(n): k = w * q + j * n + i; l = w * q + j * n + (i + 1) % n; f.append((k, l, l + n, k + n))
        for i in range(n): f.append((i, (i + 1) % n, q + (i + 1) % n, q + i))
        return put(kit_me(v, f), egg, (0, dy, 0), rot)
    shell(-.52, False, 0, (0, 0, 0)); shell(.32, True, .2, (4, 0, -9)); ball(core, 0, -.12, 0, .84, .82, .8); ring(st, 0, -.5, 0, .84, .045)
    box(st, 0, -.04, .6, .62, .38, .26, .25); box(BLACK(), 0, -.04, .65, .55, .31, .26, .24)
    tube(st, [(-.12, .7, 0, .05), (-.16, 1.0, 0, .05)]); 
    for s in (1, -1): tube(st, [(s * .8, -.2, .1, .07), (s * 1.04, -.3, .2, .07), (s * 1.1, -.06, .36, .06)]); ball(core, s * 1.1, .02, .38, .13, .12, .12); ball(core, s * .36, -1.12, .26, .26, .11, .32)
    return face(.26, .01, -.17, 'led', 18, '#7ff0ff', flat=1, w=9, mouth='smile', lean=-6)
@char
def relay():
    b, d, w = satin('#3d7bff', '#7fb4ff', span=(-.7, .7), coat=.8, coatr=.12), satin('#2f66ee', '#6aa3ff', span=(-.2, .6), coat=.8, coatr=.12), glaze('#fff6ea'); g = lambda a: math.copysign(abs(a) ** .55, a)
    ball(b, 0, -.12, 0, 1.06, .78, .42, sq=.55, n=128); Z = lambda x, y: .42 * max(0, (1 - (max(0, 1 - (1 - abs(x / 1.07) ** 3.64)) + abs((y + .12) / .79) ** 3.64))) ** .275
    v, f = [], []; n = 30
    for j in range(n + 1):
        for i in range(n + 1): t = j / n; y = .6 - .74 * t; h = .9 * (1 - t) ** .8 + .1 * (1 - t) + .03; x = (i / n * 2 - 1) * h; v.append((x, y, Z(x, y) + .012))
    f = [(j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1) for j in range(n) for i in range(n)]
    put(kit_me(v, f), d, mods=[('SOLIDIFY', dict(thickness=.06, offset=1)), ('BEVEL', dict(width=.025, segments=3))])
    plate(w, [(-.7, -.4), (.7, -.4), (.7, .5), (-.7, .5)], 0, .03, .02, (0, .62, -.02), (-4, 0, 3)); [tube(mat('#ff8a7a', .5), [(-.5 + .04 * k, .98 - k * .15, .05, .02), (.42 - k * .3, 1.02 - k * .15, .05, .02)]) for k in (0, 1)]
    lathe(glaze('#ff4f55', rough=.2, sss=.3), [(0, .09), (.12, .1), (.15, .05), (.18, .1), (.22, .06), (.22, -.05), (0, -.05)], (0, -.08, .5), (84, 0, 0), sm=2)
    for s in (1, -1): blend(w, [tube(None, [(s * .96, -.06 + k * .1, -.04, .07), (s * (1.16 + k * .06), .06 + k * .16, -.06, .075), (s * (1.3 + k * .02), .16 + k * .2, -.08, .03)], flat=.55, up=(0, 0, 1)) for k in range(3)], .018, 4)
    return face(.44, -.24, -.5, size=16, w=9, air=1, tall=1.15, mouth='teeth')
@char
def nimbus():
    pearl = mat('#eaf2ff', .16, coat=1, sss=.8, film=300, bands=[(0, '#ff9ec4'), (.35, '#ffd7c0'), (.65, '#f4f6ff'), (1, '#b9d6ff')], span=(-.75, .9))
    blend(pearl, [ball(None, *p) for p in [(0, -.05, .08, .66), (-.66, -.2, 0, .44), (.68, -.16, 0, .47), (-.34, .38, -.06, .46), (.3, .46, -.08, .5), (.02, -.3, .1, .52), (-1.0, -.32, -.02, .24), (1.04, -.3, 0, .26)]], .026, 5)
    lathe(metal('#ffcf7a', .2), [(.2, -.72), (.34, -.76), (.3, -.92), (.24, -.92)], sm=2, close=True)
    blend(light('#ff8a2b', 1.1, bands=[(0, '#ff4a2a'), (.6, '#ffa12b'), (1, '#fff3b8')], span=(-1.35, -.86)), [ball(None, 0, -.94, 0, .19, .14, .19), tube(None, [(0, -.96, 0, .17), (0, -1.34, 0, .03)])], .02, 5)
    for x, y, r in [(-.52, -.88, .08), (.56, -.94, .1), (-.72, -1.14, .06)]: lathe(glaze('#58b4ff', rough=.1, sss=.4), [(0, r * 1.5), (r, r * .2), (r * .7, -r * .8), (0, -r)], (x, y, .1), sm=3)
    return face(.36, -.02, -.12, size=13, w=8, air=1, mouth='o')
@char
def prism():
    cr = glass('#c9b8ff', .0, .5, film=450, ior=1.36); h = 1.1; v = [(-1.0, -.86, .58), (1.0, -.86, .58), (0, -.86, -1.0), (0, .98, .0)]; o = put(kit_me(v, [(0, 1, 3), (1, 2, 3), (2, 0, 3), (0, 2, 1)]), cr, smooth=False, mods=[('BEVEL', dict(width=.07, segments=5, limit_method='NONE'))])
    for k, c in enumerate(['#ff4f7b', '#ff9a3d', '#ffe04d', '#4fe08a', '#4ab8ff', '#8a6bff']): y = -.68 + k * .17; q = 1 - (y + .86) / 1.84; ball(mat(c, .3, coat=1, glow=.35, sss=.3), 0, y, .0, .72 * q, .075, .62 * q, n=64)
    ball(light('#ffffff', 4), 0, .5, 0, .09)
    ring(metal('#ffe2a8', .15), 0, -.2, 0, 1.18, .025, (12, 0, 10)); 
    for a, c in [(20, '#ff5c8a'), (150, '#4ab8ff'), (265, '#ffd24d')]: a = math.radians(a); ball(glaze(c), 1.18 * math.cos(a), -.2 + .2 * math.cos(a) * .9 - .2 * math.sin(a), 1.18 * math.sin(a), .085)
    return dict(face(.17, -.4, -.6, 'dot', 15, '#1c1440', w=6, air=1, mouth='flat'), z=[.42, .42, .46])
@char
def nastro():
    N = 150; m = satin('#ff4f8b', rough=.3, coat=1, coatr=.08, bands=[(0, '#7a3bff'), (.35, '#ff3f86'), (.7, '#ff7a4f'), (1, '#ffc24d')], span=(-1.05, 1.05)); P = [(1.0 * math.sin(t), .98 * math.cos(t), .3 * math.sin(2 * t), .33) for t in [2 * math.pi * i / N for i in range(N)]]
    tube(m, P, loop=True, raw=True, flat=.16, twist=(0, 180 * 2), b=40); pearl = mat('#fff4ee', .18, coat=1, film=330, sss=.3); ball(pearl, 0, -.02, .02, .54)
    return face(.2, .04, -.17, size=18, w=8, air=1, skin='#e9b8c6', mouth='smile')
@char
def fibon():
    ball(satin('#2a1452', rough=.3, coat=1), 0, 0, 0, .8); N = 240; g = math.pi * (3 - 5 ** .5); cols = ['#ffb84d', '#ff7a4f', '#ff4f8b', '#c93bd6', '#7a3bf0', '#4a2bd0']; M = [glaze(c, rough=.18, sss=.25) for c in cols]
    for i in range(N):
        z = 1 - 2 * (i + .5) / N; r = (1 - z * z) ** .5; a = i * g; x, y = r * math.cos(a), r * math.sin(a)
        if z > .8: continue
        s = .125 - .03 * abs(z - .1); d = .98 + .05 * math.sin(i); ball(M[min(5, int((1 - (z + 1) / 1.8) * 6))], x * d, y * d, z * d, s, n=24)
    ball(glaze('#fff1de', sss=.3), 0, 0, .5, .6, .6, .42)
    return face(.27, .02, -.08, size=12, w=11, mouth='teeth')
@char
def trefol():
    N = 220; P = []
    for i in range(N): t = 2 * math.pi * i / N; P.append((.36 * (math.sin(t) + 2 * math.sin(2 * t)), .36 * (math.cos(t) - 2 * math.cos(2 * t)) + .06, -.42 * math.sin(3 * t), .215))
    tube(mat('#d9ecff', .06, metal=1, film=520, bands=[(0, '#7ad9ff'), (.5, '#c9b8ff'), (1, '#ffc2dd')], span=(-1.1, 1.1)), P, loop=True, raw=True, b=40); ball(BLACK(), 0, .03, .1, .36)
    return face(.13, .05, None, 'ring', 17, '#a8f4ff', w=6, air=1)
@char
def agata():
    stone = mat('#4a4152', .75, bump=1, scale=4, coat=.1); ball(stone, 0, 0, -.12, 1.08, 1.0, .5, sq=.9); cols = ['#3b2350', '#6d3f8f', '#a55ab0', '#e58bb0', '#ffc2b0', '#fff0e2', '#ff9a86', '#e5607f', '#8f3f86', '#fff4ea']
    for k, c in enumerate(cols):
        q = 1 - k * .062; P = [((1.0 * q + .07 * math.sin(3 * a + k * .16) * q + .035 * math.sin(5 * a + 1)) * math.cos(a), (.92 * q + .07 * math.sin(2 * a + 1 + k * .12) * q) * math.sin(a)) for a in [2 * math.pi * i / 90 for i in range(90)]]; plate(glaze(c, rough=.12, sss=.35), P, .26 + k * .016, .05, .012)
    random.seed(4); cr = metal('#ffd98a', .12)
    for i in range(16): a = random.uniform(.2, 1.2) if i % 2 else random.uniform(3.5, 4.5); r = 1.04; h = random.uniform(.12, .26); lathe(glass('#d9a0ff', .02, 1.0), [(.075, 0), (.08, h), (0, h + .1)], (r * math.cos(a), .95 * r * math.sin(a), .12 + random.uniform(-.1, .1)), (random.uniform(-10, 30), 0, math.degrees(a) - 90 + random.uniform(-18, 18)), n=6, sm=0, smooth=False)
    return face(.17, .05, -.12, size=13, w=6, mouth='cat', tall=1.2)
@char
def strix():
    wal, mp, pu, or_, cr = oak('#8a5530'), oak('#efc48c'), lacquer('#4a35b0'), lacquer('#ff9d2e'), lacquer('#fff1dc')
    lathe(pu, [(0, -1.02), (.76, -1.02), (.86, -.9), (.86, .4), (.8, .56), (0, .56)], sm=2); lathe(wal, [(.8, .5), (.78, .62), (0, .62)], sm=1)
    for s in (1, -1):
        lathe(wal, [(.27, 0), (.24, .06), (0, .62)], (s * .52, .54, 0), (0, 0, -s * 10), sm=1); disc(cr, s * .39, .16, .74, .42, .12, .06); disc(or_, s * .39, .16, .82, .31, .1, .04); disc(cr, s * .39, .16, .88, .24, .09, .03)
        plate(mp, [(0, .56), (.0, -.62), (.2, -.5), (.36, -.2), (.4, .2), (.36, .5)], 0, .09, .05, (s * .84, -.26, .1), (0, 90 - s * 90 + s * 62, 0), sm=0); box(or_, s * .3, -1.08, .5, .2, .07, .34, .06)
    lathe(or_, [(.16, 0), (.15, .05), (0, .42)], (0, .02, .82), (112, 0, 0), n=4, sm=0, smooth=False)
    for k in range(3): [plate(mp, [(-.15, .08), (.15, .08), (.12, -.05), (0, -.12), (-.12, -.05)], 0, .05, .025, (x, -.42 - k * .2, .86 - abs(x) * .2), (0, x * 60, 0)) for x in ([-.32, 0, .32] if k % 2 == 0 else [-.16, .16])]
    return face(.39, .16, None, 'ball', 25, '#1b1433')
@char
def tuco():
    bl, wh, wd = lacquer('#141a33'), lacquer('#fff4e2'), oak('#e2ad6c')
    lathe(bl, [(0, -.98), (.56, -.98), (.72, -.7), (.7, -.1), (.66, .5), (.44, .92), (0, 1.02)], sm=3, sx=.92); ball(wh, -.02, .1, .3, .5, .56, .42)
    seg = [('#ffb52e', 0, .32), ('#ff7a3c', .32, .62), ('#e5383b', .62, .84), ('#141a33', .84, 1)]
    A = lambda t: (.18 + 1.08 * t, .56 + .26 * math.sin(t * 2.3) - .72 * t * t, .42 + .28 * t, .36 * (1 - t ** 2.6) ** .5 * (1 - .12 * t) + .012)
    for c, a, b in seg: tube(lacquer(c), [A(a + (b - a - .012) * i / 14) for i in range(15)], raw=True, flat=.62, up=(0, 0, 1), b=64)
    for s in (1, -1): plate(wd, [(0, .5), (-.02, -.6), (.2, -.46), (.32, -.05), (.26, .4)], 0, .08, .05, (s * .62, -.36, .02), (0, 90 - s * 90 + s * 70, 0)); box(lacquer('#4a8cff'), s * .24, -1.08, .3, .14, .07, .3, .06)
    for k in range(3): lathe(bl, [(.07, 0), (.05, .16), (0, .3 - k * .04)], (-.06 + k * .02, 1.0, -.1 - k * .1), (-20 - k * 16, 0, 12), sm=2)
    disc(lacquer('#4a8cff'), -.3, .56, .56, .2, .06, .04, (80, 0, -22)); 
    return face(0, .56, None, 'ball', 21, '#0d1022', x=-.31)
@char
def baleen():
    bl, wd, sk = lacquer('#1f5fe0'), oak('#f0c48a', grain=(.55, 5, 5)), lacquer('#9fd0ff')
    v = lambda r: r
    blend(bl, [ball(None, 0, -.16, 0, 1.08, .82, .8), ball(None, 0, .1, -.1, .9, .7, .7), tube(None, [(.7, .0, -.3, .4), (1.02, .46, -.4, .2), (1.08, .8, -.42, .12)])], .028, 16)
    for s in (1, -1): plate(bl, [(0, 0), (.16, .24), (.46, .3), (.34, .02), (.1, -.1)], 0, .07, .06, (1.08, .82, -.42), (0, 90 - s * 90, 0), sm=6); plate(sk, [(0, 0), (.4, -.16), (.52, -.42), (.24, -.36), (-.04, -.18)], 0, .06, .05, (s * .86, -.4, .34), (0, 90 - s * 90 + s * 30, -8), sm=6)
    ball(lacquer('#fff1dc'), 0, -.34, .1, .98, .66, .76, sq=.94)
    for k in range(9): x = (k - 4) * .19; q = lambda y: .77 * max(0, 1 - (x / .99) ** 2 - ((y + .34) / .67) ** 2) ** .5 + .1; tube(wd, [(x, y, q(y) + .004, .022) for y in [-.4 - t * (.66 * (1 - (x / .99) ** 2) ** .5 - .16) for t in (0, .3, .6, .85, 1)]])
    for a, h in ((-26, .3), (0, .42), (26, .3)): r = math.radians(a); tube(sk, [(0, .74, -.06, .05), (math.sin(r) * h * .6, .78 + h * .7, -.06, .05), (math.sin(r) * h * 1.7, .8 + h * .9, -.06, .075)])
    return face(.6, -.02, -.2, size=14, w=16)
# ---- Pixels as cubes. The boards come from lib/avatars/packs/pixel.ts ------------------------------
import json, os
BOARD = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'boards.json')))
def cubes(i, raised={}, deep=5, eye='#1c1530', tall=None, mouth='pixel', glow=(), clear=(), fill=(), **k):
    b = BOARD[i]; [b['cells'][y].__setitem__(x, h) for x0, y0, x1, y1, h in fill for y in range(y0, y1) for x in range(x0, x1) if not b['cells'][y][x]]; u = 2.36 / 32; swap = k.pop('swap', {}); get = lambda c: light(c, .9) if c in glow else glass(c, .04, .6) if c in clear else mat(swap.get(c, c), .3, coat=1, coatr=.05, sss=.15); z = voxels(b['cells'], u, get, raised, deep, **k); f = b['face']; px = lambda x: (x - 16) * u; py = lambda y: (16 - y) * u
    x, y = f['cx'], f['cy']; d = z(int(x - f['g']), int(y)) ; my = f.get('m'); return dict(face(f['g'] * u, py(y), None if my is None else py(my), 'pixel', 5.02, f.get('color', eye), mouth, tall=tall, x=px(x), flat=1, w=5.02, mc=f.get('mc')), z=[d, d, z(int(x), int(my or y))])
@char
def merlo(): return cubes('merlo', {'#f4f1ff': 1, '#4630a8': 3, '#8a5a34': 2, '#59e0ff': 3, '#ffd45c': 1}, glow=('#59e0ff',), fill=[(9, 19, 23, 31, '#4630a8')])
@char
def slimo(): return cubes('slimo', deep=8, dome=11, swap={'#3fc98a': '#35e08c', '#7fe8b9': '#c9ffe4'}, fill=[(15, 3, 17, 6, '#3fc98a')])
@char
def ronin(): return cubes('ronin', tall=2, mouth='pixel-flat', raised={'#a87f2e': 5, '#d9b25c': 2, '#e5485a': 1, '#fff3e0': 1}, fill=[(12, 20, 20, 23, '#b9875c')])
@char
def tube_(): return cubes('tube', tall=4, raised={'#c98f56': 1, '#ffd45c': 2, '#e5485a': 2, '#2a2036': 0}, deep=6)
CAST['tube'] = CAST.pop('tube_')
# ---- One color, one man ---------------------------------------------------------------------------
def tones(h, *k):
    import colorsys
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; H, L, S = colorsys.rgb_to_hls(r, g, b); return ['#%02x%02x%02x' % tuple(round(255 * v) for v in colorsys.hls_to_rgb((H + d) % 1, max(0, min(1, L * a if a <= 1 else 1 - (1 - L) * (2 - a))), S)) for a, d in k]
def bust(c, w=.56, h=.66, chin=.8, coat=None, shift=0):
    """Head, nose, ears, neck and shoulders. Returns the materials: skin, gloss, deep."""
    sk, co, dp = tones(c, (1.22, 0), (.92, -.01 + shift), (.52, -.03 + shift)); skin = satin(sk, sss=.25, rough=.55); gloss = glaze(dp, rough=.22); cloth = matte(co, bump=.12, scale=70)
    lathe(cloth if coat is None else coat, [(0, -.62), (.3, -.62), (.46, -.7), (.86, -.84), (1.02, -1.04), (1.0, -1.2), (0, -1.2)], sm=3, sz=.62); lathe(skin, [(.26, -.8), (.24, -.3), (0, -.3)], sm=1)
    blend(skin, [ball(None, 0, .3, 0, w, h * .86, .52, sq=.94), ball(None, 0, .02, .05, w * chin, h * .7, .46, sq=.94), ball(None, w, .16, -.02, .09, .15, .1), ball(None, -w, .16, -.02, .09, .15, .1)], .024, 9)
    return skin, gloss, cloth, dp, co, sk
def nose(skin, y=.12, l=.2, w=.1, z=.5): blend(skin, [tube(None, [(0, y + l, z - .03, w * .55), (0, y, z + .12, w), (0, y - .03, z + .06, w * .9)]), ball(None, .07, y - .02, z + .03, w * .6), ball(None, -.07, y - .02, z + .03, w * .6)], .016, 5)
def brow(m, y, gap, w=.13, r=.035, tilt=.03, z=.5): [tube(m, [(s * (gap - w), y, z + .04, r * .8), (s * gap, y + tilt, z + .03, r), (s * (gap + w), y - .01, z - .05, r * .6)]) for s in (1, -1)]
@char
def tunde():
    sk, gl, cl, dp, co, s = bust('#ef5a44'); nose(sk, .1, .2, .115); brow(gl, .43, .22, .14, .042); ball(gl, 0, .56, -.12, .565, .42, .47)
    for i in range(15): a = math.pi * i / 14; x, z = math.cos(a), -math.sin(a); tube(gl, [(x * .56, .5, z * .4 + .06, .085), (x * .58, .8, z * .42 - .02, .095), (x * .3, 1.02, z * .2 - .1, .085), (x * .12, 1.1, -.14, .06)])
    for i in range(7): x = (i - 3) * .15; tube(gl, [(x, .6 - abs(x) * .12, .42 - x * x * .5, .07), (x * .92, .86, .26, .09), (x * .45, 1.05, .0, .08)])
    random.seed(3); ring(metal('#ffb48f', .15), 0, 1.1, -.12, .15, .045)
    for i in range(9): a = i * 2.4; r = .1 + .1 * (i % 3); tube(gl, [(.08 * math.cos(a), 1.1, -.12 + .08 * math.sin(a), .075), (r * 1.1 * math.cos(a), 1.26, -.12 + r * math.sin(a), .08), (r * 2.2 * math.cos(a), 1.2 + .06 * (i % 2), -.12 + r * 1.7 * math.sin(a), .06)])
    blend(gl, [tube(None, [(q * .55, .2, .0, .05), (q * .52, -.08, .2, .1), (q * .3, -.32, .38, .13), (0, -.4, .44, .16)]) for q in (1, -1)] + [tube(None, [(q * .02, -.03, .56, .045), (q * .17, -.07, .52, .05), (q * .27, -.2, .44, .06)]) for q in (1, -1)], .02, 8)
    hp = lacquer('#ffe0d2'); tube(hp, [(-.7, .2, -.02, .05), (-.76, .7, -.04, .055), (-.46, 1.06, -.06, .06), (0, 1.17, .12, .06), (.46, 1.06, -.06, .06), (.76, .7, -.04, .055), (.7, .2, -.02, .05)])
    for q in (1, -1): disc(hp, q * .72, .14, .0, .25, .12, .08, (0, 0, 90)); disc(metal('#ffb48f'), q * .84, .14, 0, .14, .03, .02, (0, 0, 90))
    return face(.21, .2, -.2, size=15, color=dp, w=7)
@char
def tariq():
    sk, gl, cl, dp, co, s = bust('#f2a51f'); nose(sk, .1); random.seed(5); hair = glaze(dp, rough=.35); g = math.pi * (3 - 5 ** .5)
    for i in range(170):
        z = 1 - 2 * (i + .5) / 170; r = (1 - z * z) ** .5; x, y = r * math.cos(i * g), r * math.sin(i * g)
        if (z > .3 and y < .42) or y < -.35: continue
        ball(hair, x * .74, .58 + y * .62, z * .62 - .1, .135 + .03 * random.random(), n=20)
    blend(gl, [tube(None, [(s_ * .54, .16, .04, .06), (s_ * .5, -.12, .22, .12), (s_ * .26, -.36, .4, .15), (0, -.42, .46, .17)]) for s_ in (1, -1)] + [tube(None, [(s_ * .02, -.02, .56, .05), (s_ * .16, -.06, .52, .05), (s_ * .26, -.18, .44, .06)]) for s_ in (1, -1)], .02, 8)
    m = metal('#ffe2a0', .12); [(ring(m, q * .24, .2, .57, .19, .026, (90, 0, q * -8)), disc(glass('#ffffff', 0, 0), q * .24, .2, .57, .18, .01, .008)) for q in (1, -1)]; tube(m, [(-.06, .22, .6, .022), (0, .25, .62, .022), (.06, .22, .6, .022)]); [tube(m, [(q * .42, .22, .54, .02), (q * .56, .22, .1, .02)]) for q in (1, -1)]
    return dict(face(.235, .2, -.17, size=13, color='#3f2303', w=7), z=[.5, .5, .56])
@char
def olaf():
    sk, gl, cl, dp, co, s = bust('#3f7fe0', w=.6); nose(sk, .1, w=.12); wool = matte(tones('#3f7fe0', (.8, -.02))[0], bump=.2, scale=60); 
    for i in range(34): a = 2 * math.pi * i / 34; x, z = math.cos(a), math.sin(a); tube(wool, [(x * .67, .44, z * .62, .068), (x * .66, .72, z * .61, .066), (x * .5, 1.0, z * .46, .05), (x * .12, 1.16, z * .12, .03)])
    ring(wool, 0, .5, 0, .65, .14, sz=1) if 0 else ring(wool, 0, .48, -.0, .64, .125, (-4, 0, 0)); ball(matte('#d8e8ff', bump=.4, scale=40), 0, 1.22, 0, .17)
    beard = [ball(None, 0, -.26, .3, .5, .34, .3)] + [tube(None, [(q * .56, .2, .02, .08), (q * .52, -.1, .2, .16)]) for q in (1, -1)]; blend(gl, beard, .022, 9); blend(gl, [tube(None, [(q * .03, .0, .6, .075), (q * .2, -.04, .55, .08), (q * .4, -.18, .42, .04)]) for q in (1, -1)], .016, 4)
    for q in (1, -1):
        for k in range(5): ball(gl, q * (.2 + (k % 2) * .035), -.5 - k * .125, .5 + .02 * k, .115 - k * .008, .09, .1)
        ring(metal('#cfe2ff', .15), q * .21, -1.06, .58, .07, .03); ball(gl, q * .21, -1.15, .58, .07, .09, .07)
    return face(.23, .22, None, size=13, color=dp, w=8, brow=dp)
@char
def hugo():
    sk, gl, cl, dp, co, s = bust('#1fa37e', chin=.76); nose(sk, .1, .22); brow(gl, .46, .23, .13, .04)
    blend(gl, [ball(None, 0, .52, -.16, .59, .42, .46), tube(None, [(-.4, .72, .3, .16), (-.1, .92, .4, .24), (.3, .98, .3, .22), (.56, .8, .1, .12)]), tube(None, [(-.34, .82, .1, .2), (.1, 1.04, .1, .22), (.44, .94, .0, .16)]), tube(None, [(-.56, .3, .06, .05), (-.55, .62, .1, .12)]), tube(None, [(.56, .3, .06, .05), (.55, .62, .1, .12)])], .024, 7)
    fr = lacquer('#0c3b2d'); [ring(fr, q * .24, .2, .56, .2, .04, (90, 0, q * -8), sq=.8) for q in (1, -1)]; tube(fr, [(-.06, .24, .6, .035), (.06, .24, .6, .035)]); [tube(fr, [(q * .43, .24, .52, .03), (q * .57, .24, .1, .03)]) for q in (1, -1)]
    wh = lacquer('#e6fff5'); [plate(wh, [(0, 0), (.32, .12), (.3, -.1), (.1, -.24)], 0, .03, .025, (q * .02, -.62, .4), (-20, 90 - q * 90, 0)) for q in (1, -1)]; tube(glaze('#ffcf5a'), [(0, -.7, .46, .075), (0, -.8, .52, .05), (0, -1.0, .6, .09), (0, -1.14, .62, .07)], flat=.5, up=(0, 0, 1))
    return face(.235, .2, -.15, size=12, color=dp, w=9, mouth='smirk')
# ---- Small worlds under one fixed camera ----------------------------------------------------------
def tile(top, side='#e9e2d6', r=1.0, y=-1.02): box(glaze(side, rough=.4), 0, y - .1, 0, r, .1, r, .07); box(satin(top), 0, y + .02, 0, r - .05, .06, r - .05, .05)
def iso(at, gap, size, m=None, **k): return dict(face(gap, 0, m, size=size, **k), iso=1, plane=plane(at))
@char
def carton():
    tile('#ffd5c2'); kb, kd, tp = matte('#dba468', bump=.06, scale=90), matte('#b57c44'), mat('#f3dcae', .25, coat=.8); y0 = -.94; box(kb, 0, y0 + .52, 0, .66, .52, .62, .025)
    for s in (1, -1): plate(kb, [(0, 0), (.4, 0), (.22, .4)], 0, .025, .012, (s * .2 - (.2 if s > 0 else .2), y0 + 1.03, .6), (-8, 0, 0)) if 0 else None
    for x in (-.62, .24): plate(kb, [(0, 0), (.38, 0), (.19, .42)], 0, .03, .015, (x, y0 + 1.0, .56), (-6, 0, 0)); plate(satin('#ff9a9a'), [(.08, .03), (.3, .03), (.19, .29)], 0, .02, .01, (x, y0 + 1.0, .6), (-6, 0, 0))
    plate(kb, [(-.64, 0), (.64, 0), (.6, .34), (-.6, .34)], 0, .02, .01, (0, y0 + 1.03, -.6), (28, 0, 0)); plate(kd, [(-.58, 0), (.58, 0), (.52, .3), (-.52, .3)], 0, .02, .01, (.64, y0 + 1.03, 0), (0, 90, 0)) if 0 else None
    box(tp, 0, y0 + 1.045, 0, .1, .006, .625, .004); box(tp, 0, y0 + .94, .622, .1, .1, .006, .004)
    tube(satin('#c98a50'), [(.3, y0 + .3, -.6, .1), (.5, y0 + .3, -.95, .1), (.9, y0 + .5, -.86, .1), (.96, y0 + .86, -.74, .09), (.8, y0 + 1.02, -.7, .06)])
    for a, b in ((-.24, 0), (0, .06), (.24, 0)): box(kd, .664, y0 + .62, a, .006, .1 + b, .03, .004)
    for s in (1, -1): ball(satin('#fff2df'), s * .36, y0 + .06, .68, .17, .1, .17); [tube(mat('#7a4a26', .6), [(s * .3, y0 + .36 + k * .07, .635, .012), (s * .54, y0 + .38 + k * .12, .635, .008)]) for k in (0, 1)]
    ball(glaze('#ff7f7f'), 0, y0 + .44, .64, .06, .045, .04); ball(glaze('#ff6b4a'), -.78, y0 + .14, .5, .15); 
    return iso((0, y0 + .62, .64), 19, 15, 16, w=7, mouth='cat')
@char
def gable():
    tile('#8fce5f', '#c98a54'); wl, rf, rd, wd, y0 = matte('#fff0da', bump=.08, scale=60), glaze('#f0523d', rough=.35), glaze('#c93a34', rough=.35), oak('#a0653a'), -.94; box(wl, 0, y0 + .44, 0, .62, .44, .56, .02)
    plate(wl, [(-.62, 0), (.62, 0), (0, .52)], 0, .55, .01, (0, y0 + .87, 0))
    for s in (1, -1):
        for k in range(6):
            for j in range(7): t = k / 6; box(rf if (k + j) % 3 else rd, s * (.76 - t * .72), y0 + .82 + t * .62, -.6 + j * .2, .085, .024, .098, .022, (0, 0, -s * 40), seg=3)
    tube(rd, [(0, y0 + 1.47, -.7, .06), (0, y0 + 1.47, .7, .06)]); box(mat('#d98a5a', .7, bump=.4, scale=14), .34, y0 + 1.36, -.26, .11, .24, .11, .02); box(wl, .34, y0 + 1.6, -.26, .14, .03, .14, .02); blend(satin('#ffffff', sss=.4), [ball(None, .36, y0 + 1.74, -.26, .1), ball(None, .46, y0 + 1.9, -.28, .13), ball(None, .38, y0 + 2.04, -.3, .09)], .02, 3)
    gl = light('#ffd26a', 1.6)
    for z in (-.25, .25): box(wd, .625, y0 + .48, z, .02, .19, .15, .01); box(gl, .635, y0 + .48, z, .02, .15, .11, .01); box(wd, .65, y0 + .48, z, .012, .15, .012, .004); box(wd, .65, y0 + .48, z, .012, .012, .11, .004); box(wd, .66, y0 + .27, z, .06, .02, .18, .012); [ball(glaze(['#ff6fa5', '#ffd24d', '#ff8a4c'][q % 3]), .7, y0 + .33, z - .12 + q * .06, .04, n=16) for q in range(5)]
    box(wd, .0, y0 + .2, .565, .13, .2, .02, .02); ball(metal('#ffd98a'), .07, y0 + .2, .6, .02); box(matte('#cfc6b8'), 0, y0 + .02, .72, .18, .03, .13, .02)
    disc(wd, 0, y0 + 1.1, .56, .12, .03, .02); disc(gl, 0, y0 + 1.1, .575, .09, .03, .01)
    for x, z, r in [(-.8, .72, .15), (-.62, .82, .11), (.82, .82, .13), (.84, -.8, .14)]: ball(mat('#3f9a4a', .7, bump=.8, scale=14), x, y0 + r * .7, z, r)
    return iso((0, y0 + .7, .57), 15, 13, 10, w=6, mouth='o')
@char
def arcade():
    tile('#c9bcff', '#8f7be8'); bl, dk, pk, y0 = lacquer('#3f5cf0'), lacquer('#171334'), lacquer('#ff4f8b'), -.94; side = [(-.5, 0), (.5, 0), (.5, .62), (.62, .78), (.34, .92), (.2, 1.42), (.44, 1.6), (.44, 1.92), (-.5, 1.92)]
    for s in (1, -1): plate(bl, side, 0, .05, .025, (s * .5, y0, 0), (0, -90, 0)); plate(light('#ff9ac2', .7), [(.5 + (a - .5) * 1.02, b) for a, b in side], 0, .012, .008, (s * .5, y0, 0), (0, -90, 0)) if 0 else None
    P = [(a - .03 if a > 0 else a + .03, b * .985 + .01) for a, b in side]; plate(dk, P, 0, .45, .01, (0, y0, 0), (0, -90, 0))
    box(light('#ff6fa8', 1.7, bands=[(0, '#ff3f8b'), (1, '#ffc24d')], axis='X', span=(-.44, .44)), 0, y0 + 1.76, .44, .44, .12, .03, .025); [box(lacquer('#ffffff'), x, y0 + 1.76, .475, .05, .05, .01, .008) for x in (-.24, -.08, .08, .24)]
    box(BLACK(), 0, y0 + 1.17, .27, .42, .27, .03, .04, (-15, 0, 0)); box(light('#1b2f6a', .8), 0, y0 + 1.17, .29, .36, .22, .02, .03, (-15, 0, 0))
    box(pk, 0, y0 + .84, .5, .45, .03, .17, .02, (26, 0, 0)); tube(metal('#e6ecf5'), [(-.2, y0 + .88, .5, .03), (-.2, y0 + 1.02, .53, .03)]); ball(glaze('#ff3b4e'), -.2, y0 + 1.07, .54, .075)
    for k, c in enumerate(['#ffd24d', '#4fe0a0', '#4ab8ff']): disc(glaze(c), .08 + k * .13, y0 + .87 + (k % 2) * .03, .5 - (k % 2) * .06, .048, .03, .015, (26, 0, 0))
    box(mat('#2a2450', .4, metal=.6), 0, y0 + .32, .51, .3, .2, .02, .02); [box(light('#ffb84d', 2), x, y0 + .36, .535, .04, .07, .01, .008) for x in (-.12, .12)]
    pts = [(-.3, .3), (-.1, .3), (-.1, .5), (.1, .5), (.1, .7), (.3, .7)]; [box(light(c, 1), .556, y0 + b, -a, .008, .09, .09, .006) for (a, b), c in zip(pts, ['#ff5d8f', '#ffd24d', '#4fe0a0', '#4ab8ff', '#ffd24d', '#ff5d8f'])]
    tube(mat('#171334', .5), [(.3, y0 + .1, -.5, .025), (.6, y0 + .03, -.7, .025), (.9, y0 + .03, -.5, .025)]); [disc(metal('#ffd15a'), .72 + .03 * k, y0 + .04 + k * .035, .72, .1, .016, .008, (0, 0, 0)) for k in range(3)]
    f = iso((0, y0 + 1.17, .325), 11, 15, 8, eye='led', color='#8df6ff', w=8, mouth='teeth'); return f
@char
def lander():
    tile('#cfd3e6', '#8f94b5'); wh, or_, gr, y0 = glaze('#fbfaf6', rough=.3), glaze('#ff7a3d'), mat('#9aa0b8', .5, coat=.3), -.94; gn = matte('#b9bdd6', bump=.4, scale=9)
    for x, z, r in [(-.62, .6, .16), (.62, .72, .12), (.6, -.68, .16), (-.7, -.4, .1)]: ring(gn, x, y0 + .02, z, r, .05)
    for s in (1, -1): box(wh, s * .2, y0 + .24, 0, .16, .2, .18, .08); box(or_, s * .2, y0 + .09, .06, .18, .09, .26, .07); box(gr, s * .2, y0 + .28, .0, .17, .03, .19, .02)
    box(wh, 0, y0 + .66, 0, .42, .3, .28, .13); box(gr, 0, y0 + .7, -.36, .34, .34, .14, .08); [box(or_, s * .2, y0 + 1.02, -.36, .06, .06, .06, .03) for s in (1, -1)]
    box(mat('#d8dcea', .4), 0, y0 + .66, .29, .2, .13, .03, .03); [disc(light(c, 1.6), -.1 + k * .1, y0 + .7, .325, .03, .012, .006) for k, c in enumerate(['#ff5d5d', '#ffd24d', '#4fe0a0'])]
    box(wh, 0, y0 + 1.3, 0, .52, .42, .46, .24, seg=9); box(or_, 0, y0 + 1.3, .3, .43, .33, .2, .19, seg=8); box(BLACK(), 0, y0 + 1.3, .34, .38, .28, .19, .17, seg=8)
    for s in (1, -1): disc(or_, s * .53, y0 + 1.3, 0, .16, .05, .04, (0, 0, 90))
    tube(wh, [(-.4, y0 + .82, 0, .12), (-.62, y0 + .6, .1, .12), (-.6, y0 + .44, .24, .11)]); ball(or_, -.6, y0 + .38, .28, .13); tube(wh, [(.4, y0 + .82, 0, .12), (.68, y0 + .82, .0, .12), (.84, y0 + .98, -.02, .11)]); ball(or_, .88, y0 + 1.04, -.02, .13)
    tube(metal('#e6ecf5'), [(.9, y0, -.02, .022), (.9, y0 + 1.86, -.02, .022)]); plate(lacquer('#4a5cff'), [(0, 0), (.24, .05), (.5, -.03), (.5, .27), (.24, .34), (0, .28)], 0, .018, .012, (.92, y0 + 1.5, -.02), (0, 38, 0), sm=5); disc(lacquer('#ffd24d'), .88, y0 + 1.66, .24, .07, .03, .01, (90, 0, 38)) if 0 else None
    return iso((0, y0 + 1.32, .53), 11, 14, None, eye='ring', color='#8df6ff', w=6)
