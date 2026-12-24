# Skeleton, blink, roughness and a seated pose for the player. Needs /content/man.blend from man_src.py
import bpy, bmesh, numpy as np, math, os, json
from mathutils import Vector, Quaternion, Matrix
WHO = os.environ.get("WHO", "man")
CF = {"man": dict(top=38, eyes=((736, 766), (1076, 764)), k=1.0, sh=(432, 455), el=(282, 700), wr=(150, 948), zn=318, brow=((842, 706), (968, 706), (736, 700), (1076, 700)), mouth=((764, 1126), (1044, 1126)), cheek=((700, 1010), (1108, 1010))),
 "lady": dict(top=33, eyes=((688, 1050), (1137, 1050)), k=1.32, sh=(436, 462), el=(278, 715), wr=(147, 959), zn=313, brow=((799, 959), (997, 959), (677, 919), (1160, 919)), mouth=((730, 1536), (1095, 1536)), cheek=((600, 1370), (1220, 1370)))}[WHO]
KK = CF["k"]
bpy.ops.wm.open_mainfile(filepath="/content/man.blend"); F = np.load("/content/man_fit.npz"); hd, bd = bpy.data.objects["man_head"], bpy.data.objects["man_body"]
SC, OX = {"man": (1.135, Vector((0, 1.0, .898))), "lady": (.945, Vector((0, .985, .892)))}[WHO]
PX = lambda x, y: ((626 - x) * UN, TOP - (y - CF['top']) * UN)     # body photo pixel -> |x|, z
Pb = np.array([v.co for v in bd.data.vertices]); UN = np.ptp(Pb[:, 0]) / {'man': 1210, 'lady': 1176}[WHO]; TOP = max(v.co.z for v in hd.data.vertices); print('unit', UN, 'top', TOP); Ph = np.array([v.co for v in hd.data.vertices])
def cen(x, z, r=.025): q = Pb[np.hypot(Pb[:, 0] - x, Pb[:, 2] - z) < r]; return Vector((x, (q[:, 1].min() + q[:, 1].max()) / 2, z))
# ---- blink shape key, in the space of the head photo
f, D, cx, cy, pt = F["ph"]; Q = ((Ph - F["t"]) @ F["R"]) / F["s"]; c, s = math.cos(pt), math.sin(pt); yy = Q[:, 1] * c - Q[:, 2] * s; zz = Q[:, 1] * s + Q[:, 2] * c; U = cx + f * Q[:, 0] / (yy + D); V = cy - f * zz / (yy + D); mpp = (yy + D) / f * F["s"]
N = np.array([v.normal for v in hd.data.vertices]); fr = (N[:, 1] < .2) & (Ph[:, 1] < np.median(Ph[:, 1]) - .02); hd.shape_key_add(name="Basis"); k = hd.shape_key_add(name="blink"); new = Ph.copy(); eyes = []
for ex, ey in CF['eyes']:
    du = (U - ex) / (82 * KK if WHO == 'man' else 112); w = np.clip(1 - du ** 2, 0, 1); dv = V - ey; low = 21 * KK * w; top = -25 * KK * w * (1 if WHO == 'man' else 1.25); hi = top - 62 * KK * (1 if WHO == 'man' else .7); m = fr & (np.abs(du) < 1) & (dv > hi) & (dv < low + 1); a = np.where(dv < top, hi + (dv - hi) / np.maximum(top - hi, 1) * (low - hi), low); d = np.where(m, a - dv, 0)
    new[:, 2] -= d * mpp; new[:, 1] -= np.where(m, .0016 * w * np.clip(d / 40, 0, 1), 0); eyes.append((m & (dv > top - 1) & (dv < low + 1), ex, ey)); print("eye verts", int(m.sum()), int(eyes[-1][0].sum()))
k.data.foreach_set("co", new.astype(np.float32).ravel())
def morph(name, pts):
    sk = hd.shape_key_add(name=name); co = Ph.copy()
    for x0, y0, dx, dy, dd, sg in pts: g = np.exp(-(((U - x0) / sg) ** 2 + ((V - y0) / (sg * .8)) ** 2)) * fr; co[:, 0] += g * dx * mpp; co[:, 2] -= g * dy * mpp; co[:, 1] += g * dd
    sk.data.foreach_set("co", co.astype(np.float32).ravel()); sk.value = 0
(m0, m1), (c0, c1), (b0, b1, b2, b3) = CF["mouth"], CF["cheek"], CF["brow"]; mc = (m0[0] + m1[0]) / 2; q = lambda pts: [(x, y, dx * KK, dy * KK, dd, sg * KK) for (x, y), dx, dy, dd, sg in pts]
soft = 1 if WHO == "man" else .8
morph("smile", q([(m0, -15 * soft, -17 * soft, .0012, 62), (m1, 15 * soft, -17 * soft, .0012, 62), (c0, -3, -10, -.0016, 85), (c1, 3, -10, -.0016, 85)]))
morph("frown", q([(b0, 9, 12, -.0008, 52), (b1, -9, 12, -.0008, 52), (b2, 0, 6, 0, 70), (b3, 0, 6, 0, 70), (m0, 4, 9, 0, 55), (m1, -4, 9, 0, 55)]))
morph("browUp", q([(b2, 0, -17, 0, 78), (b3, 0, -17, 0, 78), ((mc, b2[1] - 140 * KK), 0, -6, 0, 160)]))
morph("talk", q([((mc, m0[1] + 34 * KK), 0, 15, .0006, 58), ((mc, m0[1] + 90 * KK), 0, 13, 0, 95), ((mc, m0[1] - 16 * KK), 0, -4, 0, 40), (m0, 7, 2, 0, 40), (m1, -7, 2, 0, 40)]))
# ---- roughness painted per vertex colour class into small textures
def tri_uv(o): me = o.data; me.calc_loop_triangles(); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); return np.array([t.vertices[:] for t in me.loop_triangles]), uv.reshape(-1, 2)[np.array([t.loops[:] for t in me.loop_triangles])]
def fill(a, uv, val):
    H = a.shape[0]
    for t in uv * H:
        x0, y0 = np.floor(t.min(0)).astype(int) - 1; x1, y1 = np.ceil(t.max(0)).astype(int) + 1; a[max(0, y0):y1 + 1, max(0, x0):x1 + 1] = val
from scipy.ndimage import gaussian_filter
def base(o): return [n.image for n in o.data.materials[0].node_tree.nodes if n.type == "TEX_IMAGE" and n.image.colorspace_settings.name == "sRGB"][0]
def pix(im): a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(im.size[1], im.size[0], 4)
R = 1024; Hb = pix(base(hd))[::4, ::4, :3][:R, :R]; lum = Hb.mean(-1); skin = np.clip((Hb[..., 0] - Hb[..., 2] - .12) / .12, 0, 1) * np.clip((lum - .28) / .15, 0, 1); rh = gaussian_filter((.72 if WHO == 'man' else .56) - (.24 if WHO == 'man' else .10) * skin, 1.2); T, UVt = tri_uv(hd)
for m, *_ in eyes: fill(rh, UVt[m[T].all(1)], .10)
Bb = pix(base(bd))[::4, ::4, :3][:R, :R]; sk = np.clip((Bb[..., 0] - Bb[..., 2] - .08) / .10, 0, 1); rb = gaussian_filter(.92 - .40 * sk, 1.5)
for o, r in ((hd, rh), (bd, rb)):
    im = bpy.data.images.new(o.name + "_mr", R, R); im.colorspace_settings.name = "Non-Color"; a = np.zeros((R, R, 4), np.float32); a[..., 1] = r; a[..., 3] = 1; im.pixels.foreach_set(a.ravel()); im.pack(); mt = o.data.materials[0]; nt = mt.node_tree; b = [n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"][0]
    for ip in ("Metallic", "Roughness"): [nt.links.remove(l) for l in list(b.inputs[ip].links)]
    b.inputs["Metallic"].default_value = 0; tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = im; sp = nt.nodes.new("ShaderNodeSeparateColor"); nt.links.new(tn.outputs[0], sp.inputs[0]); nt.links.new(sp.outputs["Green"], b.inputs["Roughness"])
# ---- skeleton
J = {}
for sd, sx in (("L", 1), ("R", -1)):
    for n, q in (("sh", CF["sh"]), ("el", CF["el"]), ("wr", CF["wr"])): x, z = PX(*q); J[n + sd] = cen(x * sx, z)
    w = np.array(J["wr" + sd]); h = Pb[(Pb[:, 0] * sx > w[0] * sx - .06) & (Pb[:, 2] < w[2] - .01)]; d = np.linalg.norm(h - w, axis=1).copy(); tips = []
    while len(tips) < 5 and d.max() > .05:
        t = h[d.argmax()]; near = np.linalg.norm(h - t, axis=1)
        if (np.linalg.norm(h[near < .016] - w, axis=1) <= np.linalg.norm(t - w) + 1e-6).all(): tips.append(t)
        d[near < .016] = 0
    tips.sort(key=lambda t: t[0] * sx); J["tips" + sd] = [Vector(t) for t in tips]; print(sd, w.round(3), [t.round(3).tolist() for t in tips])
arm = bpy.data.armatures.new("rig"); rig = bpy.data.objects.new("rig", arm); bpy.context.scene.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode="EDIT"); eb = arm.edit_bones
def bone(n, a, b, p=None): e = eb.new(n); e.head = a; e.tail = b; e.parent = eb[p] if p else None
ZN = PX(0, CF['zn'])[1]
bone("hips", (0, 0, -.42), (0, 0, -.27)); bone("spine", (0, 0, -.27), (0, .0, -.06), "hips"); bone("chest", (0, .0, -.06), (0, .02, ZN - .02), "spine"); bone("head", (0, .025, ZN), (0, .01, .40), "chest")
for sd, sx in (("L", 1), ("R", -1)):
    bone("clav" + sd, (.02 * sx, .0, .15), J["sh" + sd], "chest"); bone("upper" + sd, J["sh" + sd], J["el" + sd], "clav" + sd); bone("lower" + sd, J["el" + sd], J["wr" + sd], "upper" + sd); t = J["tips" + sd]; w = J["wr" + sd]; mid = sum(t[1:], Vector()) / (len(t) - 1); bone("hand" + sd, w, w.lerp(mid, .45), "lower" + sd)
    for i, tip in enumerate(t):
        n = ("thumb", "f1", "f2", "f3", "f4")[i]; 
        if i: r = w.lerp(tip, .50); m = r.lerp(tip, .44); m2 = r.lerp(tip, .74); bone(n + "a" + sd, r, m, "hand" + sd); bone(n + "b" + sd, m, m2, n + "a" + sd); bone(n + "c" + sd, m2, tip, n + "b" + sd)
        else: r = w.lerp(tip, .36); m = r.lerp(tip, .52); bone(n + "a" + sd, r, m, "hand" + sd); bone(n + "b" + sd, m, tip, n + "a" + sd)
bpy.ops.object.mode_set(mode="OBJECT"); bpy.ops.object.select_all(action="DESELECT"); bd.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active = rig; bpy.ops.object.parent_set(type="ARMATURE_AUTO"); print("unweighted", sum(1 for v in bd.data.vertices if not v.groups))
hd.parent = rig; hd.modifiers.new("Armature", "ARMATURE").object = rig; gh, gc = hd.vertex_groups.new(name="head"), hd.vertex_groups.new(name="chest"); x = np.clip((Ph[:, 2] - (ZN - .065)) / .085, 0, 1); x = x * x * (3 - 2 * x); x[(Ph[:, 1] < (-.06 if WHO == 'man' else -9)) & (Ph[:, 2] > ZN - .035)] = 1
for i, w in enumerate(x): gh.add([i], float(w), "REPLACE"); gc.add([i], float(1 - w), "REPLACE")
bpy.context.view_layer.objects.active = bd; bpy.ops.object.select_all(action="DESELECT"); bd.select_set(True); bpy.ops.object.mode_set(mode="WEIGHT_PAINT"); bpy.ops.object.vertex_group_limit_total(limit=4); bpy.ops.object.vertex_group_normalize_all(lock_active=False); bpy.ops.object.mode_set(mode="OBJECT")
rig.scale = (SC,) * 3; rig.location = OX; bpy.context.view_layer.update()
# ---- seated pose
pb = rig.pose.bones; up = bpy.context.view_layer.update; W = rig.matrix_world
def turn(n, axis, deg, about=None):
    b = pb[n]; h = b.head.copy(); r = Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, Vector(axis)) @ Matrix.Translation(-h); b.matrix = r @ b.matrix; up()
turn("spine", (1, 0, 0), 9); turn("chest", (1, 0, 0), 9); turn("head", (1, 0, 0), -13); turn("clavL", (1, 0, 0), 0)
inv = W.inverted()
def basis(d, n): d = d.normalized(); s_ = d.cross(n).normalized(); n = s_.cross(d).normalized(); return Matrix((s_, d, n)).transposed()
def reach(sd, wrist, elbow_hint, aim, roll=0):
    a, b, c_ = (pb[n + sd] for n in ("upper", "lower", "hand")); S = a.head.copy(); T = inv @ Vector(wrist); H = inv @ Vector(elbow_hint); la, lb = a.bone.length, b.bone.length; v = T - S; d = min(v.length, (la + lb) * .995); v.normalize(); T = S + v * d; ca = (la * la + d * d - lb * lb) / (2 * la * d); p = H - S; p -= v * p.dot(v); p.normalize(); E = S + v * la * ca + p * la * math.sqrt(max(0, 1 - ca * ca)); print(sd, "reach", round(d / (la + lb), 3), "elbow", [round(q, 3) for q in W @ E])
    for bn, A_, B_ in ((a, S, E), (b, E, T)): q = (bn.tail - bn.head).rotation_difference(B_ - A_); bn.matrix = Matrix.Translation(A_) @ q.to_matrix().to_4x4() @ Matrix.Translation(-bn.head) @ bn.matrix; up()
    t = J["tips" + sd]; w = J["wr" + sd]; rn = (t[1] - w).cross(t[4] - w).normalized(); rn = rn if rn.y < 0 else -rn; rd = (t[2] + t[3]) / 2 - w; want = basis((inv.to_3x3() @ (Vector(aim) - Vector(wrist))), Vector((math.sin(math.radians(roll)), 0, math.cos(math.radians(roll))))); rot = want @ basis(rd, rn).inverted()
    # spread the twist over the lower arm
    ax = (T - E).normalized(); cur = (b.matrix.to_3x3() @ b.bone.matrix_local.to_3x3().inverted()) @ rn; wn = want.col[2]; f1 = (cur - ax * cur.dot(ax)).normalized(); f2 = (wn - ax * wn.dot(ax)).normalized(); an = math.atan2(ax.dot(f1.cross(f2)), f1.dot(f2)); b.matrix = Matrix.Translation(b.head) @ Matrix.Rotation(an * .55, 4, ax) @ Matrix.Translation(-b.head) @ b.matrix; up(); print(sd, "twist", round(math.degrees(an)))
    c_.matrix = Matrix.Translation(c_.head) @ (rot @ c_.bone.matrix_local.to_3x3()).to_4x4(); up(); return want
def curl(sd, want, amt, close=0):
    side = want.col[0]
    for n, k in zip(("f1", "f2", "f3", "f4"), amt):
        turn(n + "a" + sd, side, -k); turn(n + "b" + sd, side, -k * 1.3)
        if close: turn(n + "a" + sd, want.col[2], close * ("f1", "f2", "f3", "f4").index(n))
wl = reach("L", (.175, .545, .782), (.42, .80, .70), (.09, .36, .757), 6); curl("L", wl, (10, 12, 14, 18))
wr = reach("R", (-.115, .55, .784), (-.40, .82, .70), (-.015, .375, .752), -4); curl("R", wr, (7, 9, 12, 16))
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); e = bd.evaluated_get(dg); P = np.array([bd.matrix_world @ v.co for v in e.data.vertices]); m = P[:, 1] < .60; print("hands lowest", P[m][:, 2].min().round(4), "front", P[:, 1].min().round(3), "head top", round((W @ pb["head"].tail).z, 3), "face y", round(min((hd.matrix_world @ v.co).y for v in hd.evaluated_get(dg).data.vertices), 3))
bpy.ops.wm.save_as_mainfile(filepath="/content/man_rig.blend")
# game file: the pose is stored as frame 1 of one action
for b in pb: b.keyframe_insert("location", frame=1); b.rotation_mode = "QUATERNION"; b.keyframe_insert("rotation_quaternion", frame=1); b.keyframe_insert("scale", frame=1)
os.makedirs("/content/man_out", exist_ok=True); bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in (rig, hd, bd)]
bpy.ops.export_scene.gltf(filepath="/content/man_out/man.gltf", export_format="GLTF_SEPARATE", use_selection=True, export_image_format="JPEG", export_jpeg_quality=94, export_animations=True, export_morph=True, export_morph_normal=False, export_tangents=False, export_frame_range=False)
print(sorted((f, round(os.path.getsize("/content/man_out/" + f) / 1e6, 2)) for f in os.listdir("/content/man_out")))
