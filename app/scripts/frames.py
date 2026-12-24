"""Packs the rendered PNG frames for the site: wide ones for desktop, a crop around the cargo for phones (every second frame)."""
import glob, os, sys; from PIL import Image
src, out = sys.argv[1:3]; files = sorted(glob.glob(src + '/*.png')); tot = [0, 0]; last = max(int(os.path.basename(f)[:3]) for f in files)
for d in ('l', 's'):
    os.makedirs(f'{out}/{d}', exist_ok=True); [os.remove(f) for f in glob.glob(f'{out}/{d}/*.webp')]
for f in files:
    n = int(os.path.basename(f)[:3]); im = Image.open(f).convert('RGB'); W, H = im.size
    p = f'{out}/l/{n:03d}.webp'; im.save(p, quality=68, method=6); tot[0] += os.path.getsize(p)
    if n % 2 == 0 or n == last:
        w = int(H * 1.13); x = int(W * .995 - w); p = f'{out}/s/{n:03d}.webp'; im.crop((x, 0, x + w, H)).resize((760, 672), Image.LANCZOS).save(p, quality=66, method=6); tot[1] += os.path.getsize(p)
print(len(files), 'frames', [t // 1024 for t in tot], 'KB')
