"""Builds the freighter from shape.py and the painted textures, bakes contact shadows, exports a GLB.
   Nose looks along -Y in Blender (+Z in glTF)."""
import bpy, bmesh, math, sys, os
import numpy as np
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shape as sh
tex, out_glb = sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection
parts = []

def mat(name, color=(1, 1, 1), rough=.35, metal=0., image=None, bump=None, k=1.):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    if image:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{tex}/{image}'); nt.links.new(t.outputs[0], p.inputs['Base Color'])
    if bump:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{tex}/{bump}'); t.image.colorspace_settings.name = 'Non-Color'
        n = nt.nodes.new('ShaderNodeNormalMap'); n.inputs['Strength'].default_value = k; nt.links.new(t.outputs[0], n.inputs['Color']); nt.links.new(n.outputs[0], p.inputs['Normal'])
    return m
HULL = mat('hull', rough=.24, image='hull.png', bump='hull-n.png', k=.7); WING = mat('wing', rough=.36, metal=.25, image='wing.png', bump='wing-n.png', k=.8); FIN = mat('fin', rough=.24, image='fin.png')
COWL = mat('cowl', (.88, .89, .91), .24); NAVY = mat('navy', (.004, .019, .062), .25); STEEL = mat('steel', (.80, .81, .83), .16, 1.); HOT = mat('hot', (.30, .27, .25), .38, 1.); DARK = mat('dark', (.012, .014, .018), .55); BLADE = mat('blade', (.10, .105, .115), .3, .9); SPIN = mat('spinner', (.02, .022, .026), .3); LIT = mat('white', (.9, .9, .9), .4)

def add(name, bm, materials, smooth=True, angle=None):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in materials: me.materials.append(m)
    me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons))
    if angle: me.set_sharp_from_angle(angle=math.radians(angle))
    o = bpy.data.objects.new(name, me); col.objects.link(o); parts.append(o); return o

Yof = lambda y: float(y) - sh.LEN / 2
# ---------- hull ----------
ys = np.concatenate([[0, .03, .08, .16], np.linspace(.3, 6.5, 34), np.linspace(7.4, 42, 26), np.linspace(43, 62, 34), [62.6, 63.1, 63.5, 63.75, 63.92, 64]])
SEG = 96; bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); rings = []
for y in ys:
    w, hh, c = float(sh.half_width(y)), float(sh.half_height(y)), float(sh.centre(y))
    rings.append([bm.verts.new((w * math.sin(2 * math.pi * i / SEG), Yof(y), c + hh * math.cos(2 * math.pi * i / SEG))) for i in range(SEG)])   # 0 = roof, then down the port side (+X)
for j in range(len(rings) - 1):
    for i in range(SEG):
        k = (i + 1) % SEG; f = bm.faces.new((rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]))
        for lp, (yy, ii) in zip(f.loops, [(ys[j], i), (ys[j], i + 1), (ys[j + 1], i + 1), (ys[j + 1], i)]): lp[uv].uv = (yy / sh.LEN, 1 - ii / SEG)
add('hull', bm, [HULL])

# ---------- lifting surfaces ----------
def foil(n=22, camber=.018):
    """Closed section, trailing edge to nose over the top and back underneath: (chord, height/thickness, camber, is upper)."""
    x = (1 - np.cos(np.linspace(0, math.pi, n))) / 2; t = 5 * (.2969 * np.sqrt(x) - .126 * x - .3516 * x ** 2 + .2843 * x ** 3 - .1036 * x ** 4); c = 4 * camber * x * (1 - x) * (.6 + .8 * x)
    up = [(a, b, d, True) for a, b, d in zip(x[::-1], t[::-1], c[::-1])]; lo = [(a, -b, d, False) for a, b, d in zip(x[1:-1], t[1:-1], c[1:-1])]; return up + lo
FO = foil(); nf = len(FO)
def surface(name, stations, materials, uvf, sides=(1, -1), vertical=False, tipmat=None):
    """stations: (span, leading edge, chord, height, thickness, cant)"""
    for side in sides:
        bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); rs = []
        for s, le, ch, z, tk, cant in stations:
            r = []
            for c, t, cb, _ in FO:
                h = (t * tk + (0 if vertical else cb)) * ch; y = Yof(le + c * ch)
                r.append(bm.verts.new((h, y, s) if vertical else (side * (s - h * math.sin(cant)), y, z + h * math.cos(cant))))
            rs.append(r)
        for j, (a, b) in enumerate(zip(rs, rs[1:])):
            for i in range(nf):
                k = (i + 1) % nf; f = bm.faces.new((a[i], a[k], b[k], b[i])); upper = i < nf // 2
                for lp, (st, q) in zip(f.loops, [(stations[j], i), (stations[j], k), (stations[j + 1], k), (stations[j + 1], i)]): lp[uv].uv = uvf(st, 1.0 if q == 0 and not upper else FO[q][0], upper)
                if tipmat and stations[j][5] > .12: f.material_index = 1
        f = bm.faces.new(rs[-1]); f.material_index = 1 if tipmat else 0
        add(f'{name}{side}', bm, materials, angle=50)
wing_uv = lambda st, c, up: (min(st[0], sh.TIP) / sh.TIP, (1 - c * .5) if up else (.5 - c * .5))
S1 = [(s, float(sh.wing_le(s)), float(sh.wing_chord(s)), float(sh.wing_z(s)), float(sh.wing_t(s)), 0.) for s in np.concatenate([np.linspace(0, 10, 12), np.linspace(11, 27.6, 18)])]
s, le, ch, z = S1[-1][:4]; cant = 0                                             # blended winglet
for i in range(1, 15):
    cant = min(1.31, i * .155); step = .3 if i < 9 else .42; s += math.cos(cant) * step; z += math.sin(cant) * step; le += step * (.62 + .32 * min(1, i / 8)); ch *= .925 if i < 13 else .8; S1.append((s, le, ch, z, .085, cant))
surface('wing', S1, [WING, NAVY], wing_uv, tipmat=True)
tp = [(t * 9.9, 54.6 + t * 6.3, 6.1 - t * 3.75, 1.15 + t * 1.0, .10, 0.) for t in np.linspace(0, 1, 12)] + [(10.05, 61.15, 1.9, 2.17, .08, 0.), (10.12, 61.5, 1.2, 2.18, .06, 0.)]
surface('tail', tp, [WING], lambda st, c, up: ((3.4 + st[0] * 1.55) / sh.TIP, (1 - c * .5) if up else (.5 - c * .5)))
fz = [(1.9, 45.4, 14.4), (2.45, 47.2, 12.2), (3.0, 49.1, 10.0), (3.7, 50.55, 8.6)] + [(3.7 + t * 7.5, 50.55 + t * 6.35, 8.6 - t * 4.45) for t in np.linspace(.08, 1, 14)] + [(11.32, 57.25, 3.75), (11.4, 57.8, 2.9)]
surface('fin', [(z, le, ch, 0, .105, 0.) for z, le, ch in fz], [FIN], lambda st, c, up: ((st[1] + c * st[2] - 48.2) / 13.2 if up else 1 - (st[1] + c * st[2] - 48.2) / 13.2 if False else (st[1] + c * st[2] - 48.2) / 13.2, (st[0] - 1.6) / 10.2), sides=(1,), vertical=True)

# wing root fairing and flap track fairings
def pod(name, y0, y1, prof, m, n=26, seg=28, power=2.0):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); rs = []
    for t in np.linspace(0, 1, n):
        cx, cz, rx, rz = prof(t); ring = []
        for i in range(seg):
            a = 2 * math.pi * i / seg; ca, sa = math.cos(a), math.sin(a); ring.append(bm.verts.new((cx + rx * math.copysign(abs(sa) ** (2 / power), sa), Yof(y0 + (y1 - y0) * t), cz + rz * math.copysign(abs(ca) ** (2 / power), ca))))
        rs.append(ring)
    for a, b in zip(rs, rs[1:]):
        for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    bm.faces.new(rs[0]); bm.faces.new(rs[-1]); return add(name, bm, [m])
bell = lambda t, p=.42: max(1e-3, math.sin(math.pi * t ** .85)) ** p
pod('fairing', 17.4, 37.2, lambda t: (0, -2.2, 3.3 * bell(t, .3), 1.22 * bell(t, .5)), mat('belly', (.004, .245, .235), .26), n=40, seg=48, power=2.6)
for sx in (1, -1):
    for x in (6.6, 13.2, 18.6, 23.0):
        le, ch, z = float(sh.wing_le(x)), float(sh.wing_chord(x)), float(sh.wing_z(x)); k = .75 + .25 * ch / 8
        pod('track', le + ch * .52, le + ch + 1.15 * k, lambda t: (sx * x, z - ch * .045 - .06 - .10 * t, .19 * k * bell(t, .55), .30 * k * bell(t, .55)), LIT, n=18, seg=14)

# ---------- engines ----------
from scipy.interpolate import PchipInterpolator
def lathe(name, pts, c, m, seg=56, dense=None):
    p = np.array(pts, float); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    if dense: q = np.linspace(0, d[-1], dense); p = np.stack([PchipInterpolator(d, p[:, 0])(q), PchipInterpolator(d, p[:, 1])(q)], 1)
    bm = bmesh.new(); rs = [[bm.verts.new((c[0] + r * math.sin(2 * math.pi * i / seg), Yof(c[1] + y), c[2] + r * math.cos(2 * math.pi * i / seg))) for i in range(seg)] for y, r in p]
    for a, b in zip(rs, rs[1:]):
        for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    return add(name, bm, [m], angle=60)
for sx in (1, -1):
    c = (sx * sh.ENGINE_X, float(sh.wing_le(sh.ENGINE_X)) - 4.35, float(sh.wing_z(sh.ENGINE_X)) - 2.08)
    lathe('lip', [(.62, 1.36), (.30, 1.385), (.08, 1.45), (0, 1.54), (.05, 1.63), (.22, 1.72), (.48, 1.78)], c, STEEL, dense=22)
    lathe('cowl', [(.48, 1.78), (1.1, 1.855), (2.0, 1.88), (3.0, 1.84), (4.0, 1.70), (4.75, 1.50)], c, COWL, dense=20)
    lathe('band', [(3.9, 1.725), (4.32, 1.625), (4.78, 1.497)], c, NAVY, dense=6)
    lathe('duct', [(.62, 1.36), (1.0, 1.35), (1.55, 1.36)], c, DARK, dense=6); lathe('duct2', [(4.75, 1.50), (4.72, 1.44), (3.6, 1.42)], c, DARK, dense=6); lathe('back', [(1.62, 1.36), (1.62, .1)], c, DARK)
    lathe('core', [(3.6, 1.12), (4.6, 1.10), (5.4, .92), (6.05, .72), (6.0, .66)], c, HOT, dense=16); lathe('plug', [(5.6, .52), (6.2, .46), (6.9, .22), (7.25, .03)], c, HOT, dense=12)
    lathe('spinner', [(.72, .02), (.80, .12), (1.0, .27), (1.28, .39), (1.4, .42)], c, SPIN, seg=32, dense=10)
    bm = bmesh.new()                                                            # twisted fan blades
    for b in range(22):
        a0 = 2 * math.pi * b / 22; grid = []
        for i in range(6):
            r = .40 + .955 * i / 5; tw = math.radians(24 + 38 * i / 5); chd = .30 + .12 * math.sin(math.pi * i / 5 * .8)
            grid.append([bm.verts.new((c[0] + r * math.sin(a0 + q * chd * math.sin(tw) / r), Yof(c[1] + 1.22 + q * chd * math.cos(tw) + .05 * i / 5), c[2] + r * math.cos(a0 + q * chd * math.sin(tw) / r))) for q in (-.5, 0, .5)])
        for a, b2 in zip(grid, grid[1:]):
            for q in (0, 1): bm.faces.new((a[q], a[q + 1], b2[q + 1], b2[q]))
    o = add('blades', bm, [BLADE]); BLADE.use_backface_culling = False
    bm = bmesh.new(); vs = []                                                   # the white comma on the spinner
    for t in np.linspace(0, 1, 14):
        y = .80 + .42 * t; r = float(PchipInterpolator([.72, .80, 1.0, 1.28, 1.4], [.02, .12, .27, .39, .42])(y)) + .006; a = 2.2 + 3.4 * t; w_ = .055 * math.sin(math.pi * min(1, t + .12)) + .012
        vs.append([bm.verts.new((c[0] + r * math.sin(a + q * w_ / r), Yof(c[1] + y - abs(q) * 0), c[2] + r * math.cos(a + q * w_ / r))) for q in (-1, 1)])
    for a, b in zip(vs, vs[1:]): bm.faces.new((a[0], a[1], b[1], b[0]))
    add('comma', bm, [LIT])
    bm = bmesh.new(); rs = []                                                   # pylon: thin lens section lofted to the wing
    le = float(sh.wing_le(sh.ENGINE_X)); wz = float(sh.wing_z(sh.ENGINE_X)); chw = float(sh.wing_chord(sh.ENGINE_X))
    for t in np.linspace(0, 1, 9):
        y0 = c[1] + 1.2 + (le + .15 - c[1] - 1.2) * t ** .8; y1 = c[1] + 5.9 + (le + chw * .62 - c[1] - 5.9) * t; zz = c[2] + 1.55 + (wz + .02 - c[2] - 1.55) * t; ring = []
        for q in np.linspace(0, 2 * math.pi, 20, endpoint=False): u = (1 - math.cos(q)) / 2; ring.append(bm.verts.new((c[0] + .21 * math.sin(q) * (1.15 - u * .5), Yof(y0 + (y1 - y0) * u), zz + (.12 * (1 - t) * math.sin(math.pi * u)))))
        rs.append(ring)
    for a, b in zip(rs, rs[1:]):
        for i in range(20): bm.faces.new((a[i], a[(i + 1) % 20], b[(i + 1) % 20], b[i]))
    add('pylon', bm, [COWL], angle=70)

# aerials and beacons
for y, zt, h, ch in ((9.5, 1, .42, .55), (18, 1, .5, .6), (37, 1, .36, .5), (11, -1, .4, .5), (40, -1, .4, .5)):
    b0 = float(sh.top(y) if zt > 0 else sh.bottom(y)); bm = bmesh.new(); a = [bm.verts.new((sx * .035, Yof(y + o), b0 - .05 * zt)) for sx, o in ((0, 0), (1, ch * .4), (0, ch), (-1, ch * .4))]; b = [bm.verts.new((sx * .02, Yof(y + .22 + o * .55), b0 + h * zt)) for sx, o in ((0, 0), (1, ch * .4), (0, ch), (-1, ch * .4))]
    for i in range(4): bm.faces.new((a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]))
    bm.faces.new(b); add('aerial', bm, [LIT], False)

# ---------- contact shadows into vertex colours ----------
sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.device = 'CPU'; sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = 5.5
bpy.ops.object.select_all(action='DESELECT')
for o in parts:
    if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
    a = o.data.color_attributes.new('Color', 'BYTE_COLOR', 'POINT'); o.data.color_attributes.active_color = a; o.select_set(True)
bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); plane = bpy.context.object; plane.name = 'plane'
sc.render.bake.target = 'VERTEX_COLORS'; bpy.ops.object.bake(type='AO')
ca = plane.data.color_attributes['Color']; v = np.zeros(len(ca.data) * 4, 'float32'); ca.data.foreach_get('color', v); v = v.reshape(-1, 4); print('AO range', v[:, 0].min().round(2), v[:, 0].mean().round(2))
v[:, :3] = np.clip(v[:, :3] ** .9 * .92 + .08, 0, 1); ca.data.foreach_set('color', v.ravel())
plane.scale = (1 / sh.LEN,) * 3; bpy.ops.object.transform_apply(scale=True)
print('TRIS', sum(len(p.vertices) - 2 for p in plane.data.polygons), 'VERTS', len(plane.data.vertices))
bpy.ops.wm.save_as_mainfile(filepath=out_glb.replace('.glb', '.blend'))
bpy.ops.export_scene.gltf(filepath=out_glb, export_format='GLB', export_image_format='WEBP', export_image_quality=88, use_selection=True, export_vertex_color='ACTIVE')
