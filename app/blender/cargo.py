"""The cargo sequence on the apron: a carton, its measurements, the netted pallet, loading into the freighter, unloading at dawn.
   Every frame is computed from its number, so ranges render in parallel:
   cargo.py textures plane.blend out_dir start end step width samples threads"""
import bpy, bmesh, math, random, sys, os, time
import numpy as np
from mathutils import Vector, Matrix, noise
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import shape as sh
tex, plane_blend, out = sys.argv[-9:-6]; a, b, step, width, samples, threads = map(int, sys.argv[-6:])
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection
lerp = lambda x, y, t: x + (y - x) * t
def ss(e0, e1, x): t = min(1, max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t)
mixc = lambda c1, c2, t: tuple(lerp(p, q, t) for p, q in zip(c1, c2))

# ---------------------------------------------------------------- materials
def new(name): m = bpy.data.materials.new(name); m.use_nodes = True; return m, m.node_tree, m.node_tree.nodes['Principled BSDF']
def pbr(name, color, rough=.6, metal=0., wear=0.):
    m, nt, p = new(name); p.inputs['Base Color'].default_value = (*color, 1); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    if wear:                                                                                # dirt and scratches for working metal
        tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3.5; n.inputs['Detail'].default_value = 9; r = nt.nodes.new('ShaderNodeValToRGB')
        r.color_ramp.elements[0].position = .36; r.color_ramp.elements[1].position = .62; r.color_ramp.elements[0].color = (*[c * (1 - wear) for c in color], 1); r.color_ramp.elements[1].color = (*color, 1)
        nt.links.new(tc.outputs['Object'], n.inputs[0]); nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], p.inputs['Base Color'])
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value = min(1, rough + .25); mr.inputs[4].default_value = rough; nt.links.new(n.outputs[0], mr.inputs[0]); nt.links.new(mr.outputs[0], p.inputs['Roughness'])
    return m
def glow(name, color, k):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial'); e.inputs[0].default_value = (*color, 1); e.inputs[1].default_value = k; nt.links.new(e.outputs[0], o.inputs[0]); return m, e
IM = {k: bpy.data.images.load(f'{tex}/{k}.png') for k in ('card', 'card-n', 'tape', 'label-ala', 'marks')}; IM['card-n'].colorspace_settings.name = 'Non-Color'
def board(tone):
    m, nt, p = new('board'); p.inputs['Roughness'].default_value = .82; tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.5, 1.5, 1.5)
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = IM['card']; t.projection = 'BOX'; t.projection_blend = .02; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (*tone, 1)
    b_ = nt.nodes.new('ShaderNodeBump'); b_.inputs['Strength'].default_value = .16; b_.inputs['Distance'].default_value = .004
    nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], t.inputs[0]); nt.links.new(t.outputs[0], mx.inputs[6]); nt.links.new(mx.outputs[2], p.inputs['Base Color']); nt.links.new(t.outputs[0], b_.inputs['Height']); nt.links.new(b_.outputs[0], p.inputs['Normal']); return m
CARD = [board(t) for t in ((.88, .89, .90), (.74, .73, .72), (.98, .99, 1), (.82, .79, .77))]
def picture(name, rough, alpha=False):
    m, nt, p = new(name); t = nt.nodes.new('ShaderNodeTexImage'); t.image = IM[name]; nt.links.new(t.outputs[0], p.inputs['Base Color']); p.inputs['Roughness'].default_value = rough
    if alpha: nt.links.new(t.outputs[1], p.inputs['Alpha'])
    return m
TAPE = picture('tape', .22); LABEL = picture('label-ala', .4); MARKS = picture('marks', .85, True)
ALU = pbr('alu', (.62, .64, .67), .3, 1., .35); YEL = pbr('yellow', (.80, .43, .03), .36, 0, .22); WHT = pbr('paint', (.70, .72, .73), .35, 0, .13); BLK = pbr('rubber', (.018, .018, .02), .7); GRY = pbr('grey', (.10, .11, .12), .5, .3, .4); NETM = pbr('net', (.035, .037, .04), .8); LINER = pbr('liner', (.62, .64, .64), .5)

# ---------------------------------------------------------------- helpers
def obj(name, bm, mats, smooth=False, parent=None, loc=(0, 0, 0)):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in (mats if isinstance(mats, list) else [mats]): me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(name, me); col.objects.link(o); o.location = loc; o.parent = parent; return o
def box(size, m, loc=(0, 0, 0), bevel=0., parent=None, name='box'):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect='EDGES', profile=.6)
    return obj(name, bm, m, False, parent, loc)
def rod(p, q, r, m, parent=None, seg=10):
    p, q = Vector(p), Vector(q); v = q - p; bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=seg, radius1=r, radius2=r, depth=1)
    for x in bm.verts: x.co.z += .5
    o = obj('rod', bm, m, True, parent, p); o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler(); o.scale = (1, 1, v.length); o['len'] = v.length; return o
def wheel(loc, r, w, hub, parent=None):
    """Tyre with tread shoulders and a dished hub, axle along Y."""
    prof = [(-.5, hub), (-.5, r - .10), (-.44, r - .035), (-.30, r - .006), (-.16, r), (-.15, r - .012), (-.12, r - .012), (-.11, r), (.11, r), (.12, r - .012), (.15, r - .012), (.16, r), (.30, r - .006), (.44, r - .035), (.5, r - .10), (.5, hub)]
    for pr, m in ((prof, BLK), ([(-.42, .001), (-.42, hub * .35), (-.30, hub * .45), (-.30, hub * .8), (-.46, hub), (.46, hub), (.30, hub * .8), (.30, hub * .45), (.42, hub * .35), (.42, .001)], ALU)):
        bm = bmesh.new(); n = 48; rs = [[bm.verts.new((q * math.sin(2 * math.pi * i / n), y * w, q * math.cos(2 * math.pi * i / n))) for i in range(n)] for y, q in pr]
        for a_, b_ in zip(rs, rs[1:]):
            for i in range(n): bm.faces.new((a_[i], a_[(i + 1) % n], b_[(i + 1) % n], b_[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = obj('wheel', bm, m, True, parent, loc); o.data.set_sharp_from_angle(angle=math.radians(38))
def quad(pts, uvs, m, parent, name='quad'):
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new(p) for p in pts]); u = bm.loops.layers.uv.new('UVMap')
    for l, t in zip(f.loops, uvs): l[u].uv = t
    return obj(name, bm, m, False, parent)

def carton(size, seed, side=False):
    """A carton that has been handled: soft corners, slightly bulged walls, a seam under branded tape, label and marks."""
    r = random.Random(seed); w, d, h = size; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * w, v.co.y * d, v.co.z * h))
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.007, segments=2, affect='EDGES', profile=.55); bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > .1], cuts=9, use_grid_fill=True)
    off = Vector((seed * 3.1, seed * 1.7, seed * .9)); bul = r.uniform(.001, .007)
    def warp(c):
        n = noise.noise_vector(c * 3.2 + off) * .0045; k = Vector((c.x / w * 2, c.y / d * 2, c.z / h * 2)); return c + n + Vector((bul * k.x * (1 - k.y ** 2) * (1 - k.z ** 2), bul * k.y * (1 - k.x ** 2) * (1 - k.z ** 2), bul * .6 * k.z * (1 - k.x ** 2) * (1 - k.y ** 2)))
    for v in bm.verts: v.co = warp(v.co)
    o = obj('carton', bm, CARD[r.randrange(4)], True); o.data.set_sharp_from_angle(angle=math.radians(40))
    e = .0022
    def patch(pf, m, nx, ny):                                                                # a decal that follows the bulged wall
        b2 = bmesh.new(); u = b2.loops.layers.uv.new('UVMap'); g = [[b2.verts.new(warp(Vector(pf(i / nx, j / ny)[0])) + Vector(pf(i / nx, j / ny)[1]) * e) for j in range(ny + 1)] for i in range(nx + 1)]
        for i in range(nx):
            for j in range(ny):
                f = b2.faces.new((g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1])); 
                for l, (p, q) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): l[u].uv = pf(p / nx, q / ny)[2]
        bmesh.ops.recalc_face_normals(b2, faces=b2.faces); return obj('decal', b2, m, True, o)
    t = .03; rep_ = 1 / .30; u0 = r.random()                                                 # 60 mm tape along the seam, folded over both ends
    box((w * .995, .0025, .0012), BLK, (0, 0, h / 2 + bul * .55), parent=o)
    fold = min(.11, h * .3)
    patch(lambda i, j: ((lerp(-w / 2, w / 2, i), lerp(-t, t, j), h / 2), (0, 0, 1), (u0 + i * w * rep_, j)), TAPE, 24, 2)
    for sx in (-1, 1): patch(lambda i, j, sx=sx: ((sx * w / 2, lerp(-t, t, j) * sx, h / 2 - fold * i), (sx, 0, 0), (u0 + (0 if sx < 0 else w * rep_) + sx * i * fold * rep_, j if sx > 0 else 1 - j)), TAPE, 5, 2)
    lw = min(.30, w * .46); lh = lw * 640 / 900; lx = r.choice((-1, 1)) * (w / 2 - lw / 2 - .05); lz = r.uniform(-.04, .06) * h
    patch(lambda i, j: ((lx + (i - .5) * lw, -d / 2, lz + (j - .5) * lh), (0, -1, 0), (i, j)), LABEL, 6, 5)
    mw = min(.26, w * .36); mh = mw * 300 / 840; mx = -lx
    patch(lambda i, j: ((mx + (i - .5) * mw, -d / 2, -h / 2 + .05 + mh * j + mh * .1), (0, -1, 0), (i, j)), MARKS, 5, 3)
    if side: sy = r.choice((-1, 1)) * d * .16; patch(lambda i, j: ((w / 2, sy + (i - .5) * lw * .9, lz + (j - .5) * lh * .9), (1, 0, 0), (i, j)), LABEL, 6, 5)
    return o

# ---------------------------------------------------------------- the aircraft, port side towards us, with a real opening for the cargo door
CENTRE, DOOR = 5.0, (8.7, 12.3, -.75, 2.2)
with bpy.data.libraries.load(plane_blend) as (src, dst): dst.objects = ['plane']
plane = dst.objects[0]; col.objects.link(plane)
hi = plane.data.materials['hull'].node_tree; next(n for n in hi.nodes if n.type == 'TEX_IMAGE' and 'hull.png' in n.image.filepath).image = bpy.data.images.load(f'{tex}/hull-door.png')
for m in plane.data.materials:
    p = m.node_tree.nodes['Principled BSDF']; p.inputs['Coat Weight'].default_value = .5; p.inputs['Coat Roughness'].default_value = .08
bm = bmesh.new(); bm.from_mesh(plane.data); L = sh.LEN; hull_i = plane.data.materials.find('hull')
near = lambda f: f.material_index == hull_i and f.calc_center_median().x > .2 / L and DOOR[0] - 2 < f.calc_center_median().y * L + L / 2 < DOOR[1] + 2
for co, no in (((0, (DOOR[0] - L / 2) / L, 0), (0, 1, 0)), ((0, (DOOR[1] - L / 2) / L, 0), (0, 1, 0)), ((0, 0, DOOR[2] / L), (0, 0, 1)), ((0, 0, DOOR[3] / L), (0, 0, 1))):
    fs = [f for f in bm.faces if near(f)]; bmesh.ops.bisect_plane(bm, geom=fs + list({e for f in fs for e in f.edges}) + list({v for f in fs for v in f.verts}), plane_co=co, plane_no=no)
inside = [f for f in bm.faces if near(f) and DOOR[0] < f.calc_center_median().y * L + L / 2 < DOOR[1] and DOOR[2] < f.calc_center_median().z * L < DOOR[3]]
door_bm = bm.copy(); keep = {f.index for f in inside}; door_bm.faces.ensure_lookup_table(); bm.faces.index_update()
idx = {f.index for f in inside}; door_bm.faces.index_update(); bmesh.ops.delete(door_bm, geom=[f for f in door_bm.faces if f.index not in idx], context='FACES'); bmesh.ops.delete(bm, geom=inside, context='FACES')
bm.to_mesh(plane.data); bm.free()
root = bpy.data.objects.new('root', None); col.objects.link(root); root.scale = (L,) * 3; root.rotation_euler = (0, 0, -math.pi / 2); XD = (DOOR[0] + DOOR[1]) / 2; root.location = (L / 2 - XD, 0, CENTRE)     # door centred on x = 0; nose to the left
plane.parent = root
hinge = Vector((float(sh.half_width(10)) * math.sqrt(1 - (DOOR[3] / 2.9) ** 2), 0, DOOR[3])) / L
for v in door_bm.verts: v.co -= hinge
dme = bpy.data.meshes.new('door'); door_bm.to_mesh(dme); door_bm.free()
for m in plane.data.materials: dme.materials.append(m)
door = bpy.data.objects.new('door', dme); col.objects.link(door); door.parent = root; door.location = hinge; dme.materials.append(LINER); so = door.modifiers.new('s', 'SOLIDIFY'); so.thickness = .13 / L; so.offset = -1; so.material_offset = 20; so.material_offset_rim = 20
sill = CENTRE + DOOR[2]; y_skin = -2.8
box((9, 5.0, .06), ALU, (0, .15, sill - .05)); box((8, 3.1, .05), LINER, (0, 0, CENTRE + 2.27)); box((8, .05, 3.0), LINER, (0, 1.58, CENTRE + .75))        # hold: floor, ceiling, far wall
for sx in (-1, 1): box((.05, 3.1, 3.0), LINER, (sx * 3.9, 0, CENTRE + .75)); box((.05, 5.0, 2.0), LINER, (sx * 3.88, 0, CENTRE + .2))
for i in range(10): box((.05, .05, 2.9), WHT, (-4 + i * .9, 1.53, CENTRE + .72))
for i in range(7): rod((-1.75, -2.55 + i * .7, sill), (1.75, -2.55 + i * .7, sill), .035, ALU) if i < 6 else None
# nose gear, enough to stand on
gx = -(XD - 6.4)
rod((gx, 0, 2.6), (gx, 0, .55), .11, ALU); rod((gx, 0, 1.6), (gx + .9, 0, 2.6), .06, ALU)
for sy in (-.28, .28):
    wheel((gx, sy, .53), .53, .30, .25)

# ---------------------------------------------------------------- pallet loader
LY = y_skin - 2.05; PW, PD = 4.3, 3.5                                                      # platform right in front of the sill
deck = bpy.data.objects.new('deck', None); col.objects.link(deck); deck.location = (0, LY, 0)
box((PW, PD, .10), GRY, (0, 0, -.11), .01, deck); box((PW + .1, .10, .26), YEL, (0, -PD / 2, -.12), .015, deck); box((PW + .1, .10, .26), YEL, (0, PD / 2, -.12), .015, deck)
for sx in (-1, 1): box((.10, PD, .26), YEL, (sx * PW / 2, 0, -.12), .015, deck)
for i in range(17): rod((-PW / 2 + .15, -PD / 2 + .22 + i * .19, -.045), (PW / 2 - .15, -PD / 2 + .22 + i * .19, -.045), .042, ALU, deck, 14)
for sx in (-1, 1):
    for k in range(4): rod((sx * (PW / 2 + .02), -PD / 2 + .1 + k * (PD - .2) / 3, -.05), (sx * (PW / 2 + .02), -PD / 2 + .1 + k * (PD - .2) / 3, 1.0), .022, YEL, deck)
    for z in (.5, 1.0): rod((sx * (PW / 2 + .02), -PD / 2 + .1, z), (sx * (PW / 2 + .02), PD / 2 - .1, z), .022, YEL, deck)
box((PW + .5, PD - .4, .30), WHT, (0, LY, .34), .03); box((PW + .54, PD - .36, .05), GRY, (0, LY, .17))
for sx in (-1, 1):
    for sy in (-1, 1):
        wheel((sx * (PW / 2 - .2), LY + sy * (PD / 2 - .32), .28), .28, .26, .14)
arms = []
for sy in (-1, 1):
    for q in (0, 1):
        for lv in (0, 1): arms.append((sy, q, lv, box((1, .07, .16), WHT if q else GRY, bevel=.0, name='arm')))

# ---------------------------------------------------------------- pallet, cartons, net
rig = bpy.data.objects.new('rig', None); col.objects.link(rig)
box((3.18, 2.44, .035), ALU, (0, 0, .018), .008, rig)
for sx in (-1, 1): box((.06, 2.44, .05), ALU, (sx * 1.56, 0, .03), .008, rig)
for sy in (-1, 1): box((3.18, .06, .05), ALU, (0, sy * 1.19, .03), .008, rig)
layers = [(.62, [(-1.10, -.74, .72, .70), (.02, -.74, 1.02, .70), (1.12, -.74, .70, .70), (-.92, .0, 1.08, .70), (.0, .0, .62, .70), (.92, .0, 1.08, .70), (-1.10, .74, .72, .70), (.02, .74, 1.30, .70), (1.12, .74, .70, .70)]),
          (.54, [(-.90, -.74, 1.10, .70), (.02, -.74, .60, .70), (.92, -.74, 1.08, .70), (-1.08, .0, .74, .70), (.02, .0, 1.28, .70), (1.10, .0, .74, .70), (-.76, .74, 1.42, .70), (.74, .74, 1.42, .70)]),
          (.46, [(-1.02, -.72, .86, .66), (-.14, -.72, .78, .66), (.80, -.72, .98, .66), (-.72, .02, 1.40, .70), (.76, .02, 1.34, .70), (-.46, .74, .92, .62), (.54, .74, .92, .62)])]
cartons = []; z = .04
for li, (h, cells) in enumerate(layers):
    for j, (x, y, w, d) in enumerate(cells):
        rd = random.Random(li * 100 + j); jw = rd.uniform(.012, .05); o = carton((w - jw, d - rd.uniform(.012, .04), h - rd.uniform(.004, .022)), li * 31 + j * 7 + 3, x > .5); o.parent = rig
        cartons.append(dict(o=o, home=Vector((x + rd.uniform(-.015, .015), y + rd.uniform(-.015, .015), z + h / 2)), rot=rd.uniform(-.03, .03), hero=(li == 0 and j == 1), size=(w - jw, d - .02, h), r=rd))
    z += h
TOP = z; order = [c for c in cartons if not c['hero']]
for k, c in enumerate(order): c['t'] = k / (len(order) - 1)
hero = next(c for c in cartons if c['hero']); H = hero['size']
# cargo net: diagonal webbing pulled over the stack
NX, NY = 1.60, 1.16; cords = []
def drape(s, t):
    """Point of the net: s across (x), t over the pallet front-bottom → top → back-bottom."""
    hgt = TOP + .012; per = 2 * hgt + 2 * NY; d = t * per; x = s * NX
    if d < hgt: return Vector((x, -NY - .012, d))
    if d < hgt + 2 * NY: return Vector((x, -NY + (d - hgt), hgt + .006))
    return Vector((x, NY + .012, hgt - (d - hgt - 2 * NY)))
def cord(pts):
    cu = bpy.data.curves.new('cord', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .0085; cu.bevel_resolution = 1; sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for q, p in zip(sp.points, pts): q.co = (*p, 1)
    cu.materials.append(NETM); o = bpy.data.objects.new('cord', cu); col.objects.link(o); o.parent = rig; cords.append(o)
M = 13; per = 2 * TOP + 2 * NY; slope = per / (2 * NX) / 1.35
for dr in (-1, 1):
    for i in range(-M, M * 2):
        pts = []
        for k in range(61):
            s = -1 + 2 * k / 60; t = i / M + dr * s * NX * 1.0 / per * 1.15 + .5 / M
            if 0 <= t <= 1: pts.append(drape(s, t))
        if len(pts) > 3: cord(pts)
def side_net(sx):                                                                              # the two ends of the pallet
    for dr in (-1, 1):
        for i in range(-8, 18):
            pts = []
            for k in range(41):
                y = -NY + 2 * NY * k / 40; zz = (i / 7) * TOP + dr * y * 1.0
                if 0 <= zz <= TOP: pts.append(Vector((sx * (NX + .012), y, zz)))
            if len(pts) > 2: cord(pts)
side_net(1); side_net(-1)
for zz in (.05, TOP * .5): cord([Vector(p) for p in ((-NX - .02, -NY - .02, zz), (NX + .02, -NY - .02, zz), (NX + .02, NY + .02, zz), (-NX - .02, NY + .02, zz), (-NX - .02, -NY - .02, zz))])

# measuring lines, thin and matter of fact
measure, measure_e = glow('measure', (1, 1, 1), 0); marks = []
bx, g_ = hero['home'], .07; hx, hy = H[0] / 2, H[1] / 2; zb = .045
def dim(t0, p, q, tick): p, q, tick = Vector(p), Vector(q), Vector(tick) * .035; marks.append((t0, rod(p, q, .0032, measure, rig, 6))); marks.append((t0, rod(p - tick, p + tick, .0032, measure, rig, 6))); marks.append((t0 + .18, rod(q - tick, q + tick, .0032, measure, rig, 6)))
dim(0, (bx.x - hx, bx.y - hy - g_, zb), (bx.x + hx, bx.y - hy - g_, zb), (0, 1, 0)); dim(.33, (bx.x + hx + g_, bx.y - hy, zb), (bx.x + hx + g_, bx.y + hy, zb), (1, 0, 0)); dim(.66, (bx.x - hx - g_, bx.y - hy, zb), (bx.x - hx - g_, bx.y - hy, zb + H[2]), (1, 0, 0))

# ---------------------------------------------------------------- apron, horizon, lamps
m, nt, p = new('apron'); tc = nt.nodes.new('ShaderNodeTexCoord'); n1 = nt.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = .22; n1.inputs['Detail'].default_value = 8; n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 60; n2.inputs['Detail'].default_value = 3
cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (.052, .052, .054, 1); cr.color_ramp.elements[1].color = (.135, .132, .128, 1); cr.color_ramp.elements[0].position = .35; cr.color_ramp.elements[1].position = .7
rr = nt.nodes.new('ShaderNodeValToRGB'); rr.color_ramp.elements[0].color = (.20,) * 3 + (1,); rr.color_ramp.elements[1].color = (.62,) * 3 + (1,); rr.color_ramp.elements[0].position = .36; rr.color_ramp.elements[1].position = .52        # puddles after the rain
bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .12; bp.inputs['Distance'].default_value = .006
for n in (n1, n2): nt.links.new(tc.outputs['Object'], n.inputs[0])
nt.links.new(n1.outputs[0], cr.inputs[0])
bk = nt.nodes.new('ShaderNodeTexBrick'); bk.offset = 0; bk.inputs['Scale'].default_value = 1; bk.inputs['Mortar Size'].default_value = .035; bk.inputs['Brick Width'].default_value = 6; bk.inputs['Row Height'].default_value = 6; bk.inputs['Mortar'].default_value = (.022, .022, .024, 1); nt.links.new(tc.outputs['Object'], bk.inputs[0]); nt.links.new(cr.outputs[0], bk.inputs['Color1']); nt.links.new(cr.outputs[0], bk.inputs['Color2']); nt.links.new(bk.outputs['Color'], p.inputs['Base Color']); nt.links.new(n1.outputs[0], rr.inputs[0]); nt.links.new(rr.outputs[0], p.inputs['Roughness']); nt.links.new(n2.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], p.inputs['Normal'])
bm = bmesh.new(); bmesh.ops.create_grid(bm, size=220, x_segments=1, y_segments=1); obj('apron', bm, m)
PAINT = pbr('line', (.55, .38, .03), .5, 0, .5); box((60, .16, .004), PAINT, (8, -8.6, .002)); box((.16, 40, .004), PAINT, (-7.5, -20, .002))
rl = random.Random(3); lamps_c = [glow('l0', (1, .62, .28), 26), glow('l1', (.75, .88, 1), 22), glow('l2', (.15, .35, 1), 22), glow('l3', (.2, 1, .5), 14)]
for i in range(130):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=rl.uniform(.10, .30)); o = obj('lamp', bm, lamps_c[rl.choice((0, 0, 0, 1, 1, 2, 3))][0], False, None, (rl.uniform(-120, 130), rl.uniform(70, 190), rl.choice((.6, .8, 1, 6, 9, 12, 3)) * rl.uniform(.7, 1.3)))
for i in range(16): box((rl.uniform(10, 34), 8, rl.uniform(4, 13)), GRY, (-130 + i * 17, 195, 3))                                                 # terminal buildings against the sky
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; tc = nt.nodes.new('ShaderNodeTexCoord'); sx_ = nt.nodes.new('ShaderNodeSeparateXYZ'); sky = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'], sx_.inputs[0]); nt.links.new(sx_.outputs[2], sky.inputs[0]); nt.links.new(sky.outputs[0], bg.inputs[0])
cre = sky.color_ramp.elements; cre[0].position = 0; cre[1].position = .55; mid = cre.new(.10)

def light(kind, name, p, t, **k):
    l = bpy.data.lights.new(name, kind); o = bpy.data.objects.new(name, l); col.objects.link(o); [setattr(l, kk, v) for kk, v in k.items()]; o.location = p; o.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
flood = light('AREA', 'flood', (-7.5, -13, 9.5), (0, LY, 1.6), shape='RECTANGLE', size=2.2, size_y=1.4); back = light('AREA', 'back', (10, -1.5, 8.5), (0, LY, 1.4), shape='RECTANGLE', size=3, size_y=1.6)
soft = light('AREA', 'soft', (3.5, -15, 5), (0, LY, 2), size=7); hold = light('AREA', 'hold', (0, .2, CENTRE + 2.2), (0, .2, 0), shape='RECTANGLE', size=6, size_y=2.6); spill = light('SPOT', 'spill', (0, 1.6, CENTRE + 1.6), (0, -7, .5), spot_size=1.35, spot_blend=.8, shadow_soft_size=.8)
sun = light('AREA', 'sun', (27, -16, 6.0), (0, LY, 1.8), shape='RECTANGLE', size=16, size_y=6)

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); col.objects.link(cam); sc.camera = cam; cam.data.sensor_width = 36; cam.data.dof.use_dof = True
#        frame, camera x, y, z,            target x, y, z,            lens, f-stop, shift
KEYS = [(0, (-1.55, LY - 3.7, 2.05), (0, LY - .72, 1.02), 58, 2.6), (13, (-1.0, LY - 3.55, 2.1), (0, LY - .72, 1.0), 58, 2.6), (30, (1.25, LY - 3.7, 2.35), (.02, LY - .70, .98), 56, 3.2), (48, (2.9, LY - 8.0, 2.9), (0, LY, 1.55), 46, 4), (54, (3.8, LY - 10.6, 2.9), (0, LY + .3, 2.7), 37, 5.6), (64, (4.6, LY - 13.0, 3.0), (.3, LY + 1.2, 4.6), 32, 8), (76, (4.4, LY - 13.6, 3.2), (.2, LY + 1.4, 4.6), 32, 8), (95, (-1.7, LY - 8.8, 2.5), (0, LY, 2.1), 40, 5.6)]
def cam_at(f):
    for k0, k1 in zip(KEYS, KEYS[1:]):
        if f <= k1[0]: t = lerp((f - k0[0]) / (k1[0] - k0[0]), ss(k0[0], k1[0], f), .7); return [Vector(k0[i]).lerp(Vector(k1[i]), t) if i < 3 else lerp(k0[i], k1[i], t) for i in range(1, 5)]
    return [Vector(k) if isinstance(k, tuple) else k for k in KEYS[-1][1:]]
LOW = .74
def pose(f):
    up = ss(52, 62, f) - ss(87, 95, f); go = ss(62, 69, f) - ss(81, 88, f); shut = ss(69, 74, f) - ss(76, 81, f); dawn = ss(72, 82, f)
    zd = lerp(LOW, sill + .03, up); deck.location.z = zd; rig.location = (0, lerp(LY, -.15, go), zd)
    door.rotation_euler = (0, -math.radians(148) * (1 - shut), 0)
    span = PW - .7; lo_, hi_ = .52, zd - .22; hh = (hi_ - lo_) / 2; run = math.sqrt(max(.2, 1.62 ** 2 * 1.7 - hh ** 2)) if hh < 2.05 else .5
    for sy, q, lv, o in arms:
        z0 = lo_ + lv * hh; dx = run * (1 if q else -1); o.location = (0, LY + sy * (PD / 2 - .42 - .09 * q), z0 + hh / 2); o.rotation_euler = (0, -math.atan2(hh, dx), 0); o.scale = (math.hypot(dx, hh), 1, 1)
    d0 = 1 - ss(0, 8, f); hero['o'].location = hero['home'] + Vector((0, 0, .42 * d0 ** 1.5)); hero['o'].rotation_euler = (d0 * .10, d0 * -.07, hero['rot'] + d0 * .22)
    for c in order:
        t0 = 31 + c['t'] * 13; u = 1 - min(1, max(0, (f - t0) / 4.2)); e = u ** 2; hide = f < t0
        c['o'].location = c['home'] + Vector((0, -.25 * e, 1.5 * e)); c['o'].rotation_euler = (.16 * e, .07 * e * (1 if c['t'] % .2 < .1 else -1), c['rot'] + .25 * e); c['o'].hide_render = hide
        for ch in c['o'].children: ch.hide_render = hide
    nt_ = ss(46, 51.5, f)
    for o in cords: o.hide_render = nt_ <= 0; o.location = (0, 0, 2.2 * (1 - nt_) ** 2); o.scale = (1, 1, max(.02, nt_))
    m_ = ss(12, 25, f)
    for t0, o in marks: k = min(1, max(0, (m_ - t0) / .3)); o.scale = (1, 1, max(1e-4, o['len'] * k)); o.hide_render = k <= 0 or f > 33.5
    measure_e.inputs[1].default_value = 3.2 * (1 - ss(29, 33, f))
    cre[0].color = (*mixc((.012, .020, .036), (1.7, .72, .26), dawn), 1); mid.color = (*mixc((.006, .012, .026), (.62, .42, .34), dawn), 1); cre[2].color = (*mixc((.001, .003, .009), (.05, .10, .20), dawn), 1)
    for (mm, e_), k in zip(lamps_c, (26, 22, 22, 14)): e_.inputs[1].default_value = k * (1 - .8 * dawn)
    flood.data.energy = 1900 * (1 - .85 * dawn); flood.data.color = (1, .93, .84); back.data.energy = 900 * (1 - .7 * dawn); back.data.color = (.62, .82, 1); soft.data.energy = lerp(170, 330, dawn); soft.data.color = mixc((.6, .75, 1), (.62, .72, 1), dawn)
    hold.data.energy = 230 * (1 - .75 * shut); hold.data.color = (1, .95, .86); spill.data.energy = 420 * (1 - shut) * (1 - .6 * dawn); spill.data.color = (1, .92, .80)
    sun.data.energy = 42000 * dawn; sun.data.color = (1, .55, .23)
    p_, t_, lens, fs = cam_at(f); cam.location = p_; cam.rotation_euler = (t_ - p_).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lens; cam.data.dof.aperture_fstop = fs; cam.data.dof.focus_distance = (Vector((rig.location.x, rig.location.y - 1.0, t_.z)) - p_).length; cam.data.shift_x = -.17

r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = width, width * 9 // 16; r.threads_mode = 'FIXED'; r.threads = threads; r.image_settings.file_format = 'PNG'; r.use_persistent_data = True
cy = sc.cycles; cy.samples = samples; cy.use_denoising = True; cy.max_bounces = 6; cy.diffuse_bounces = 3; cy.glossy_bounces = 3; cy.transparent_max_bounces = 6; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .05; cy.sample_clamp_indirect = 6
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35
COUNT = int(os.environ.get('COUNT', 96))
for i in range(a, b, step):
    f = i * 95 / (COUNT - 1); t = time.time(); pose(f); r.filepath = f'{out}/{i:03d}.png'; bpy.ops.render.render(write_still=True); print('FRAME', i, round(time.time() - t, 1), flush=True)
