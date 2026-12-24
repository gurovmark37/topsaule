"""Packs the frames shot by flight-frames.mjs: pack-flight.py framesDir assetsDir"""
import glob, json, os, sys; from PIL import Image
src, out = sys.argv[1:3]
for a, b, q in (('d', 'flight-w', 66), ('m', 'flight-t', 62), ('fd', 'dawn-w', 64), ('fm', 'dawn-t', 62)):
    os.makedirs(f'{out}/{b}', exist_ok=True); [os.remove(f) for f in glob.glob(f'{out}/{b}/*')]; tot = 0; fs = sorted(glob.glob(f'{src}/{a}/*.png'))
    for f in fs: p = f'{out}/{b}/{os.path.basename(f)[:3]}.webp'; Image.open(f).convert('RGB').save(p, quality=q, method=6); tot += os.path.getsize(p)
    print(b, len(fs), 'frames', tot // 1024, 'KB')
    if a in 'dm':
        L = [json.load(open(f)) for f in sorted(glob.glob(f'{src}/{a}/*.json'))]; json.dump([x if any(v[2] > .02 for v in x) else 0 for x in L], open(f"{out}/labels-{'wide' if a == 'd' else 'tall'}.json", 'w'), separators=(',', ':'))
