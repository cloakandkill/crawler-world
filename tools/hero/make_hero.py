#!/usr/bin/env python3
"""
CRAWLER WORLD: builds the hero and the wardrobe (models/hero/*.cwm).        guide: docs/HEROES.md

    python3 tools/hero/make_hero.py                 everything that changed
    python3 tools/hero/make_hero.py body top_tee    just these
    python3 tools/hero/make_hero.py --out /tmp/try  a try-out, the game is untouched
Needs Python 3 with numpy, scipy, scikit-image and fast-simplification.
"""
import argparse, sys, time, os
os.environ.setdefault('OMP_NUM_THREADS', '1'); os.environ.setdefault('OPENBLAS_NUM_THREADS', '1'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from concurrent.futures import ProcessPoolExecutor
import rig, write
def recipes():
    import body; R = {'body': body.make}
    for m in ('hair', 'garments', 'hats', 'hats2', 'beards', 'extras', 'gear'):
        try: M = __import__(m)
        except ModuleNotFoundError as e:
            if e.name != m: raise
            continue
        R.update(M.PIECES)
    return R
def one(a):
    name, out = a; t = time.time(); o = recipes()[name]()
    if o is None: return name, None, 0, 0
    R = o.build(); H, size = write.write(os.path.join(out, name + '.cwm'), R, o, fracs=(.34, .1) if name == 'body' else (.36, .12)); return name, H, size, time.time() - t
def rig_js():
    """the bones and measurements the game needs, straight from rig.py"""
    import json; from rig import BONES, ROOT, SH, EL, WR, ARM_L, CORE, HC, HS, HEAD_R, TORSO_R, ARM_R, LEG_R; r = lambda v: [round(float(x), 5) for x in v]
    d = {'bones': [[b, NAMES_.index(p) if p else -1, r(at)] for NAMES_ in [[x[0] for x in BONES]] for b, at, p in BONES], 'SH': r(SH), 'EL': r(EL), 'WR': r(WR), 'ARM': r(ARM_L), 'CORE': [list(c) for c in CORE], 'HC': r(HC), 'HS': r(HS), 'R': [HEAD_R, TORSO_R, ARM_R, ARM_R, LEG_R, LEG_R]}
    open(os.path.join(ROOT, 'js', 'customize', 'rig.js'), 'w').write('/* made by tools/hero/make_hero.py from tools/hero/rig.py. Do not edit here. */\nexport default ' + json.dumps(d, separators=(',', ':')) + ';\n')
if __name__ == '__main__':
    rig_js()
    p = argparse.ArgumentParser(); p.add_argument('names', nargs='*'); p.add_argument('--out', default=os.path.join(rig.ROOT, 'models', 'hero')); p.add_argument('--jobs', type=int, default=4); a = p.parse_args(); R = recipes(); names = [n for n in R if not a.names or any(n == x or (x.endswith('*') and n.startswith(x[:-1])) for x in a.names)]
    with ProcessPoolExecutor(min(a.jobs, len(names))) as ex:
        for n, H, size, t in ex.map(one, [(n, a.out) for n in names]): print(f"{n:24} {H['points']:6} points  {H['tris']} triangles  {size / 1024:6.1f} KB  {t:5.1f} s" if H else f'{n:24} nothing to build', flush=True)
