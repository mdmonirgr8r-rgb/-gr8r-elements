"""The studio: materials, forms and light for the avatars, on Blender's Cycles (pip install bpy pillow).
Axes of a character: x to the right, y up, z to the viewer. It fits between -1.3 and 1.3."""
import bpy, math, random
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
D = bpy.data
def lin(h):
    h = h.lstrip('#'); f = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)
# ---- Materials ----------------------------------------------------------------------------------
def mat(c, rough=.4, metal=0, coat=0, sss=0, sheen=0, trans=0, ior=1.45, glow=0, film=0, coatr=.04, spec=.5, top=None, span=(-1, 1), wood=0, bump=0, scale=8, speck=None, absorb=None, axis='Y', bands=None, grain=(5, .55, 5)):
    """`top` fades the color upward over `span`. `bands` are stops of an own ramp. `wood` draws grain, `bump` roughens, `speck` strews dots."""
    m = D.materials.new('m'); m.use_nodes = True; t = m.node_tree; N, L = t.nodes, t.links; b = N['Principled BSDF']; I = b.inputs
    def s(k, v): I[k].default_value = v
    s('Base Color', lin(c)); s('Roughness', rough); s('Metallic', metal); s('Coat Weight', coat); s('Coat Roughness', coatr); s('IOR', ior); s('Specular IOR Level', spec); s('Transmission Weight', trans)
    if sss: s('Subsurface Weight', sss); s('Subsurface Radius', tuple(.35 + .65 * v for v in lin(c)[:3])); s('Subsurface Scale', .22)
    if sheen: s('Sheen Weight', sheen); s('Sheen Roughness', .4); s('Sheen Tint', lin(c))
    if film: s('Thin Film Thickness', film); s('Thin Film IOR', 1.45)
    if glow: s('Emission Color', lin(c)); s('Emission Strength', glow)
    co = N.new('ShaderNodeTexCoord'); out = None
    def ramp(stops, fac, smooth=True):
        r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; r.color_ramp.interpolation = 'EASE' if smooth else 'CONSTANT'
        while len(e) < len(stops): e.new(.5)
        for i, (p, h) in enumerate(stops): e[i].position = p; e[i].color = lin(h)
        L.new(fac, r.inputs[0]); return r.outputs[0]
    if top or bands:
        x = N.new('ShaderNodeSeparateXYZ'); L.new(co.outputs['Object'], x.inputs[0]); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value, r.inputs[2].default_value = span; L.new(x.outputs[axis], r.inputs[0])
        out = ramp(bands or [(0, c), (1, top)], r.outputs[0]); L.new(out, I['Base Color'])
        if glow: L.new(out, I['Emission Color'])
    if wood:
        g = N.new('ShaderNodeMapping'); g.inputs['Scale'].default_value = grain; L.new(co.outputs['Object'], g.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.5; n.inputs['Detail'].default_value = 5; n.inputs['Distortion'].default_value = .5; L.new(g.outputs[0], n.inputs[0])
        k = lin(c); dk = '#%02x%02x%02x' % tuple(int(int(c.lstrip('#')[i:i + 2], 16) * (1 - .24 * wood)) for i in (0, 2, 4)); L.new(ramp([(.34, dk), (.66, c)], n.outputs[0]), I['Base Color'])
    if speck:
        v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = scale; L.new(co.outputs['Object'], v.inputs[0]); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; r = N.new('ShaderNodeMath'); r.operation = 'LESS_THAN'; r.inputs[1].default_value = .2; L.new(v.outputs[0], r.inputs[0]); L.new(r.outputs[0], x.inputs[0]); x.inputs[6].default_value = lin(c); x.inputs[7].default_value = lin(speck)
        if out: L.new(out, x.inputs[6])
        L.new(x.outputs[2], I['Base Color'])
    if bump:
        n = N.new('ShaderNodeTexVoronoi' if bump < 0 else 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; L.new(co.outputs['Object'], n.inputs[0]); p = N.new('ShaderNodeBump'); p.inputs['Strength'].default_value = abs(bump); p.inputs['Distance'].default_value = .05; L.new(n.outputs[0], p.inputs['Height']); L.new(p.outputs[0], I['Normal'])
        if bump < 0: n.feature = 'SMOOTH_F1'
    if absorb:
        a = N.new('ShaderNodeVolumeAbsorption'); a.inputs[0].default_value = lin(c); a.inputs[1].default_value = absorb; L.new(a.outputs[0], N['Material Output'].inputs['Volume']); s('Base Color', (1, 1, 1, 1))
    return m
def glaze(c, top=None, **k): return mat(c, **{**dict(rough=.32, coat=1, coatr=.035, sss=.12, top=top), **k})     # fired and glazed
def satin(c, top=None, **k): return mat(c, **{**dict(rough=.46, coat=.25, coatr=.35, sss=.1, sheen=.25, top=top), **k})  # soft to the touch
def matte(c, **k): return mat(c, **{**dict(rough=.85, sheen=.3), **k})
def metal(c, rough=.16, **k): return mat(c, **{**dict(rough=rough, metal=1), **k})
def glass(c, rough=.03, a=1.2, **k): return mat(c, **{**dict(rough=rough, trans=1, ior=1.42, absorb=a), **k})
def jelly(c, top=None, **k): return mat(c, **{**dict(rough=.12, coat=1, trans=.45, sss=.6, ior=1.35, top=top), **k})
def lacquer(c, **k): return mat(c, **{**dict(rough=.38, coat=1, coatr=.06), **k})
def oak(c='#d9a566', w=1, **k): return mat(c, **{**dict(rough=.5, coat=.45, coatr=.18, wood=w), **k})
def light(c, s=3, **k): return mat(c, **{**dict(rough=.4, glow=s), **k})
BLACK = lambda: mat('#0b0d13', rough=.12, coat=1, coatr=.02)
# ---- Forms --------------------------------------------------------------------------------------
ROOT = None
def new():
    """An empty stage."""
    global ROOT
    bpy.ops.wm.read_factory_settings(use_empty=True); ROOT = D.objects.new('root', None); bpy.context.scene.collection.objects.link(ROOT)
def put(me, m, at=(0, 0, 0), rot=(0, 0, 0), smooth=True, mods=()):
    o = D.objects.new('o', me); bpy.context.scene.collection.objects.link(o); o.parent = ROOT; o.location = at; o.rotation_euler = [math.radians(a) for a in rot]
    if m: me.materials.clear(); me.materials.append(m)
    if smooth and hasattr(me, 'polygons'): me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    for t, k in mods:
        q = o.modifiers.new(t, t)
        for a, v in k.items(): setattr(q, a, v)
    return o
def _me(v, f): me = D.meshes.new('g'); me.from_pydata(v, [], f); me.update(); return me
def twin(f, both=True):
    """Draws once for the right side and once for the left. `f` gets 1 or -1."""
    return [f(1), f(-1)] if both else [f(1)]
def _ball(n=48):
    v, f = [], []
    for j in range(n // 2 + 1):
        for i in range(n): a, b = math.pi * j / (n // 2), 2 * math.pi * i / n; v.append((math.sin(a) * math.cos(b), math.cos(a), math.sin(a) * math.sin(b)))
    for j in range(n // 2):
        for i in range(n): f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    return v, f
def ball(m, x, y, z, rx, ry=None, rz=None, rot=(0, 0, 0), n=48, sq=1, **k):
    """An ellipsoid. `sq` under 1 makes it squarer."""
    ry, rz = ry or rx, rz or rx; v, f = _ball(n); g = lambda a: math.copysign(abs(a) ** sq, a); return put(_me([(g(a) * rx, g(b) * ry, g(c) * rz) for a, b, c in v], f), m, (x, y, z), rot, **k)
def box(m, x, y, z, w, h, d, r=.05, rot=(0, 0, 0), seg=5, **k):
    v = [(a * w, b * h, c * d) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]; o = put(_me(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]), m, (x, y, z), rot, mods=[('BEVEL', dict(width=min(r, w * .98, h * .98, d * .98), segments=seg, limit_method='NONE')), ('WEIGHTED_NORMAL', {})], **k); return o
def lathe(m, prof, at=(0, 0, 0), rot=(0, 0, 0), n=96, sm=3, sx=1, sz=1, close=False, **k):
    """Turns a profile of (radius, height) around the upright axis. `sm` rounds its corners."""
    p = [tuple(map(float, q)) for q in prof]
    for _ in range(sm):
        q = [p[0]]
        for a, b in zip(p, p[1:]): q += [(a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25), (a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75)]
        p = q + [p[-1]]
    v = [(r * math.cos(2 * math.pi * i / n) * sx, y, r * math.sin(2 * math.pi * i / n) * sz) for r, y in p for i in range(n)]; f = [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(len(p) - 1) for i in range(n)]
    if not close:
        if p[0][0] > 1e-3: f.append(tuple(range(n)))
        if p[-1][0] > 1e-3: f.append(tuple(reversed(range((len(p) - 1) * n, len(p) * n))))
    return put(_me(v, f), m, at, rot, **k)
def disc(m, x, y, z, R, h, r=.03, rot=(90, 0, 0), n=72, R2=None, **k):
    """A round plate that looks at the viewer. `h` is half its thickness."""
    R2 = R if R2 is None else R2; r = min(r, h * .98, R * .98); q = [(R - r + r * math.sin(a), -h + r - r * math.cos(a)) for a in [i * math.pi / 12 for i in range(7)]] + [(R2 - r + r * math.cos(a), h - r + r * math.sin(a)) for a in [i * math.pi / 12 for i in range(7)]]
    return lathe(m, q, (x, y, z), rot, n, 0, **k)
def ring(m, x, y, z, R, r, rot=(0, 0, 0), a=96, b=28, sq=1, **k):
    g = lambda t: math.copysign(abs(t) ** sq, t); v = [((R + r * g(math.cos(j * 2 * math.pi / b))) * math.cos(i * 2 * math.pi / a), r * g(math.sin(j * 2 * math.pi / b)), (R + r * g(math.cos(j * 2 * math.pi / b))) * math.sin(i * 2 * math.pi / a)) for i in range(a) for j in range(b)]
    return put(_me(v, [(i * b + j, i * b + (j + 1) % b, (i + 1) % a * b + (j + 1) % b, (i + 1) % a * b + j) for i in range(a) for j in range(b)]), m, (x, y, z), rot, **k)
def spline(P, n=16, loop=False):
    """A smooth line through points of any size."""
    out = []; N = len(P); g = lambda i: P[i % N] if loop else P[max(0, min(N - 1, i))]
    for i in range(N if loop else N - 1):
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for k in range(n): t = k / n; out.append(tuple(.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3) for p, q, r, s in zip(a, b, c, d)))
    return out if loop else out + [tuple(P[-1])]
def tube(m, pts, loop=False, n=16, b=24, flat=1, up=None, raw=False, twist=None, **k):
    """A tube through points (x, y, z, radius). `flat` presses it, `twist` turns the pressed side along the way (degrees from, to)."""
    p = pts if raw else spline(pts, n, loop); c = [Vector(q[:3]) for q in p]; N = len(c); v, f = [], []; nrm = None
    for i in range(N):
        t = ((c[(i + 1) % N] - c[i - 1]) if loop else (c[min(N - 1, i + 1)] - c[max(0, i - 1)])).normalized()
        if up: nrm = (Vector(up) - t * Vector(up).dot(t)).normalized()
        elif nrm is None: h = Vector((0, 0, 1)) if abs(t.z) < .9 else Vector((1, 0, 0)); nrm = (h - t * h.dot(t)).normalized()
        else: nrm = (nrm - t * nrm.dot(t)).normalized()
        e = t.cross(nrm); w = math.radians(twist[0] + (twist[1] - twist[0]) * i / (N if loop else N - 1)) if twist else 0; u1, u2 = nrm * math.cos(w) + e * math.sin(w), e * math.cos(w) - nrm * math.sin(w); r = max(p[i][3], 1e-3)
        for j in range(b): a = 2 * math.pi * j / b; v.append(c[i] + u1 * (r * flat * math.sin(a)) + u2 * (r * math.cos(a)))
    off = 0
    if loop and twist: off = round((twist[1] - twist[0]) / 360 * b)
    for i in range(N if loop else N - 1):
        for j in range(b): s = off if loop and i == N - 1 else 0; q = (i + 1) % N; f.append((i * b + j, i * b + (j + 1) % b, q * b + (j + 1 - s) % b, q * b + (j - s) % b))
    if not loop:
        for i, s in ((0, -1), (N - 1, 1)):   # round ends
            t = (c[min(N - 1, i + 1)] - c[max(0, i - 1)]).normalized() * s; base = i * b; last = base; r = max(p[i][3], 1e-3)
            for h in range(1, 7):
                a = h * math.pi / 12; st = len(v)
                for j in range(b): q = v[base + j] - c[i]; v.append(c[i] + q * max(math.cos(a), 1e-3) + t * (r * flat ** .5 * math.sin(a)))
                for j in range(b): f.append((last + j, last + (j + 1) % b, st + (j + 1) % b, st + j) if s > 0 else (last + (j + 1) % b, last + j, st + j, st + (j + 1) % b))
                last = st
    return put(_me([tuple(q) for q in v], f), m, **k)
def plate(m, pts, z, h, r=.03, at=(0, 0, 0), rot=(0, 0, 0), holes=(), sm=0, **k):
    """A flat form (x, y) with thickness. `h` is half of it."""
    cu = D.curves.new('c', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = max(h - r, 0); cu.bevel_depth = r; cu.bevel_resolution = 4; cu.offset = -r
    for P in [pts, *holes]:
        P = spline(P, sm, True) if sm else P; s = cu.splines.new('POLY'); s.points.add(len(P) - 1); s.use_cyclic_u = True
        for q, a in zip(s.points, P): q.co = (*a[:2], 0, 1)
    o = put(cu, m, at, rot, smooth=False); o.location.z += z; return o
def blend(m, parts, voxel=.028, smooth=14, **k):
    """Melts forms into one skin, as if they were inflated together."""
    bpy.context.view_layer.update(); v, f = [], []; R = ROOT.matrix_world.inverted()
    dg = bpy.context.evaluated_depsgraph_get()
    for o in parts:
        e = o.evaluated_get(dg); me = e.to_mesh(); M = R @ o.matrix_world; b = len(v); v += [tuple(M @ q.co) for q in me.vertices]; f += [tuple(b + i for i in p.vertices) for p in me.polygons]
    for o in parts: D.objects.remove(o)
    return put(_me(v, f), m, mods=[('REMESH', dict(mode='VOXEL', voxel_size=voxel, use_smooth_shade=True)), ('SMOOTH', dict(factor=.6, iterations=smooth)), ('SUBSURF', dict(levels=1, render_levels=1))], **k)
def fur(o, m, length=.2, count=9000, curl=.02, rand=.3, thick=.011, seed=3, droop=-.05):
    o.data.materials.append(m); o.modifiers.new('fur', 'PARTICLE_SYSTEM'); s = o.particle_systems[0].settings; s.type = 'HAIR'; s.count = count; s.hair_length = length; s.child_type = 'INTERPOLATED'; s.rendered_child_count = 14; s.child_length = 1; s.clump_factor = .55; s.roughness_2 = curl; s.roughness_endpoint = curl; s.material = len(o.data.materials); s.root_radius = thick; s.tip_radius = 0; s.radius_scale = 1; s.render_step = 4; s.effector_weights.gravity = 0; s.normal_factor = .02; s.factor_random = .006 * rand; o.particle_systems[0].seed = seed; return o
# ---- Light and camera ---------------------------------------------------------------------------
def stage(iso=False, samples=64):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = samples; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.max_bounces = 10; c.transmission_bounces = 8; c.transparent_max_bounces = 12; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 6; c.film_transparent_glass = True; c.film_transparent_roughness = .3
    s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.exposure = .1; s.render.threads_mode = 'AUTO'; s.render.use_persistent_data = True
    w = D.worlds.new('w'); s.world = w; w.use_nodes = True; T = w.node_tree; g = T.nodes.new('ShaderNodeTexCoord'); x = T.nodes.new('ShaderNodeSeparateXYZ'); r = T.nodes.new('ShaderNodeValToRGB'); mr = T.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1
    T.links.new(g.outputs['Generated'], x.inputs[0]); T.links.new(x.outputs[2], mr.inputs[0]); T.links.new(mr.outputs[0], r.inputs[0]); T.links.new(r.outputs[0], T.nodes['Background'].inputs[0]); e = r.color_ramp.elements; e[0].color = (.30, .25, .27, 1); e[1].color = (.78, .86, 1, 1); e.new(.48).color = (.42, .40, .45, 1); T.nodes['Background'].inputs[1].default_value = .62
    def lamp(at, size, power, col, to=(0, 0, 0)):
        l = D.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = size; l.energy = power; l.color = col; o = D.objects.new('l', l); s.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return o
    lamp((-3.6, -3.4, 4.6), (2.6, 2.6), 330, (1, .965, .91)); lamp((4.6, -1.6, 1.6), (.8, 4), 120, (.86, .92, 1)); lamp((1.6, 4.2, 3.4), (3.4, 1.6), 260, (.93, .95, 1)); lamp((0, -5.5, -2.6), (4, 1.4), 40, (1, .86, .8)).visible_glossy = False
    cam = D.cameras.new('c'); o = D.objects.new('c', cam); s.collection.objects.link(o); s.camera = o
    if iso: cam.type = 'ORTHO'; cam.ortho_scale = 3.25; cam.shift_y = -.045; o.location = Vector((0, -10 * math.cos(math.radians(35.264)), 10 * math.sin(math.radians(35.264))))
    else: o.location = (0, -7.2, .55); cam.angle = 2 * math.atan(.94 / 4.6)
    o.rotation_euler = (-o.location).to_track_quat('-Z', 'Y').to_euler(); return s
def pose(a):
    """Turns the character by `a` degrees. In truth the camera and the light walk around it, so nothing has to be built again."""
    ROOT.rotation_mode = 'XYZ'; ROOT.matrix_world = Matrix.Rotation(math.pi / 2, 4, 'X')
    for o in bpy.context.scene.objects:
        if o.type in ('LIGHT', 'CAMERA'):
            if 'home' not in o: bpy.context.view_layer.update(); o['home'] = [v for r in o.matrix_world for v in r]
            h = o['home']; o.matrix_world = Matrix.Rotation(math.radians(-a), 4, 'Z') @ Matrix([h[k * 4:k * 4 + 4] for k in range(4)])
def reach(pts, skip=()):
    """How far the surface stands out toward the viewer at these points (x, y)."""
    pose(0); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); z = []
    trees = [(BVHTree.FromObject(o, dg), o.matrix_world.inverted(), o.matrix_world) for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVE') and o not in skip and not o.hide_render]
    for x, y in pts:
        best = -9
        for t, I, M in trees:
            a = I @ Vector((x, -5, y)); d = (I.to_3x3() @ Vector((0, 1, 0))).normalized(); h = t.ray_cast(a, d)
            if h[0]: best = max(best, -(M @ h[0]).y)
        z.append(round(best, 3) if best > -5 else .5)
    return z
def voxels(cells, unit, mats, raised={}, deep=5, soft=1.35, dome=0):
    """A picture of squares as a solid of cubes. The middle of a form stands out further than its edge, `raised` lifts single colors."""
    H = len(cells); W = len(cells[0]); on = lambda x, y: 0 <= x < W and 0 <= y < H and cells[y][x]; dist = {}
    for y in range(H):
        for x in range(W):
            if on(x, y): dist[x, y] = min(math.hypot(max(abs(x - i) - .5, 0), max(abs(y - j) - .5, 0)) + .5 for j in range(-1, H + 1) for i in range(-1, W + 1) if not on(i, j) and True)
    lift = (lambda d: max(1, round(deep * (1 - (1 - min(1, d / dome)) ** 2) ** .5))) if dome else (lambda d: max(1, min(deep, round(soft * d))))
    F = {p: lift(d) + raised.get(cells[p[1]][p[0]], 0) for p, d in dist.items()}; B = {p: lift(d) for p, d in dist.items()}; full = {(x, y, z) for (x, y), f in F.items() for z in range(-B[x, y], f)}; geo = {}
    q, e = .5, .43; C = [(a * (q if k == 0 else e), b * (q if k == 1 else e), c * (q if k == 2 else e)) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1) for k in range(3)]
    import bmesh; bm = bmesh.new(); [bm.verts.new(c) for c in C]; bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.dissolve_limit(bm, angle_limit=.01, verts=bm.verts, edges=bm.edges); bm.verts.ensure_lookup_table(); bm.verts.index_update(); V0 = [tuple(v.co) for v in bm.verts]; F0 = [tuple(v.index for v in f.verts) for f in bm.faces]; bm.free()
    for x, y, z in full:
        if all((x + a, y + b, z + c) in full for a, b, c in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))): continue
        v, f = geo.setdefault(cells[y][x], ([], [])); b = len(v); v += [((x - W / 2 + .5 + a) * unit, (H / 2 - y - .5 + c) * unit, (z + .5 + d) * unit) for a, c, d in V0]; f += [tuple(b + i for i in p) for p in F0]
    for c, (v, f) in geo.items(): put(_me(v, f), mats(c), smooth=False)
    return lambda x, y: (max(F.values()) if (x, y) not in F else F[x, y]) * unit
def plane(at, yaw=-45, scale=200 / 3.25):
    """The front side of a thing under the isometric camera, as an SVG matrix. Its middle is `at`."""
    e = math.radians(35.264); a = math.radians(yaw); w = lambda x, y, z: (math.cos(a) * x + math.sin(a) * z, math.sin(a) * x - math.cos(a) * z, y); g = lambda p: (p[0], -(p[2] * math.cos(e) + p[1] * math.sin(e))); o, i, j = g(w(*at)), g(w(1, 0, 0)), g(w(0, -1, 0))
    return 'matrix(%s)' % ' '.join(f'{v:.4f}' for v in (*i, *j, 100 + o[0] * scale, 91 + o[1] * scale))
def shot(path, size): s = bpy.context.scene; s.render.resolution_x = s.render.resolution_y = size; s.render.filepath = path; bpy.ops.render.render(write_still=True)
