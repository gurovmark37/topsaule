"""Paints the fuselage texture. u = nose→tail, v = angle around the hull (0 = belly, going up the port side)."""
import sys
from PIL import Image, ImageDraw, ImageFont
font_path, out = sys.argv[1:3]
W, H = 3072, 1024
L = 67.0                      # hull length, m
px = W / L                    # px per metre along the hull
img = Image.new('RGB', (W, H), (232, 236, 240))
d = ImageDraw.Draw(img)

def port(z_frac):             # 0 belly … .5 roof on the port half → texture row
    return int(H * z_frac)

# belly in graphite, both halves
d.rectangle([0, 0, W, port(.115)], fill=(38, 44, 54)); d.rectangle([0, H - port(.115), W, H], fill=(38, 44, 54))

# one half painted "as seen from the side with the nose on the left", then mirrored for starboard
half = img.crop((0, 0, W, H // 2)).transpose(Image.FLIP_TOP_BOTTOM)   # row 0 = roof
h = ImageDraw.Draw(half); hh = H // 2
def X(m): return m * px
line = (176, 184, 192)
def Y(f): return int(hh * f)  # 0 roof … 1 belly
for m in (7.4, 23.4, 29, 36, 47, 54):
    h.line([(X(m), 0), (X(m), Y(.77))], fill=(214, 219, 225), width=2)
# rising ray: starts thin under the wing, opens towards the tail
h.polygon([(X(24), Y(.77)), (X(67), Y(.0)), (X(67), Y(.77))], fill=(18, 140, 126))
h.polygon([(X(30), Y(.77)), (X(67), Y(.30)), (X(67), Y(.77))], fill=(54, 194, 176))
h.polygon([(X(37), Y(.77)), (X(67), Y(.56)), (X(67), Y(.77))], fill=(255, 190, 104))
# titles
f = ImageFont.truetype(font_path, 94)
h.text((X(8.0), Y(.33)), 'TOP SAULE', font=f, fill=(16, 24, 34))
f2 = ImageFont.truetype(font_path, 34)
h.text((X(8.15), Y(.565)), 'EXPRESS AIR CARGO', font=f2, fill=(18, 140, 126))
# cockpit glass
h.polygon([(X(2.25), Y(.30)), (X(3.7), Y(.19)), (X(4.5), Y(.20)), (X(4.9), Y(.31)), (X(3.4), Y(.365)), (X(2.4), Y(.37))], fill=(10, 14, 20))
h.polygon([(X(1.75), Y(.06)), (X(3.35), Y(.02)), (X(3.5), Y(.165)), (X(2.05), Y(.27))], fill=(10, 14, 20))
# doors and a few panel lines
h.rounded_rectangle([X(6.0), Y(.40), X(7.1), Y(.72)], 10, outline=line, width=3)
h.rounded_rectangle([X(40), Y(.16), X(43.6), Y(.5)], 14, outline=line, width=3)

port_half = half.transpose(Image.FLIP_TOP_BOTTOM)
img.paste(port_half, (0, 0))
# starboard: same art, but the lettering must read from the other side
star = half.copy(); s = ImageDraw.Draw(star)
s.rectangle([X(7.4), Y(.31), X(23.2), Y(.74)], fill=(232, 236, 240))
s.polygon([(X(24), Y(.77)), (X(67), Y(.0)), (X(67), Y(.77))], fill=(18, 140, 126))
s.polygon([(X(30), Y(.77)), (X(67), Y(.30)), (X(67), Y(.77))], fill=(54, 194, 176))
s.polygon([(X(37), Y(.77)), (X(67), Y(.56)), (X(67), Y(.77))], fill=(255, 190, 104))
txt = half.crop((int(X(7.6)), Y(.31), int(X(23.2)), Y(.74))).transpose(Image.FLIP_LEFT_RIGHT)
star.paste(txt, (int(X(7.6)), Y(.31)))
img.paste(star, (0, H // 2))
img.save(out, quality=90)
