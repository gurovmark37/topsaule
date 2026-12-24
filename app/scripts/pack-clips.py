"""Turns shot frames into the clips of the site: pack-clips.py <what> <framesDir|master> <name> [width height]
loop:  210 flight frames -> a 6 second loop; the last second melts into the first one while the aircraft keeps its place
cycle: frames that already close into a loop (chrome logo)
cargo: the loading film with a key picture at every step, wide and cropped for phones, plus a still of every step
Stills are taken from the finished clip, so the picture does not jump when the film starts."""
import glob, os, subprocess, sys; import numpy as np; from PIL import Image
what, src, name = sys.argv[1:4]; OUT = os.path.join(os.path.dirname(__file__), '../src/assets/clips'); os.makedirs(OUT, exist_ok=True)
X = ['-an', '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-x264-params', 'aq-mode=3:aq-strength=1.0', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', '-threads', '2']
def still(clip, out, at=0.0, q=80):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', f'{at}', '-i', clip, '-frames:v', '1', '-vf', 'scale=in_color_matrix=bt709,format=rgb24', '-f', 'image2pipe', '-c:v', 'png', '-'], capture_output=True, check=True).stdout
    import io; Image.open(io.BytesIO(raw)).convert('RGB').save(out, quality=q, method=6)
def size(f): return f'{os.path.basename(f)} {os.path.getsize(f) // 1024} KB'
if what in ('loop', 'cycle'):
    W, H = map(int, sys.argv[4:6]); crf = sys.argv[6] if len(sys.argv) > 6 else '25'
    fs = sorted(glob.glob(f'{src}/*.png')); n, melt = (180, 30) if what == 'loop' else (len(fs), 0); assert len(fs) >= n + melt, (src, len(fs))
    load = lambda i: np.asarray(Image.open(fs[i]).convert('RGB').resize((W, H), Image.LANCZOS), dtype=np.float32); out = f'{OUT}/{name}.mp4'
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-crf', crf, '-g', '90', *X, out], stdin=subprocess.PIPE)
    for i in range(n):
        a = load(i)
        if i < melt: t = i / melt; t = t * t * (3 - 2 * t); a = load(n + i) * (1 - t) + a * t
        p.stdin.write(np.clip(a + np.random.default_rng(i).uniform(0, 1, a.shape), 0, 255).astype(np.uint8).tobytes()) # the noise rounds without visible steps in dark skies
    p.stdin.close(); assert p.wait() == 0; still(out, f'{OUT}/{name}.webp'); print(size(out), size(f'{OUT}/{name}.webp'))
if what == 'cargo':
    ends = [1.0, 2.57, 4.3, 6.35, 7.72]
    for v, crop in (('w', 'crop=1200:674:0:0'), ('t', 'crop=760:672:432:0')):
        out = f'{OUT}/{name}-{v}.mp4'; subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-vf', crop + ',scale=out_color_matrix=bt709:out_range=tv', '-crf', '27', '-g', '60', '-force_key_frames', ','.join(map(str, [0, *ends[:-1]])), *X, out], check=True)
        still(out, f'{OUT}/{name}-{v}.webp'); [still(out, f'{OUT}/{name}-{i + 1}-{v}.webp', e, 74) for i, e in enumerate(ends)]; print(size(out))
