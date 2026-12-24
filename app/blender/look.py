"""Quick studio renders of the aircraft: look.py plane.blend out_prefix index"""
import bpy, sys, math
from mathutils import Vector
blend, out, idx = sys.argv[-3:]; bpy.ops.wm.open_mainfile(filepath=blend); sc = bpy.context.scene
for m in bpy.data.materials:                                                     # show the baked shadows too
    if not m.use_nodes or 'Principled BSDF' not in m.node_tree.nodes: continue
    p = m.node_tree.nodes['Principled BSDF']; p.inputs['Coat Weight'].default_value = .6; p.inputs['Coat Roughness'].default_value = .06
w = bpy.data.worlds.new('sky'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.035, .06, .10, 1)
def area(p, sx, sy, e, c):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y, l.energy, l.color = sx, sy, e, c; o = bpy.data.objects.new('a', l); o.location = p; o.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
area((.4, -.2, 1.5), 2.6, .5, 26, (1, .97, .93)); area((1.8, -1.2, .3), .8, 1.6, 22, (.75, .87, 1)); area((-1.6, 1.2, .35), 1.2, .6, 40, (1, .66, .36)); area((0, 0, -1.4), 2.5, 2.5, 7, (.2, .55, .8))
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 62; cam.data.clip_start = .01
views = [((1.35, -.82, .24), (0, -.02, 0)), ((-.42, -1.05, .12), (-.02, -.3, 0)), ((.95, 1.25, .62), (0, .06, .02)), ((.42, -.62, -.02), (.12, -.2, -.03))]
loc, at = views[int(idx)]; cam.location = loc; cam.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = 32; sc.cycles.use_denoising = True; r.resolution_x, r.resolution_y = 1000, 560; r.threads_mode = 'FIXED'; r.threads = 1; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
r.filepath = f'{out}{idx}.png'; bpy.ops.render.render(write_still=True)
