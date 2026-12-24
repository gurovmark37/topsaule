"""Paints the aircraft: hull, wing and fin colour maps plus normal maps with the panel gaps."""
import sys; import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import logo, shape as sh
font = logo.load(sys.argv[1]); out = sys.argv[2]
NAVY, TEAL, WHITE, GAP = (13, 38, 70), (12, 138, 134), (240, 242, 244), (92, 100, 110)
rng = np.random.default_rng(4)
def noise(w, h, cells, amp):
    n = Image.fromarray((rng.random((max(2, h // cells), max(2, w // cells))) * 255).astype('uint8')).resize((w, h), Image.BICUBIC); return (np.asarray(n) / 255 - .5) * amp
def normal(height, k):
    gy, gx = np.gradient(height.astype('float32')); n = np.dstack([-gx * k, gy * k, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2, keepdims=True); return Image.fromarray(((n * .5 + .5) * 255).astype('uint8'))

# ================= hull: x = nose to tail, y = roof (0) to belly (H) for one side; mirrored for the other =================
W, H, Q = 4096, 640, 2                                # painted at twice the size
w, h = W * Q, H * Q
ys = np.linspace(0, sh.LEN, w); th = np.linspace(0, np.pi, h)[:, None]
z = sh.centre(ys)[None] + sh.half_height(ys)[None] * np.cos(th)          # height of every texel
X = lambda m: m / sh.LEN * w
def V(y, zz):                                          # length and height on the side to texture row
    c = np.clip((zz - sh.centre(y)) / sh.half_height(y), -1, 1); return np.arccos(c) / np.pi * h
base = np.empty((h, w, 3), 'float32'); base[:] = WHITE
base *= (1 + noise(w, h, 260, .03) + noise(w, h, 40, .012))[..., None]
# navy belly that climbs over the tail, with the logo's swoosh as its edge
edge = -1.95 + .55 * np.clip((ys - 6) / 30, 0, 1) ** 2 + 6.6 * np.clip((ys - 33) / 25, 0, 1) ** 1.9
band = .16 + 1.75 * np.clip((ys - 25) / 26, 0, 1) ** 1.3
def cover(col, mask): base[:] = base * (1 - mask[..., None]) + np.array(col, 'float32') * mask[..., None]
soft = lambda d: np.clip(d / .02 + .5, 0, 1)
cover(NAVY, soft(edge[None] + band[None] - z)); cover(WHITE, soft(edge[None] + .10 - z)); cover(TEAL, soft(edge[None] - z))
img = Image.fromarray(base.clip(0, 255).astype('uint8')); d = ImageDraw.Draw(img)
hgt = Image.new('L', (w, h), 255); g = ImageDraw.Draw(hgt)
def seam(pts, width=3, shade=.13, colour=None):        # a gap: slightly darker paint, a groove in the normal map
    global img, d
    ov = Image.new('L', (w, h), 0); ImageDraw.Draw(ov).line(pts, fill=int(255 * shade), width=width, joint='curve'); img.paste(Image.new('RGB', (w, h), colour or (20, 28, 38)), (0, 0), ov); d = ImageDraw.Draw(img); g.line(pts, fill=70, width=width + 1)
circ = Image.new('L', (w, h), 0); cd = ImageDraw.Draw(circ)
for m in [5.1, 8.0, 11.3, 14.6, 17.9, 21.2, 24.5, 27.8, 31.1, 34.4, 37.7, 41, 44.3, 47.6, 50.9, 54.2, 57.5, 60.3]:
    cd.line([(X(m), 0), (X(m), h)], fill=30, width=3); g.line([(X(m), 0), (X(m), h)], fill=130, width=3)
for frac in (.17, .36, .55, .74, .9):
    cd.line([(X(5.1), h * frac), (X(58), h * frac)], fill=20, width=3); g.line([(X(5.1), h * frac), (X(58), h * frac)], fill=160, width=3)
img.paste(Image.new('RGB', (w, h), (20, 28, 38)), (0, 0), circ); d = ImageDraw.Draw(img)
def door(y0, y1, z0, z1, r=.25, shade=.34):
    c = []
    for cy, cz, a0 in ((y1 - r, z1 - r, 0), (y0 + r, z1 - r, 90), (y0 + r, z0 + r, 180), (y1 - r, z0 + r, 270)):
        for a in np.linspace(a0, a0 + 90, 7): c.append((cy + r * np.cos(np.radians(a)), cz + r * np.sin(np.radians(a))))
    c.append(c[0]); p = []
    for a, b in zip(c, c[1:]):
        for t in np.linspace(0, 1, 6, endpoint=False): yy, zz = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t; p.append((X(yy), V(yy, zz)))
    p.append(p[0]); seam(p, 5, shade)
door(5.75, 6.7, -1.0, 1.05); door(8.7, 12.3, -.75, 2.2, .35)                       # crew door, main cargo door
door(12.9, 15.6, -2.55, -1.15); door(43.2, 45.4, -2.2, -1.0); door(51.6, 52.5, .1, 1.7)
# glazing, projected on the hull
def on_front(x, zz):
    yy = np.linspace(1.2, 5, 800); f = (x / sh.half_width(yy)) ** 2 + ((zz - sh.centre(yy)) / sh.half_height(yy)) ** 2; return yy[np.argmax(f <= 1)]
def pane(pts): d.polygon(pts, fill=(9, 13, 19)); d.line(pts + [pts[0]], fill=(70, 78, 88), width=7, joint='curve'); g.line(pts + [pts[0]], fill=90, width=5)
lo, hi = .84, 1.52
front = [(X(on_front(x, lo + .02)), V(on_front(x, lo + .02), lo + .02)) for x in np.linspace(.05, 1.12, 14)] + [(X(on_front(x, hi)), V(on_front(x, hi), hi)) for x in np.linspace(.94, .05, 14)]
pane(front)
ya, yb = on_front(1.23, lo), on_front(1.05, hi)
pane([(X(y), V(y, lo)) for y in np.linspace(ya, 3.62, 12)] + [(X(y), V(y, hi + .04)) for y in np.linspace(3.80, yb, 12)])
pane([(X(y), V(y, lo + .02)) for y in np.linspace(3.76, 4.55, 8)] + [(X(y), V(y, lo + .02 + (hi - lo - .1) * t)) for y, t in ((4.78, .5), (4.62, .9))] + [(X(y), V(y, hi + .02)) for y in np.linspace(4.45, 3.93, 8)])
for y0, z0 in ((5.3, 1.45), (5.3, -1.6), (2.2, -1.5), (2.5, -1.45)): d.ellipse([X(y0) - 6, V(y0, z0) - 6, X(y0) + 6, V(y0, z0) + 6], fill=(110, 116, 124))   # static ports, probes
plain = img.copy(); pg = hgt.copy()

# billboard titles
def titles(dst, flip):
    y0, y1, zmid = 13.4, 33.0, .72
    k = (y1 - y0) / (1392 - 258); top, saule = logo.wordmark(font); s = 4; pad = 60; lw, lh = int(X(y1) - X(y0)) + 2 * pad, int(h * .42)
    layer = Image.new('RGBA', (lw, lh), (0, 0, 0, 0)); ld = ImageDraw.Draw(layer); m2v = h / np.pi / 2.9                                   # metres around the hull to pixels
    def pts(poly): return [(pad + (x - 258) * k / sh.LEN * w, lh / 2 + (yy - 307) * k * m2v * 1.02) for x, yy in poly]
    def glyphs(recs, col):
        for poly in logo.flat(recs):
            a = sum(x0 * y1_ - x1 * y0_ for (x0, y0_), (x1, y1_) in zip(poly, poly[1:] + poly[:1])); yield a, pts(poly), col
    allg = list(glyphs(top, NAVY)) + list(glyphs(saule, TEAL)); sign = np.sign(max(allg, key=lambda t: abs(t[0]))[0])
    for a, p, c in allg:
        if np.sign(a) == sign: ld.polygon(p, fill=c + (255,))
    for a, p, c in allg:
        if np.sign(a) != sign: ld.polygon(p, fill=(0, 0, 0, 0))
    if flip: layer = layer.transpose(Image.FLIP_LEFT_RIGHT)
    dst.paste(layer, (int(X(y0)) - pad, int(V(20, zmid) - lh / 2)), layer)
port, star = img, plain.copy(); titles(port, False); titles(star, True)
port.save(f'{out}/hull-hi.png')                       # port side at full size for the Blender close-ups
port, star = (i.resize((W, H), Image.LANCZOS) for i in (port, star)); half = hgt.resize((W, H), Image.LANCZOS)
full = Image.new('RGB', (W, H * 2)); full.paste(port, (0, 0)); full.paste(star.transpose(Image.FLIP_TOP_BOTTOM), (0, H)); full.save(f'{out}/hull.png')
hf = Image.new('L', (W, H * 2)); hf.paste(half, (0, 0)); hf.paste(half.transpose(Image.FLIP_TOP_BOTTOM), (0, H)); normal(np.asarray(hf) / 255., 1.7).resize((2048, 640), Image.LANCZOS).save(f'{out}/hull-n.png')

# ================= wing: x = span, upper half = upper surface, lower half = lower surface, rows = chord =================
W, H = 4096, 1024; img = Image.new('RGB', (W, H * 2)); hg = Image.new('L', (W, H * 2), 255); a = np.empty((H * 2, W, 3), 'float32'); a[:] = (196, 201, 207)
a *= (1 + noise(W, H * 2, 200, .05) + noise(W, H * 2, 12, .012))[..., None]
streak = np.asarray(Image.fromarray((rng.random((3, W // 5)) * 255).astype('uint8')).resize((W, H * 2), Image.BICUBIC)) / 255.; a *= (1 - .05 * streak * np.tile(np.linspace(0, 1, H), 2)[:, None])[..., None]
img = Image.fromarray(a.clip(0, 255).astype('uint8')); d = ImageDraw.Draw(img); g = ImageDraw.Draw(hg); SP = lambda s: s / sh.TIP * W
def rect(o, s0, s1, c0, c1, fill): d.polygon([(SP(s0), o + c0 * H), (SP(s1), o + c0 * H), (SP(s1), o + c1 * H), (SP(s0), o + c1 * H)], fill=fill)
def ln(o, s0, c0, s1, c1, wd=4, col=GAP, dep=60): d.line([(SP(s0), o + c0 * H), (SP(s1), o + c1 * H)], fill=col, width=wd); g.line([(SP(s0), o + c0 * H), (SP(s1), o + c1 * H)], fill=dep, width=wd)
for o in (0, H):
    rect(o, 3.2, 27.2, 0, .115 if o == 0 else .07, (219, 223, 228)); ln(o, 3.2, .115 if o == 0 else .07, 27.2, .115 if o == 0 else .07, 5)                # slats, polished
    for s in (7.4, 8.6, 11, 14.9, 18.8, 22.7, 26): ln(o, s, 0, s, .115 if o == 0 else .07, 4)
    for s in np.arange(4.4, 27, 1.55): ln(o, s, .12, s, .70, 2, (178, 184, 191), 175)
    for c in (.26, .44, .585): ln(o, 3, c, 27.2, c, 2, (182, 188, 195), 185)
    ln(o, 3.1, .725, 27.0, .725, 6, (70, 77, 86), 20)
    for s in (3.1, 9.5, 9.9, 18.9, 19.3, 23.0, 26.6): ln(o, s, .725, s, 1, 6, (70, 77, 86), 20)
    ln(o, 19.3, .74, 26.6, .74, 4)
for s0, s1 in ((4.2, 6.6), (6.7, 9.1), (10.4, 12.2), (12.3, 14.1), (14.2, 16.0), (16.1, 17.9)):                                                              # spoilers
    rect(0, s0, s1, .60, .715, (205, 209, 214)); [ln(0, *q, 4) for q in ((s0, .60, s1, .60), (s1, .60, s1, .715), (s0, .60, s0, .715))]
for s in np.arange(4, 26, 2.1): d.ellipse([SP(s) - 16, H + .33 * H, SP(s) + 16, H + .39 * H], outline=(150, 157, 165), width=3)                               # tank access panels
img.resize((2048, 1024), Image.LANCZOS).save(f'{out}/wing.png'); normal(np.asarray(hg.resize((2048, 1024), Image.LANCZOS)) / 255., 1.5).save(f'{out}/wing-n.png')

# ================= fin: the logo's swoosh and globe on navy =================
s = 2; W = H = 1024 * s; img = Image.new('RGB', (W, H), TEAL); d = ImageDraw.Draw(img)
k = W / 1000
sw = lambda pts, sx, sy, ox, oy: [((x * sx + ox) * k, (y * sy + oy) * k) for x, y in pts]
d.polygon(sw(logo.GLOBE[0], 1.12, 1.35, 60, 210), fill=(150, 214, 210))
for pl in (logo.PLANE, logo.WING, logo.FIN): d.polygon(sw(pl, 1.7, 1.7, -1290, 330), fill=(244, 247, 248))
d.polygon(sw(logo.SWOOSH, 1.42, 1.9, 40, 60), fill=(244, 247, 248))
gx = lambda c: c * W
d.line([(gx(.70), 0), (gx(.70), H)], fill=(6, 84, 82), width=5)
for v in (.33, .66): d.line([(gx(.70), H * v), (W, H * v)], fill=(6, 84, 82), width=5)
img.resize((1024, 1024), Image.LANCZOS).save(f'{out}/fin.png')
# close-up of the port side for the Blender scene: only the texture's own half matters
hi = Image.open(f'{out}/hull-hi.png'); two = Image.new('RGB', (hi.width, hi.height * 2)); two.paste(hi, (0, 0)); two.paste(hi.transpose(Image.FLIP_TOP_BOTTOM), (0, hi.height)); two.save(f'{out}/hull-door.png')
