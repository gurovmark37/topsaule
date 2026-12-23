"""Packs the rendered PNG frames for the site: blacks lifted to the page colour, two sizes."""
import glob, os, sys; import numpy as np; from PIL import Image
src, out = sys.argv[1:3]; ink = np.array([3, 5, 9], 'float32'); files = sorted(glob.glob(src + '/*.png')); tot = [0, 0]
for d in ('l', 's'):
    os.makedirs(f'{out}/{d}', exist_ok=True); [os.remove(f) for f in glob.glob(f'{out}/{d}/*.webp')]
for f in files:
    n = int(os.path.basename(f)[:3]); a = np.asarray(Image.open(f).convert('RGB')).astype('float32'); im = Image.fromarray((ink + a * (1 - ink / 255)).clip(0, 255).astype('uint8'))
    p = f'{out}/l/{n:03d}.webp'; im.save(p, quality=66, method=6); tot[0] += os.path.getsize(p)
    if n % 2 == 0 or n == 95: p = f'{out}/s/{n:03d}.webp'; im.resize((620, 620), Image.LANCZOS).save(p, quality=64, method=6); tot[1] += os.path.getsize(p)
print(len(files), 'frames', [t // 1024 for t in tot], 'KB')
