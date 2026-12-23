"""The cargo sequence for "How it works": one box, its measurements, the full pallet, the flight, the delivery at dawn.
   Every frame is computed from its number, so ranges can be rendered in parallel: cargo.py out_dir start end step [res samples threads]"""
import bpy, bmesh, math, random, sys
from mathutils import Vector
out, a, b, step, res, samples, threads = sys.argv[-7], *map(int, sys.argv[-6:])
N = 96
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection

def lerp(x, y, t): return x + (y - x) * t
def ss(e0, e1, x):
    t = min(1, max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t)
def mixc(c1, c2, t): return tuple(lerp(p, q, t) for p, q in zip(c1, c2))

def pbr(name, color, rough=.6, metal=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal; return m
def emis(name, color, k):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial'); e.inputs[0].default_value = (*color, 1); e.inputs[1].default_value = k
    nt.links.new(e.outputs[0], o.inputs[0]); return m, e
def noisy(m, scale, c1, c2, stretch=(1, 1, 1), bump=0):
    nt = m.node_tree; p = nt.nodes['Principled BSDF']; tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 6; r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].color = (*c1, 1); r.color_ramp.elements[1].color = (*c2, 1); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7
    nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs[0]); nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], p.inputs['Base Color'])
    if bump:
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .01; nt.links.new(n.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], p.inputs['Normal'])
    return m

CARD = [noisy(pbr(f'card{i}', (1, 1, 1), .78), 7, c1, c2, (1, 1, 9), .12) for i, (c1, c2) in enumerate([((.34, .2, .105), (.46, .285, .155)), ((.27, .155, .08), (.385, .23, .12)), ((.42, .27, .15), (.54, .355, .205))])]
TAPE = pbr('tape', (.03, .5, .41), .55); LABEL = pbr('label', (.86, .88, .88), .5); INK = pbr('ink', (.02, .03, .04), .6)
METAL = noisy(pbr('metal', (.6, .63, .67), .3, .95), 3, (.42, .45, .49), (.68, .71, .75), (1, 12, 1)); FLOOR = noisy(pbr('floor', (.02, .024, .032), .34), 1.4, (.010, .013, .019), (.026, .031, .042), bump=.05)
STRAP = pbr('strap', (.03, .034, .04), .5)

def box(name, size, m, loc=(0, 0, 0), bevel=0, parent=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect='EDGES', profile=.6)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new(name, me); col.objects.link(o); o.location = loc; o.parent = parent; return o

def carton(i, size, seed, side=False):
    r = random.Random(seed); w, d, h = size; o = box(f'carton{i}', (w, d, h), CARD[r.randrange(3)], bevel=.012)
    t = .07; e = .004
    box('t1', (t, d + e, h * .34), TAPE, (0, 0, h * .33 - e), parent=o); box('t2', (t, d * .999, e), TAPE, (0, 0, h / 2 + e / 2), parent=o)
    # shipping label on the camera side
    lx = r.choice((-1, 1)) * w * .24; box('lb', (w * .3, e, h * .3), LABEL, (lx, -d / 2 - e / 2, -h * .12), parent=o)
    for k in range(6): box('br', (.006 + .005 * r.random(), e, h * .11), INK, (lx - w * .11 + k * w * .042, -d / 2 - e, -h * .18), parent=o)
    box('ln', (w * .2, e, h * .025), INK, (lx - w * .03, -d / 2 - e, -h * .03), parent=o)
    if side:                                      # same label on the end that faces the camera later on
        sy = r.choice((-1, 1)) * d * .22; box('lb', (e, d * .3, h * .3), LABEL, (w / 2 + e / 2, sy, -h * .1), parent=o)
        for k in range(5): box('br', (e, .006 + .005 * r.random(), h * .11), INK, (w / 2 + e, sy - d * .09 + k * d * .045, -h * .16), parent=o)
    return o

box('floor', (80, 80, .1), FLOOR, (0, 0, -.05))
rig = bpy.data.objects.new('rig', None); col.objects.link(rig)          # everything that flies
pal = box('pallet', (3.3, 2.5, .05), METAL, (0, 0, .045), bevel=.012, parent=rig)
for sx in (-1, 1): box('rail', (.07, 2.5, .035), METAL, (sx * 1.6, 0, .085), bevel=.008, parent=rig)
for sy in (-1, 1): box('rail', (3.3, .07, .035), METAL, (0, sy * 1.2, .085), bevel=.008, parent=rig)

# cartons: (centre x, centre y, w, d) per layer
layers = [(.66, [(-1.14, -.76, .74, .72), (0, -.76, 1.1, .72), (1.12, -.76, .76, .72), (-.95, .0, 1.12, .7), (.0, .0, .62, .7), (.94, .0, 1.12, .7), (-1.14, .76, .74, .72), (0, .76, 1.3, .72), (1.12, .76, .76, .72)]),
          (.58, [(-.95, -.74, 1.12, .7), (0, -.74, .64, .7), (.94, -.74, 1.1, .7), (-1.12, .0, .74, .68), (0, .0, 1.3, .68), (1.1, .0, .74, .68), (-.8, .74, 1.4, .7), (.72, .74, 1.4, .7)]),
          (.5, [(-1.02, -.7, .9, .66), (-.1, -.7, .8, .66), (.86, -.7, .98, .66), (-.72, .04, 1.4, .68), (.78, .04, 1.3, .68), (-.4, .74, .9, .6), (.6, .74, .9, .6)])]
cartons = []; z = .075
for L, (h, cells) in enumerate(layers):
    for j, (x, y, w, d) in enumerate(cells):
        rnd = random.Random(L * 100 + j); o = carton(f'{L}{j}', (w - .03, d - .03, h - .008), L * 31 + j * 7 + 3, x > .5); o.parent = rig
        cartons.append(dict(o=o, home=Vector((x + rnd.uniform(-.012, .012), y + rnd.uniform(-.012, .012), z + h / 2)), rot=rnd.uniform(-.018, .018), layer=L, seed=rnd, hero=(L == 0 and j == 1), size=(w, d, h)))
    z += h
order = [c for c in cartons if not c['hero']]
for k, c in enumerate(order):
    c['t'] = k / (len(order) - 1); r = c['seed']; ang = r.uniform(0, 6.28); c['from'] = Vector((math.cos(ang) * r.uniform(1.5, 3), math.sin(ang) * r.uniform(1.5, 3), r.uniform(4.2, 6.2))); c['spin'] = [r.uniform(-1.6, 1.6) for _ in range(3)]
hero = next(c for c in cartons if c['hero']); H = hero['size']; TOP = z

# measuring frame around the first carton
teal, teal_e = emis('measure', (.09, .82, .68), 0)
g = .10; hx, hy, hz = H[0] / 2 + g, H[1] / 2 + g, H[2] + g
edges = []
def rod(p, q, r=.007, m=None):
    v = Vector(q) - Vector(p); bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=8, radius1=r, radius2=r, depth=1); me = bpy.data.meshes.new('rod'); 
    for vv in bm.verts: vv.co.z += .5
    bm.to_mesh(me); bm.free(); me.materials.append(m or teal); o = bpy.data.objects.new('rod', me); col.objects.link(o); o.location = p; o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler(); o['len'] = v.length; return o
base = Vector((hero['home'].x, hero['home'].y, .075))
C = lambda sx, sy, k: base + Vector((sx * hx, sy * hy, hz * k + .005))
for t0, p, q in [(0, C(-1, -1, 0), C(1, -1, 0)), (.0, C(-1, 1, 0), C(1, 1, 0)), (.3, C(1, -1, 0), C(1, 1, 0)), (.3, C(-1, -1, 0), C(-1, 1, 0)), (.55, C(-1, -1, 0), C(-1, -1, 1)), (.55, C(1, -1, 0), C(1, -1, 1)), (.55, C(1, 1, 0), C(1, 1, 1)), (.55, C(-1, 1, 0), C(-1, 1, 1)),
                 (.8, C(-1, -1, 1), C(1, -1, 1)), (.8, C(-1, 1, 1), C(1, 1, 1)), (.8, C(1, -1, 1), C(1, 1, 1)), (.8, C(-1, -1, 1), C(-1, 1, 1))]:
    edges.append((t0, rod(p, q)))

# straps over the finished pallet
straps = []
for x in (-.82, .02, .84):
    y = 1.17; pts = [((x, -y, .08), (x, -y, TOP + .02)), ((x, -y, TOP + .02), (x, y, TOP + .02)), ((x, y, TOP + .02), (x, y, .08))]
    for k, (p, q) in enumerate(pts): o = rod(p, q, .02, STRAP); o.parent = rig; straps.append((k, o))

# air streaming past during the flight
streak_m, streak_e = emis('streak', (.16, .72, .78), 0); streaks = []
rs = random.Random(5)
for i in range(150):
    ang = rs.uniform(0, 6.28); rad = rs.uniform(2.6, 7.5); o = rod((0, 0, 0), (0, rs.uniform(1.2, 6), 0), rs.uniform(.0012, .0045), streak_m)
    o['x'], o['z'], o['ph'], o['sp'] = math.cos(ang) * rad, 2.6 + math.sin(ang) * rad * .75, rs.uniform(0, 26), rs.uniform(1.1, 1.9); streaks.append(o)

def light(kind, name, **k):
    l = bpy.data.lights.new(name, kind); o = bpy.data.objects.new(name, l); col.objects.link(o)
    for kk, v in k.items(): setattr(l, kk, v)
    return o
def aim(o, p, t): o.location = p; o.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
key = light('SPOT', 'key', spot_size=.62, spot_blend=.55, shadow_soft_size=.35); aim(key, (1.4, -2.6, 9), (0, -.1, .2))
rim = light('AREA', 'rim', shape='RECTANGLE', size=5, size_y=1.6); aim(rim, (-4.5, 5, 4.2), (0, 0, 1))
fill = light('AREA', 'fill', size=5); aim(fill, (4.5, -5.5, 3), (0, 0, .8))
sun = light('AREA', 'sun', shape='RECTANGLE', size=7, size_y=2.4); aim(sun, (7, 4.6, 2.3), (0, 0, .9))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); col.objects.link(cam); sc.camera = cam; cam.data.lens = 58
#      frame, orbit°, distance, height, target z
KEYS = [(0, -24, 4.3, 1.5, .42), (14, -14, 4.0, 1.75, .4), (32, 18, 4.3, 2.1, .45), (54, 38, 8.3, 3.2, .95), (64, 46, 8.8, 1.5, 2.3), (78, 58, 8.8, 1.9, 2.6), (90, 66, 8.6, 2.7, 1.05), (95, 69, 8.5, 2.8, 1.0)]
def cam_at(f):
    for k0, k1 in zip(KEYS, KEYS[1:]):
        if f <= k1[0]:
            t = ss(k0[0], k1[0], f) * .55 + (f - k0[0]) / (k1[0] - k0[0]) * .45; return [lerp(p, q, t) for p, q in zip(k0[1:], k1[1:])]
    return KEYS[-1][1:]

def pose(f):
    fly = ss(56, 66, f) - ss(79, 89, f); dawn = ss(77, 90, f)
    rig.location = (0, 0, 1.75 * fly); rig.rotation_euler = (.05 * fly * math.sin(f * .21), .07 * fly * math.sin(f * .16 + .6), .05 * fly * math.sin(f * .1))
    # first carton settles, then the rest arrive
    d0 = 1 - ss(0, 9, f); hero['o'].location = hero['home'] + Vector((0, 0, 1.15 * d0)); hero['o'].rotation_euler = (d0 * .35, d0 * -.25, hero['rot'] + d0 * .9)
    for c in order:
        t = ss(33 + c['t'] * 13, 41 + c['t'] * 13, f); u = 1 - t; hide = f < 33 + c['t'] * 13
        c['o'].location = c['home'] + c['from'] * u; c['o'].rotation_euler = (c['spin'][0] * u, c['spin'][1] * u, c['rot'] + c['spin'][2] * u)
        c['o'].hide_render = hide
        for ch in c['o'].children: ch.hide_render = hide
        if c['layer'] == 2:                       # delivery: the top row is handed out
            g = ss(86 + c['t'] * 2, 95, f); out_v = Vector((c['home'].x * .55, -1.0 - abs(c['home'].x) * .2, 0)); c['o'].location += Vector((out_v.x * g, out_v.y * g * .55, .55 * math.sin(g * math.pi * .55)))
    m = ss(13, 27, f)
    for t0, o in edges:
        k = min(1, max(0, (m - t0 * .8) / .2)); o.scale = (1, 1, max(1e-4, o['len'] * k)); o.hide_render = k <= 0 or f > 36
    teal_e.inputs[1].default_value = 9 * (1 - ss(30, 36, f))
    for k, o in straps:
        t = min(1, max(0, (ss(50, 57, f) - k / 3) * 3)) * (1 if f < 84 else 1 - ss(84, 86, f)); o.scale = (1, 1, max(1e-4, o['len'] * t)); o.hide_render = t <= 0
    s = fly; streak_e.inputs[1].default_value = 6 * s
    for o in streaks: o.location = (o['x'], 13 - ((f * o['sp'] + o['ph']) % 26), o['z']); o.hide_render = s < .02
    key.data.energy = lerp(1500, 2600, ss(34, 54, f)) * (1 - .25 * fly) * (1 - .7 * dawn); key.data.color = mixc((.82, .95, 1), (1, .8, .6), dawn)
    rim.data.energy = lerp(260, 620, ss(34, 54, f)) * (1 - .5 * dawn); rim.data.color = (.35, .78, .92)
    fill.data.energy = lerp(70, 330, ss(34, 54, f)) * (1 + .7 * fly) * (1 - .45 * dawn); fill.data.color = mixc((.55, .75, 1), (.6, .62, .9), dawn)
    sun.data.energy = 2300 * dawn; sun.data.color = (1, .56, .24)
    bg.inputs[0].default_value = (*mixc((.0016, .0024, .0045), (.006, .0045, .005), dawn), 1)
    orb, dist, hgt, tz = cam_at(f); ang = math.radians(-90 + orb); aim(cam, (math.cos(ang) * dist, math.sin(ang) * dist, hgt), (hero['home'].x * (1 - ss(34, 54, f)), hero['home'].y * (1 - ss(34, 54, f)), tz))

r = sc.render; r.engine = 'CYCLES'; r.resolution_x = r.resolution_y = res; r.threads_mode = 'FIXED'; r.threads = threads; r.image_settings.file_format = 'PNG'
cy = sc.cycles; cy.samples = samples; cy.use_denoising = True; cy.max_bounces = 5; cy.diffuse_bounces = 2; cy.glossy_bounces = 3; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .04
r.use_persistent_data = True; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
import time
for f in range(a, b, step):
    t = time.time(); pose(f); r.filepath = f'{out}/{f:03d}.png'; bpy.ops.render.render(write_still=True); print('FRAME', f, round(time.time() - t, 1), flush=True)
