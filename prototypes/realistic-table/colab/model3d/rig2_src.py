import bpy, numpy as np, os, math, json
from mathutils import Vector, kdtree

CFG = {
 "cat": dict(sh=(.121, .029), el=(.2125, -.120), wr=(.308, -.273), neck=.093, ear=((.09, .33), (.117, .42)), eye=(.066, .235), nose=.171, fur=1),
 "panda": dict(sh=(.118, .025), el=(.240, -.104), wr=(.338, -.254), neck=.110, ear=((.11, .34), (.145, .41)), eye=(.058, .256), nose=.19, fur=1),
 "alien": dict(sh=(.1175, -.021), el=(.231, -.160), wr=(.338, -.303), neck=.053, ear=((.13, .17), (.19, .20)), eye=(.08, .18), nose=.12, fur=0),
 "wizard": dict(sh=(.110, .024), el=(.220, -.096), wr=(.310, -.256), neck=.125, ear=None, eye=(.045, .19), nose=.16, fur=0),
 "robot": dict(sh=(.160, -.023), el=(.238, -.182), wr=(.323, -.310), neck=.041, ear=None, eye=(.05, .18), nose=.12, fur=0)}
N = os.environ["NAME"]; K = CFG[N]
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
UL = [(f, f.calc_center_median()) for f in bm.faces]
def paint(sel, src):
    n = 0; rgb = np.median([C[v] for v in C if src(v)], 0)
    for f, c in UL:
        if any(sel(c, C.get(v, rgb)) for v in f.verts):
            q = np.array([[l[uvl].uv.x * W, l[uvl].uv.y * H] for l in f.loops]); lo = np.maximum(q.min(0).astype(int) - 2, 0); hi = np.minimum(q.max(0).astype(int) + 3, [W, H]); px[lo[1]:hi[1], lo[0]:hi[0], :3] = rgb; n += 1
    print("repainted", n, rgb.round(2))
if N == "alien": paint(lambda c, k: abs(c.x) > .125 and K["wr"][1] + .035 < c.z < 0 and abs(c.x) < K["wr"][0] - .012 and k[2] > k[1] * 1.25 and k[0] > k[1] * 1.08, lambda v: .12 < abs(v.co.x) < .28 and v.co.z < 0 and C[v][2] < C[v][1] * 1.1)
if N == "wizard": paint(lambda c, k: c.y > .06 and c.z < .15 and abs(c.x) < .13 and k.min() > .22, lambda v: v.co.y > .06 and -.3 < v.co.z < 0 and C[v].min() < .3)
if N == "robot":
    m = px[..., :3]; gray = (m.max(-1) - m.min(-1) < .16) & (m.mean(-1) > .16); m[gray] = np.clip(m[gray] * np.array([1.08, .87, .60], np.float32), 0, 1)
    legs = [v for v in bm.verts if v.co.z < -.40 and v.co.y > .06]; bmesh.ops.delete(bm, geom=legs, context="VERTS")
img.pixels.foreach_set(px.ravel()); img.update(); img.pack()
C = {}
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
    J["sh" + sd] = cen(K["sh"][0] * sx, K["sh"][1]); J["el" + sd] = cen(K["el"][0] * sx, K["el"][1]); J["wr" + sd] = cen(K["wr"][0] * sx, K["wr"][1], .025)
    w = np.array(J["wr" + sd]); h = P[(P[:, 0] * sx > K["wr"][0] - (.05 if N == "wizard" else .075)) & (P[:, 2] < K["wr"][1] - .01)]; d = np.linalg.norm(h - w, axis=1).copy(); tips = []; q = .024 if N in ("wizard", "robot", "alien") else .03
    while len(tips) < 5 and d.max() > .055:
        i = d.argmax(); t = h[i]
        near = np.linalg.norm(h - t, axis=1)
        # a real tip is locally the farthest point; skip ridges between fingers
        if (np.linalg.norm(h[near < q] - w, axis=1) <= np.linalg.norm(t - w) + 1e-6).all(): tips.append(t)
        d[near < q] = 0
    if sd == "R":  # same fingers on both hands
        tips = [h[np.linalg.norm(h - np.array([-t.x, t.y, t.z]), axis=1).argmin()] for t in J["tipsL"]]
    th = min(tips, key=lambda t: abs(t[0])); rest = sorted([t for t in tips if t is not th], key=lambda t: t[1]); tips = [th] + rest
    J["tips" + sd] = [Vector(t) for t in tips]; print(sd, "wrist", w.round(3), len(tips), [t.round(3).tolist() for t in tips])
arm = bpy.data.armatures.new("rig"); rig = bpy.data.objects.new("rig", arm); bpy.context.scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode="EDIT"); eb = arm.edit_bones
def bone(n, a, b, p=None, dfm=True):
    e = eb.new(n); e.head = a; e.tail = b; e.use_deform = dfm; e.parent = eb[p] if p else None; return e
bone("hips", (0, 0, -.45), (0, 0, -.28)); bone("spine", (0, 0, -.28), (0, 0, -.10), "hips"); bone("chest", (0, .005, -.10), (0, .01, K["neck"] - .015), "spine")
bone("head", (0, .02, K["neck"]), (0, .0, K["neck"] + .24), "chest")
for sd, sx in (("L", 1), ("R", -1)):
    if K["ear"]: bone("ear" + sd, (K["ear"][0][0] * sx, .02, K["ear"][0][1]), (K["ear"][1][0] * sx, .02, K["ear"][1][1]), "head")
    bone("clav" + sd, (.03 * sx, .01, .0), J["sh" + sd], "chest"); bone("upper" + sd, J["sh" + sd], J["el" + sd], "clav" + sd); bone("lower" + sd, J["el" + sd], J["wr" + sd], "upper" + sd)
    t = J["tips" + sd]; mid = sum(t[1:], Vector()) / (len(t) - 1); w = J["wr" + sd]; bone("hand" + sd, w, w.lerp(mid, .45), "lower" + sd)
    for k, tip in enumerate(t):
        root = w.lerp(tip, .42 if k else .35); m = root.lerp(tip, .5); nm = ("thumb", "f1", "f2", "f3", "f4")[k]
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
handg = [gi[k] for k in gi if k.startswith("hand") or k[:2] in ("f1", "f2", "f3", "f4") or k.startswith("thumb")]
front = {sx: min((v.co for v in bm.verts if abs(v.co.x - K["eye"][0] * sx) < .012 and abs(v.co.z - K["eye"][1]) < .012), key=lambda c: c.y).copy() for sx in (1, -1)}
nose = min((v.co for v in bm.verts if abs(v.co.x) < .02 and abs(v.co.z - K["nose"]) < .025), key=lambda c: c.y).copy(); print("eyes", front, "nose", nose)
for v in bm.verts:
    if not v.link_loops: continue
    w = v[dl]; c = col(v); lum = float(c.mean()); sat = float(c.max() - c.min()); h = sum(w.get(gi[k], 0) for k in ("head", "earL", "earR") if k in gi); hd = sum(w.get(k, 0) for k in handg); f = 0
    if K["fur"] and h > .5 and v.co.z > K["neck"] - .03:
        f = 1.0
        for e in front.values(): f *= min(1, max(0, ((v.co - e).length - .030) / .016))
        f *= min(1, max(0, ((v.co - nose).length - .022) / .02)); f *= .5 if v.co.y < -.06 else 1
        if v.co.z > K["ear"][0][1]: f *= .4
        if N == "panda" and (sat > .2 or (abs(v.co.x) > .135 and .12 < v.co.z < .345) or (lum < .25 and v.co.z < .33 and v.co.y > -.05)): f = 0
        if N == "cat" and lum < .3: f = 0
    if K["fur"] and hd > .55: f = max(f, .35)
    if N == "wizard" and h > .4 and lum > .5 and sat < .16 and v.co.z < .24 and v.co.y < .10: f = .6
    fur[v.index] = f
bm.free(); at = me.attributes.new("_FUR", "FLOAT", "POINT"); at.data.foreach_set("value", fur); print("fur verts", int((fur > .05).sum()))

json.dump({k: [list(x) for x in v] if isinstance(v, list) else list(v) for k, v in J.items()}, open("/content/joints_" + N + ".json", "w"))
# test pose: seated, forearms forward, head turned
pb = rig.pose.bones
def rot(n, ax, deg):
    b = pb[n]; b.rotation_mode = "QUATERNION"; from mathutils import Quaternion
    b.matrix = b.matrix @ Quaternion(b.bone.matrix_local.to_3x3().inverted() @ Vector(ax), math.radians(deg)).to_matrix().to_4x4(); bpy.context.view_layer.update()
if os.environ.get("POSE") == "1":
    rot("head", (0, 0, 1), 25); rot("head", (1, 0, 0), 10)
    for sd, sx in (("L", 1), ("R", -1)):
        rot("upper" + sd, (0, 1, 0), 25 * sx); rot("upper" + sd, (1, 0, 0), -35); rot("lower" + sd, (1, 0, 0), -55); rot("hand" + sd, (1, 0, 0), 20)
        for f in ("f1", "f2", "f3", "f4"):
            if f + "a" + sd in pb: rot(f + "a" + sd, (1, 0, 0), 30); rot(f + "b" + sd, (1, 0, 0), 35)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=os.environ["DST"], export_format="GLB", export_skins=True, export_image_format="JPEG", export_jpeg_quality=88, export_current_frame=False, export_rest_position_armature=os.environ.get("POSE") != "1", export_animations=False, export_attributes=True)
print("saved", os.path.getsize(os.environ["DST"]) / 1e6)
if os.environ.get("POSE") == "1":
    for m in ob.modifiers: pass
    bpy.context.view_layer.objects.active = ob; bpy.ops.object.select_all(action="DESELECT"); ob.select_set(True); bpy.ops.object.convert(target="MESH"); bpy.data.objects.remove(rig)
    bpy.ops.export_scene.gltf(filepath="/content/posed.glb", export_format="GLB", export_animations=False)
