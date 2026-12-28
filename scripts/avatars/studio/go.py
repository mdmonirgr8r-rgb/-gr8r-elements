"""python go.py <out> [ids] [-test]: renders the characters. A strip of 13 angles, a small one, one large picture, a still, and where the face lies."""
import sys, os, json, time, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, cast
from PIL import Image
out = sys.argv[1]; ids = [i for i in sys.argv[2:] if not i.startswith('-')] or list(cast.CAST); test = '-test' in sys.argv; tmp = tempfile.mkdtemp(); os.makedirs(out, exist_ok=True)
def one(i):
    t = time.time(); kit.new(); f = cast.CAST[i](); iso = f.pop('iso', 0); pts = [(f['x'] - f['gap'], f['y']), (f['x'] + f['gap'], f['y']), (f['x'], f['m'] if f['m'] is not None else f['y'])]
    if not iso: f['z'] = kit.reach(pts)
    if '-faces' in sys.argv: f['iso'] = int(bool(iso)); json.dump(f, open(f'{out}/{i}.json', 'w')); return print(i, 'face', flush=True)
    kit.stage(iso, 28 if test else 40)
    if test:
        P = (-45, -45) if iso else (0, 24)
        for a, b in zip((0, 24), P): kit.pose(b); kit.shot(f'{tmp}/{i}{a}.png', 480)
        ims = [Image.open(f'{tmp}/{i}{a}.png').convert('RGBA') for a in (0, 24)]; o = Image.new('RGBA', (960, 480)); [o.paste(m, (k * 480, 0)) for k, m in enumerate(ims)]; o.save(f'{out}/{i}.png')
    elif '-faces' not in sys.argv:
        W = 640 if iso else 480; q = dict(method=5, alpha_quality=92); go = lambda a, w: (setattr(kit.bpy.context.scene.cycles, 'samples', 44 if w == 1024 else 24), kit.pose(a), kit.shot(f'{tmp}/{i}.png', w), Image.open(f'{tmp}/{i}.png').convert('RGBA').copy())[3]
        big = go(-45 if iso else 0, 1024); big.save(f'{out}/{i}-large.webp', quality=90, **q)
        if iso: big.resize((640, 640), Image.LANCZOS).save(f'{out}/{i}.webp', quality=88, **q); big.resize((420, 420), Image.LANCZOS).save(f'{out}/{i}-small.webp', quality=86, **q)
        else:
            strip = Image.new('RGBA', (W * 13, W)); [strip.paste(big.resize((W, W), Image.LANCZOS) if a == 6 else go(a * 6 - 36, W), (a * W, 0)) for a in range(13)]; strip.save(f'{out}/{i}.webp', quality=86, **q); strip.resize((280 * 13, 280), Image.LANCZOS).save(f'{out}/{i}-small.webp', quality=84, **q)
    f['iso'] = int(bool(iso)); json.dump(f, open(f'{out}/{i}.json', 'w')); print(i, round(time.time() - t, 1), f.get('z'), flush=True)
for i in ids:
    try: one(i)
    except Exception as e: import traceback; print('FAIL', i, traceback.format_exc().strip().split('\n')[-3:], flush=True)
