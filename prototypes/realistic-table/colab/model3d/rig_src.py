import bpy, numpy as np, os, math, json
from mathutils import Vector, kdtree
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.environ["GLB"], merge_vertices=True)
ob = [o for o in bpy.data.objects if o.type == "MESH"][0]
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM"); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
import bmesh
bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
# colour of every vertex, read from the base colour texture
img = max((i for i in bpy.data.images if i.size[0] > 0 and i.colorspace_settings.name == "sRGB"), key=lambda i: i.size[0])
W, H = img.size; px = np.empty(W * H * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(H, W, 4)
uvl = bm.loops.layers.uv.active
def col(v):
    u = v.link_loops[0][uvl].uv; return px[min(H - 1, int(u.y % 1 * H)), min(W - 1, int(u.x % 1 * W)), :3]
C = {v: col(v) for v in bm.verts if v.link_loops}
bright = lambda v: v in C and C[v][2] > .66
print("image", img.name, W, H, "hoodie", np.median([C[v] for v in C if abs(v.co.x) < .1 and -.2 < v.co.z < -.05 and v.co.y < 0], 0).round(2))
# hood patch: repaint the texels in hoodie colour
hood = np.median([C[v] for v in C if abs(v.co.x) < .1 and -.2 < v.co.z < -.1 and v.co.y > .05], 0); n = 0
for f in bm.faces:
    c = f.calc_center_median()
    if c.y > .085 and abs(c.x) < .075 and -.06 < c.z < .066:
        q = np.array([[l[uvl].uv.x * W, l[uvl].uv.y * H] for l in f.loops]); lo = np.maximum(q.min(0).astype(int) - 2, 0); hi = np.minimum(q.max(0).astype(int) + 3, [W, H]); px[lo[1]:hi[1], lo[0]:hi[0], :3] = hood; n += 1
img.pixels.foreach_set(px.ravel()); img.update(); img.pack(); print("repainted", n)
# the tail sits behind the chair: drop it, grown by two rings so that no scrap stays
co = np.array([v.co for v in bm.verts])
def back(z):
    m = (np.abs(co[:, 2] - z) < .02) & (np.abs(co[:, 0]) > .085) & (np.abs(co[:, 0]) < .125) & (co[:, 1] > 0); return co[m, 1].max() if m.any() else .06
prof = {round(z, 2): back(z) for z in np.arange(-.52, -.14, .01)}; print("back", {k: round(float(v), 3) for k, v in list(prof.items())[::6]})
tail = {v for v in bm.verts if v.co.z < -.16 and abs(v.co.x) < .12 and v.co.y > prof.get(round(v.co.z, 2), .06) + .022}
print("tail", len(tail)); bmesh.ops.delete(bm, geom=list(tail), context="VERTS")
comps = []; seen = set()
for v in bm.verts:
    if v in seen: continue
    st = [v]; seen.add(v); c = []
    while st:
        a = st.pop(); c.append(a)
        for e in a.link_edges:
            b = e.other_vert(a)
            if b not in seen: seen.add(b); st.append(b)
    comps.append(c)
comps.sort(key=len, reverse=True); print("components", [len(c) for c in comps[:8]])
small = [v for c in comps[1:] if len(c) < 200 for v in c]; bmesh.ops.delete(bm, geom=small, context="VERTS")
bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=400)
bm.to_mesh(ob.data); bm.free(); ob.data.update()
P = np.array([v.co for v in ob.data.vertices]); print("verts", len(P), "lo", P.min(0).round(3), "hi", P.max(0).round(3))
def cen(x, z, r=.03):
    m = np.hypot(P[:, 0] - x, P[:, 2] - z) < r; q = P[m]; return Vector((x, (q[:, 1].min() + q[:, 1].max()) / 2, z))
J = {}
for sd, sx in (("L", 1), ("R", -1)):
    J["sh" + sd] = cen(.118 * sx, -.02); J["el" + sd] = cen(.226 * sx, -.150); J["wr" + sd] = cen(.300 * sx, -.268, .025)
    h = P[(P[:, 0] * sx > .235) & (P[:, 2] < -.275)]; w = np.array(J["wr" + sd]); tips = []; d = np.linalg.norm(h - w, axis=1).copy()
    for k in range(4):
        i = d.argmax(); tips.append(h[i]); d[np.linalg.norm(h - h[i], axis=1) < .034] = 0
    tips.sort(key=lambda t: abs(t[0])); J["tips" + sd] = [Vector(t) for t in tips]; print(sd, "wrist", w.round(3), "tips", [t.round(3).tolist() for t in tips])
arm = bpy.data.armatures.new("rig"); rig = bpy.data.objects.new("rig", arm); bpy.context.scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode="EDIT"); eb = arm.edit_bones
def bone(n, a, b, p=None, dfm=True):
    e = eb.new(n); e.head = a; e.tail = b; e.use_deform = dfm; e.parent = eb[p] if p else None; return e
bone("hips", (0, 0, -.45), (0, 0, -.28)); bone("spine", (0, 0, -.28), (0, 0, -.10), "hips"); bone("chest", (0, .005, -.10), (0, .01, .045), "spine")
bone("head", (0, .02, .06), (0, .0, .30), "chest")
for sd, sx in (("L", 1), ("R", -1)):
    bone("ear" + sd, (.075 * sx, .02, .30), (.13 * sx, .02, .43), "head")
    bone("clav" + sd, (.03 * sx, .01, .0), J["sh" + sd], "chest"); bone("upper" + sd, J["sh" + sd], J["el" + sd], "clav" + sd); bone("lower" + sd, J["el" + sd], J["wr" + sd], "upper" + sd)
    t = J["tips" + sd]; mid = (t[1] + t[2] + t[3]) / 3; w = J["wr" + sd]; bone("hand" + sd, w, w.lerp(mid, .45), "lower" + sd)
    for k, tip in enumerate(t):
        root = w.lerp(tip, .42 if k else .35); m = root.lerp(tip, .5); nm = ("thumb", "f1", "f2", "f3")[k]
        bone(f"{nm}a{sd}", root, m, "hand" + sd); bone(f"{nm}b{sd}", m, tip, f"{nm}a{sd}")
bpy.ops.object.mode_set(mode="OBJECT"); bpy.ops.object.select_all(action="DESELECT"); ob.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active = rig
bpy.ops.object.parent_set(type="ARMATURE_AUTO")
un = [v.index for v in ob.data.vertices if not v.groups]; print("unweighted", len(un))
if un:
    kd = kdtree.KDTree(len(P)); good = [v for v in ob.data.vertices if v.groups]; [kd.insert(v.co, v.index) for v in good]; kd.balance()
    for i in un:
        _, j, _ = kd.find(ob.data.vertices[i].co)
        for gg in ob.data.vertices[j].groups: ob.vertex_groups[gg.group].add([i], gg.weight, "REPLACE")
# rigid head: everything above the collar line that is not hoodie follows the head only
names = {g.index: g.name for g in ob.vertex_groups}
bpy.ops.object.select_all(action="DESELECT"); ob.select_set(True); bpy.context.view_layer.objects.active = ob
bpy.ops.object.mode_set(mode="WEIGHT_PAINT"); bpy.ops.object.vertex_group_limit_total(limit=4); bpy.ops.object.vertex_group_normalize_all(lock_active=False); bpy.ops.object.mode_set(mode="OBJECT")
# where fur grows: 0..1 per vertex, exported as _FUR
me = ob.data; bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); uvl = bm.loops.layers.uv.active; dl = bm.verts.layers.deform.active
gi = {g.name: g.index for g in ob.vertex_groups}; fur = np.zeros(len(me.vertices), np.float32)
handg = [gi[k] for k in gi if k.startswith("hand") or k[:2] in ("f1", "f2", "f3") or k.startswith("thumb")]
front = {sx: min((v.co for v in bm.verts if abs(v.co.x - .056 * sx) < .008 and abs(v.co.z - .183) < .008), key=lambda c: c.y).copy() for sx in (1, -1)}
nose = min((v.co for v in bm.verts if abs(v.co.x) < .02 and .08 < v.co.z < .13), key=lambda c: c.y).copy(); print("eyes", front, "nose", nose)
for v in bm.verts:
    if not v.link_loops: continue
    w = v[dl]; c = col(v); lum = float(c.mean()); sat = float(c.max() - c.min()); h = w.get(gi["head"], 0) + w.get(gi["earL"], 0) + w.get(gi["earR"], 0); hd = sum(w.get(k, 0) for k in handg); f = 0
    if h > .5 and v.co.z > .02:
        f = 1.0
        for e in front.values(): f *= min(1, max(0, ((v.co - e).length - .036) / .016))
        f *= min(1, max(0, ((v.co - nose).length - .034) / .02)); f *= .45 if v.co.y < -.06 else 1
        if v.co.z > .31: f *= .3
        if lum < .2: f *= .3
    if hd > .55: f = max(f, .35 if lum > .25 else 0)
    fur[v.index] = f
bm.free(); at = me.attributes.new("_FUR", "FLOAT", "POINT"); at.data.foreach_set("value", fur); print("fur verts", int((fur > .05).sum()))
bpy.ops.wm.save_as_mainfile(filepath="/content/fox_rig.blend")
json.dump({k: [list(x) for x in v] if isinstance(v, list) else list(v) for k, v in J.items()}, open("/content/fox_joints.json", "w"))
# test pose: seated, forearms forward, head turned
pb = rig.pose.bones
def rot(n, ax, deg):
    b = pb[n]; b.rotation_mode = "QUATERNION"; from mathutils import Quaternion
    b.matrix = b.matrix @ Quaternion(b.bone.matrix_local.to_3x3().inverted() @ Vector(ax), math.radians(deg)).to_matrix().to_4x4(); bpy.context.view_layer.update()
if os.environ.get("POSE") == "1":
    rot("head", (0, 0, 1), 25); rot("head", (1, 0, 0), 10)
    for sd, sx in (("L", 1), ("R", -1)):
        rot("upper" + sd, (0, 1, 0), 25 * sx); rot("upper" + sd, (1, 0, 0), -35); rot("lower" + sd, (1, 0, 0), -55); rot("hand" + sd, (1, 0, 0), 20)
        for f in ("f1", "f2", "f3"): rot(f + "a" + sd, (1, 0, 0), 30); rot(f + "b" + sd, (1, 0, 0), 35)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=os.environ["DST"], export_format="GLB", export_skins=True, export_image_format="JPEG", export_jpeg_quality=88, export_current_frame=False, export_rest_position_armature=os.environ.get("POSE") != "1", export_animations=False, export_attributes=True)
print("saved", os.path.getsize(os.environ["DST"]) / 1e6)
if os.environ.get("POSE") == "1":
    for m in ob.modifiers: pass
    bpy.context.view_layer.objects.active = ob; bpy.ops.object.select_all(action="DESELECT"); ob.select_set(True); bpy.ops.object.convert(target="MESH"); bpy.data.objects.remove(rig)
    bpy.ops.export_scene.gltf(filepath="/content/posed.glb", export_format="GLB", export_animations=False)
