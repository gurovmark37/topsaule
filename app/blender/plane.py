"""Models a twin-engine wide-body freighter in the TOP SAULE livery and exports it for the site.
   Nose looks along -Y in Blender, which is +Z in glTF. Units are metres, scaled down on export."""
import bpy, bmesh, math, sys
from mathutils import Vector
livery, out_glb = sys.argv[-2:]

bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, color, rough=.4, metal=0.0, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 1
    return m
HULL = mat('hull', (1, 1, 1), .28)
n = HULL.node_tree; tex = n.nodes.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(livery)
n.links.new(tex.outputs['Color'], n.nodes['Principled BSDF'].inputs['Base Color'])
WING = mat('wing', (.55, .59, .64), .35, .35)
TEAL = mat('teal', (.012, .27, .215), .3)
LIP = mat('lip', (.8, .82, .85), .18, .9)
DARK = mat('dark', (.012, .015, .02), .5, .2)
parts = []

def add(name, bm, materials, smooth=True):
    me = bpy.data.meshes.new(name); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for m in materials: me.materials.append(m)
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); parts.append(o); return o

# ---------- hull: lofted rings, UV = (length, angle from the belly up the port side) ----------
LEN = 67.0
prof = [(0, .02, -.95), (.25, .55, -.93), (.7, 1.0, -.85), (1.4, 1.52, -.68), (2.3, 2.02, -.5), (3.4, 2.46, -.32), (4.8, 2.84, -.17), (6.6, 3.13, -.05), (9, 3.29, 0),
        (12, 3.3, 0), (18, 3.3, 0), (24, 3.3, 0), (30, 3.3, 0), (36, 3.3, 0), (42, 3.3, 0), (46, 3.26, .04), (50, 3.06, .24), (54, 2.66, .62), (58, 2.1, 1.14), (62, 1.42, 1.74), (65, .82, 2.18), (66.6, .4, 2.42), (67, .06, 2.5)]
SEG = 40
bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
rings = []
for y, r, zc in prof:
    ring = []
    for i in range(SEG):
        a = 2 * math.pi * i / SEG            # 0 = belly, pi/2 = port (+X when the nose looks along -Y), pi = roof
        ring.append(bm.verts.new((r * math.sin(a), y - LEN / 2, zc - r * math.cos(a) * 1.02)))
    rings.append(ring)
for j in range(len(rings) - 1):
    for i in range(SEG):
        k = (i + 1) % SEG
        f = bm.faces.new((rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]))
        us = [(prof[j][0], i), (prof[j][0], i + 1), (prof[j + 1][0], i + 1), (prof[j + 1][0], i)]
        for lp, (yy, ii) in zip(f.loops, us): lp[uv].uv = (yy / LEN, 1 - ii / SEG)
add('hull', bm, [HULL])

# ---------- lifting surfaces ----------
FOIL = [(1, 0), (.8, .045), (.55, .082), (.3, .1), (.12, .078), (.03, .042), (0, 0), (.03, -.03), (.12, -.045), (.3, -.05), (.55, -.036), (.8, -.016)]
def surface(name, stations, material, vertical=False, mirror=True, thick=1.0, split=None):
    for side in ((1, -1) if mirror else (1,)):
        bm = bmesh.new(); rs = []
        for st in stations:
            s, le, chord, z, tk = st[:5]; cant = st[5] if len(st) > 5 else 0
            ring = []
            for c, t in FOIL:
                t *= tk * thick * chord / .1 * .1 * 10 * .1
                y = le + c * chord - LEN / 2
                if vertical: v = (t * 1.0, y, s)
                else: v = (side * (s - t * math.sin(cant)), y, z + t * math.cos(cant))
                ring.append(bm.verts.new(v))
            rs.append(ring)
        for a, b in zip(rs, rs[1:]):
            for i in range(len(FOIL)):
                k = (i + 1) % len(FOIL); bm.faces.new((a[i], a[k], b[k], b[i]))
        bm.faces.new(rs[-1]); bm.faces.new(rs[0])
        o = add(f'{name}{side}', bm, [material] + ([split[1]] if split else []))
        if split:
            for p in o.data.polygons:
                if abs(p.center.x) > split[0]: p.material_index = 1
# (span, leading edge, chord, height, thickness, cant)
surface('wing', [(0, 20.5, 13.6, -1.75, 1.25), (3.2, 22.4, 12.0, -1.55, 1.2), (10, 26.7, 8.3, -.95, 1.05), (17, 31.1, 6.1, -.3, .95), (24, 35.5, 4.3, .45, .9), (28.6, 38.4, 3.1, 1.02, .85),
                 (29.7, 39.2, 2.7, 1.45, .8, .5), (30.4, 40.0, 2.2, 2.35, .75, 1.0), (30.9, 41.3, 1.35, 3.9, .7, 1.25), (31.05, 42.0, .8, 4.6, .6, 1.3)], WING, split=(29.2, TEAL))
surface('tailplane', [(0, 55.6, 7.6, 1.75, .9), (4, 58.3, 5.7, 2.1, .85), (9.8, 62.2, 2.7, 2.75, .8), (10.2, 62.8, 1.9, 2.8, .7)], WING)
surface('fin', [(1.6, 49.4, 13.2, 0, .85), (3.6, 53.2, 9.9, 0, .8), (8.5, 57.2, 7.2, 0, .8), (13.2, 61.0, 4.6, 0, .78), (13.7, 61.9, 3.4, 0, .6)], TEAL, vertical=True, mirror=False)

# ---------- engines ----------
def lathe(name, pts, cx, cy, cz, material, seg=32, mats=None):
    bm = bmesh.new(); rs = []
    for y, r in pts: rs.append([bm.verts.new((cx + r * math.sin(2 * math.pi * i / seg), cy + y - LEN / 2, cz + r * math.cos(2 * math.pi * i / seg))) for i in range(seg)])
    for a, b in zip(rs, rs[1:]):
        for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    return add(name, bm, [material])
for sx in (1, -1):
    cx, cy, cz = sx * 9.6, 21.2, -3.55
    lathe('lip', [(.55, 1.30), (.18, 1.36), (.02, 1.47), (.06, 1.60), (.4, 1.72)], cx, cy, cz, LIP)
    lathe('cowl', [(.4, 1.72), (1.2, 1.80), (2.4, 1.80), (3.8, 1.66), (5.0, 1.42), (5.05, 1.34)], cx, cy, cz, HULL if False else WING)
    lathe('duct', [(.55, 1.30), (1.3, 1.26)], cx, cy, cz, DARK)
    lathe('fan', [(1.3, 1.26), (1.28, .36), (.95, .2), (.72, .02)], cx, cy, cz, DARK)
    lathe('core', [(4.6, 1.3), (5.6, .82), (6.5, .52), (7.2, .06)], cx, cy, cz, LIP)
    bm = bmesh.new(); vs = []
    for (y, z, w) in [(1.6, 1.62, .1), (6.3, 1.15, .1), (8.2, 2.25, .12), (4.6, 2.75, .2)]:
        vs.append((bm.verts.new((cx - w, cy + y - LEN / 2, cz + z)), bm.verts.new((cx + w, cy + y - LEN / 2, cz + z))))
    for a, b in zip(vs, vs[1:] + vs[:1]): bm.faces.new((a[0], a[1], b[1], b[0]))
    bm.faces.new([v[0] for v in vs]); bm.faces.new([v[1] for v in vs]); add('pylon', bm, [WING], False)

# wing-to-body fairing
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=1)
for v in bm.verts: v.co = Vector((v.co.x * 3.35, v.co.y * 10.5 + 28.5 - LEN / 2, v.co.z * 1.5 - 2.35))
add('fairing', bm, [mat('belly', (.02, .025, .035), .4)])

bpy.ops.object.select_all(action='DESELECT')
for o in parts: o.select_set(True)
bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
plane = bpy.context.object; plane.name = 'plane'
bpy.ops.object.modifier_add(type='EDGE_SPLIT') if False else None
plane.scale = (1 / LEN,) * 3; bpy.ops.object.transform_apply(scale=True)
print('TRIS', sum(len(p.vertices) - 2 for p in plane.data.polygons))
bpy.ops.export_scene.gltf(filepath=out_glb, export_format='GLB', export_image_format='WEBP', export_image_quality=82, use_selection=True)
bpy.ops.wm.save_as_mainfile(filepath=out_glb.replace('.glb', '.blend'))

# ---------- check render ----------
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 1100, 620; sc.view_settings.view_transform = 'AgX'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.05, .08, .13, 1)
def area(loc, size, e, col):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = size; l.color = col; o = bpy.data.objects.new('a', l); o.location = loc
    o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
area((1.2, -1, 1.4), 1.2, 40, (.9, .95, 1)); area((-1.4, .9, .5), .8, 40, (1, .72, .42)); area((0, 0, -1.5), 2, 8, (.4, .7, .9))
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 50
for i, loc in enumerate([(1.15, -.95, .32), (-1.25, -.5, .25), (.75, 1.25, .5)]):
    cam.location = loc; cam.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = out_glb.replace('.glb', f'-{i}.png'); bpy.ops.render.render(write_still=True)
