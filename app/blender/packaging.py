"""Kraft board, branded tape, shipping label and handling marks. Used by the Blender scene and by the calculator."""
import sys; import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import logo
font = logo.load(sys.argv[1]); text = sys.argv[2]; out = sys.argv[3]; rng = np.random.default_rng(11)
NAVY, TEAL = (13, 38, 70), (12, 138, 134)
# ---------- board, tileable: everything is periodic noise ----------
N = 1024; fx, fy = np.meshgrid(np.fft.fftfreq(N), np.fft.fftfreq(N)); f = np.hypot(fx, fy)
def field(shape): z = np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N))) * shape).real; return (z - z.mean()) / z.std()
blot = field(np.exp(-(f / .006) ** 2)); grain = field(np.exp(-((f - .16) / .09) ** 2)); fibre = field(np.exp(-(fx / .012) ** 2 - (fy / .11) ** 2)) * .6 + field(np.exp(-(fy / .012) ** 2 - (fx / .11) ** 2)) * .4
flute = np.sin(np.arange(N) / N * 2 * np.pi * 96)[None] * np.ones((N, 1))
v = 1 + .018 * blot + .022 * grain + .009 * fibre + .012 * flute; img = np.array([184, 148, 108], 'float32') * v[..., None]
im = Image.fromarray(img.clip(0, 255).astype('uint8')); d = ImageDraw.Draw(im, 'RGBA')
for _ in range(900): x, y, a, l = rng.random() * N, rng.random() * N, rng.random() * 6.28, 4 + rng.random() * 13; c = (92, 64, 36, 60) if rng.random() < .6 else (226, 200, 166, 70); [d.line([(x + ox, y + oy), (x + ox + l * np.cos(a), y + oy + l * np.sin(a))], fill=c, width=1) for ox in (-N, 0, N) for oy in (-N, 0, N)]
im.save(f'{out}/card.png')
hgt = .5 * flute + .5 * grain + .4 * fibre; gy, gx = (np.roll(hgt, -1, a) - np.roll(hgt, 1, a) for a in (0, 1)); n = np.dstack([-gx * .16, gy * .16, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2, keepdims=True); Image.fromarray(((n * .5 + .5) * 255).astype('uint8')).save(f'{out}/card-n.png')

def draw_word(im, x, y, width, top=NAVY, bottom=TEAL, extra=None):
    """The wordmark (or the full logo) with its left edge at x and the top of the letters at y."""
    S = 4; k = width / (1392 - 258); w, h = int(width * S * 1.3) + 8, int(k * 560 * S) + 8; lay = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(lay); q = k * S; off = (230 * q, 20 * q)
    t, s = logo.wordmark(font); P = lambda poly: [((a - 258) * q + off[0], (b - (0 if extra else 230)) * q + (0 if extra else off[1])) for a, b in poly]
    G = [(p, c) for r, c in ((t, top), (s, bottom)) for p in logo.flat(r)]
    if extra: sub, _ = logo.outline(font, 'EXPRESS AIR CARGO', 196, 516, 62, 1.0, 14); G += [(p, top) for p in logo.flat(sub)]
    area = lambda p: sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])); sg = np.sign(area(max((g[0] for g in G), key=lambda p: abs(area(p)))))
    if extra: [d.polygon(P(z), fill=c + (255,)) for z, c in [(logo.GLOBE[0], (120, 140, 160)), (logo.SWOOSH, bottom), (logo.PLANE, top), (logo.WING, top), (logo.FIN, top)]]
    for p, c in G:
        if np.sign(area(p)) == sg: d.polygon(P(p), fill=c + (255,))
    for p, c in G:
        if np.sign(area(p)) != sg: d.polygon(P(p), fill=(0, 0, 0, 0))
    lay = lay.resize((w // S, h // S), Image.LANCZOS); im.paste(lay, (int(x - 230 * k), int(y - (0 if extra else 20 * k))), lay)

# ---------- tape: 48 mm wide, prints every 24 cm ----------
im = Image.new('RGB', (1280, 256), (244, 245, 244)); d = ImageDraw.Draw(im); d.rectangle([0, 0, 1280, 16], fill=TEAL); d.rectangle([0, 240, 1280, 256], fill=TEAL); draw_word(im, 90, 76, 860)
d.text((1010, 108), 'AIR CARGO', font=ImageFont.truetype(text, 46), fill=NAVY); im.save(f'{out}/tape.png')

# ---------- shipping label, one per destination ----------
F = lambda s: ImageFont.truetype(text, s)
def label(code, city, name):
    W, H = 900, 640; im = Image.new('RGB', (W, H), (247, 247, 245)); d = ImageDraw.Draw(im); K = (18, 22, 28)
    draw_word(im, 88, 22, 330, extra=True); d.line([(28, 196), (W - 28, 196)], fill=K, width=5); d.line([(520, 28), (520, 196)], fill=K, width=4)
    d.text((546, 34), 'AIR CARGO', font=F(44), fill=K); d.text((546, 92), 'COMMERCIAL', font=F(30), fill=K); d.text((546, 134), 'KEEP DRY', font=F(30), fill=K)
    d.text((32, 206), 'FROM', font=F(26), fill=K); d.text((32, 236), 'CN', font=F(150), fill=K); d.text((372, 206), 'TO', font=F(26), fill=K); d.text((372, 236), code, font=F(150), fill=K)
    d.polygon([(268, 318), (322, 318), (322, 300), (352, 328), (322, 356), (322, 338), (268, 338)], fill=K); d.text((36, 386), 'CHINA', font=F(34), fill=K); d.text((376, 386), city, font=F(34), fill=K)
    d.line([(28, 440), (W - 28, 440)], fill=K, width=5); x = 40; r2 = np.random.default_rng(len(city) * 7 + 3)
    while x < W - 46: w = int(r2.choice([4, 4, 8, 12])); d.rectangle([x, 462, x + w - 1, 604], fill=K); x += w + int(r2.choice([4, 4, 8]))
    im.save(f'{out}/{name}.png')
label('ALA', 'ALMATY', 'label-ala'); label('MOW', 'MOSCOW', 'label-mow')

# ---------- handling marks, ink on board ----------
W, H = 840, 300; S = 3; im = Image.new('L', (W * S, H * S), 0); d = ImageDraw.Draw(im); L = lambda pts, w=13: d.line([(a * S, b * S) for a, b in pts], fill=255, width=w * S, joint='curve'); PG = lambda pts, c=255: d.polygon([(a * S, b * S) for a, b in pts], fill=c)
for x in (62, 158): PG([(x, 40), (x + 40, 100), (x + 14, 100), (x + 14, 214), (x - 14, 214), (x - 14, 100), (x - 40, 100)])
L([(16, 246), (204, 246)], 14)
PG([(330, 40), (490, 40), (482, 112), (452, 146), (420, 154), (420, 226), (468, 240), (468, 254), (352, 254), (352, 240), (400, 226), (400, 154), (368, 146), (338, 112)]); PG([(404, 40), (428, 70), (408, 92), (436, 126), (398, 96), (416, 72), (392, 40)], 0)
d.pieslice([610 * S, 66 * S, 800 * S, 256 * S], 180, 360, fill=255); L([(705, 150), (705, 232)], 11); d.arc([(673 * S), 214 * S, 711 * S, 256 * S], 0, 180, fill=255, width=11 * S)
for x in (640, 705, 770): L([(x, 26), (x - 8, 48)], 9)
wear = np.asarray(Image.fromarray((rng.random((26, 72)) * 255).astype('uint8')).resize((W, H), Image.BICUBIC)) / 255.; a = np.asarray(im.resize((W, H), Image.LANCZOS)).astype(float) * np.clip(.62 + .5 * wear, 0, 1); rgba = np.zeros((H, W, 4), 'uint8'); rgba[..., :3] = (44, 34, 26); rgba[..., 3] = a.clip(0, 255) * .86; Image.fromarray(rgba).save(f'{out}/marks.png')
