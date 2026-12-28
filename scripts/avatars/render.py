"""python3 render.py <renderer> <out folder> [ids]: strips of 13 angles and one large picture for each character."""
import sys, os, json, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from scenes import FACE, Z
exe, out = sys.argv[1:3]; ids = [i for i in sys.argv[3:] if not i.startswith('-')] or list(Z); test = '-test' in sys.argv; os.makedirs(out, exist_ok=True)
A = [a * 6 for a in range(-6, 7)]
def raw(i, a): return subprocess.run([exe, *map(str, a)], input=('\n'.join(Z[i].l) + '\n').encode(), capture_output=True).stdout
def go(i, size, ang, ss): d = raw(i, [size, len(ang), ss, *ang]); n = size * size * 4; return [Image.frombytes('RGBA', (size, size), d[k * n:(k + 1) * n]) for k in range(len(ang))]
def one(i):
    if test: go(i, 260, [0], 2)[0].save(f'{out}/{i}.png'); return
    f = go(i, 440, A, 3); s = Image.new('RGBA', (440 * 13, 440)); [s.paste(x, (k * 440, 0)) for k, x in enumerate(f)]; s.save(f'{out}/{i}.webp', quality=80, method=6, alpha_quality=88)
    s.resize((260 * 13, 260), Image.LANCZOS).save(f'{out}/{i}-small.webp', quality=80, method=6, alpha_quality=88)
    go(i, 1024, [0], 3)[0].save(f'{out}/{i}-large.webp', quality=88, method=6, alpha_quality=92)
with ThreadPoolExecutor(4) as p: list(p.map(one, ids))
# Where the eyes and the mouth lie on the solid, for lib/avatars/solids.json
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../lib/avatars/solids.json'); o = {}
for i, f in FACE.items():
    q = [(f['x'] - f['gap'], f['y']), (f['x'] + f['gap'], f['y']), (f['x'], f['m'] if f['m'] is not None else f['y'])]; z = [float(v) for v in raw(i, [0, 3, 0, *[n for p in q for n in p]]).split()]; o[i] = dict(f, z=z)
json.dump(o, open(path, 'w'), separators=(',', ':'))
