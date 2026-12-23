import bpy, math, os
from mathutils import Vector
G = os.environ["GLB"]; OUT = os.environ.get("OUT", "/content/view"); RES = int(os.environ.get("VRES", 640))
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=G)
ms = [o for o in bpy.data.objects if o.type == "MESH"]
for m in ms: print(m.name, "verts", len(m.data.vertices), "tris", sum(len(p.vertices) - 2 for p in m.data.polygons), "dims", [round(x, 3) for x in m.dimensions])
lo = Vector((9, 9, 9)); hi = -lo
for m in ms:
    for c in m.bound_box:
        w = m.matrix_world @ Vector(c); lo = Vector(map(min, lo, w)); hi = Vector(map(max, hi, w))
c = (lo + hi) / 2; size = max(hi - lo); print("bounds", [round(x, 3) for x in lo], [round(x, 3) for x in hi])
s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.samples = 48; s.cycles.use_denoising = True
p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "CUDA"; p.get_devices(); [setattr(d, "use", True) for d in p.devices]; s.cycles.device = "GPU"
s.render.resolution_x = s.render.resolution_y = RES; s.view_settings.view_transform = "AgX"
w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.35, .37, .4, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .6
def area(loc, e, sz, col=(1, 1, 1)):
    l = bpy.data.lights.new("a", "AREA"); l.energy = e; l.size = sz; l.color = col; o = bpy.data.objects.new("a", l); s.collection.objects.link(o); o.location = c + Vector(loc) * size; o.rotation_euler = (c - o.location).to_track_quat("-Z", "Y").to_euler()
area((-1, -1.4, 1.2), 60 * size**2, 1, (1, .9, .78)); area((1.4, -.8, .4), 25 * size**2, 1); area((.6, 1.6, 1.2), 60 * size**2, .8, (.75, .85, 1))
cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); s.collection.objects.link(co); s.camera = co; cam.lens = 70
def shot(n, ang, el, d, tgt):
    v = Vector((math.sin(ang) * math.cos(el), -math.cos(ang) * math.cos(el), math.sin(el))); co.location = tgt + v * d * size; co.rotation_euler = (tgt - co.location).to_track_quat("-Z", "Y").to_euler(); s.render.filepath = f"{OUT}_{n}.png"; bpy.ops.render.render(write_still=True)
R = math.radians; H = Vector((c.x, c.y, hi.z - .25 * (hi.z - lo.z)))
for n, a in (("0front", 0), ("1three", 40), ("2side", 120), ("3back", 180)): shot(n, R(a), R(8), 2.5, c)
shot("4face", R(20), R(3), 1.15, H); shot("5hand", R(-35), R(35), 1.0, Vector((lo.x + .12 * size, c.y, lo.z + .18 * size)))
import subprocess
subprocess.run(f"ffmpeg -y -v error -pattern_type glob -i '{OUT}_*.png' -vf tile=3x2 -frames:v 1 -q:v 3 {OUT}.jpg", shell=True)
