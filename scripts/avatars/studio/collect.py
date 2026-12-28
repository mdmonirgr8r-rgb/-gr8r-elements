"""python collect.py <rendered>: takes finished characters into the library. Pictures to public/avatars/solid, faces to lib/avatars/sculpts.json."""
import sys, os, json, glob, shutil
from PIL import Image
src = sys.argv[1]; root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'); path = f'{root}/lib/avatars/sculpts.json'; o = json.load(open(path))
for p in sorted(glob.glob(f'{src}/*-large.webp')):
    i = os.path.basename(p)[:-11]
    if not os.path.exists(f'{src}/{i}.json') or not os.path.exists(f'{src}/{i}.webp'): continue
    f = json.load(open(f'{src}/{i}.json')); o[i] = {k: v for k, v in f.items() if v not in (None, 0) or k in ('gap', 'y', 'm', 'x', 'flat')}
    for k in ('', '-large'): shutil.copy(f'{src}/{i}{k}.webp', f'{root}/public/avatars/solid/{i}{k}.webp')
    s = Image.open(f'{src}/{i}.webp'); s.resize((420, 420) if s.width == s.height else (280 * 13, 280), Image.LANCZOS).save(f'{root}/public/avatars/solid/{i}-small.webp', quality=76, method=6, alpha_quality=85)
json.dump(dict(sorted(o.items())), open(path, 'w'), separators=(',', ':')); print(len(o), 'sculpts')
