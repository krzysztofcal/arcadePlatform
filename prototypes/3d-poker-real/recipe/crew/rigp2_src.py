import os; WD = "/content/w_" + os.environ["WHO"]; os.makedirs(WD, exist_ok=True)
# Skeleton, blink, roughness and a seated pose for the player. Needs /content/man.blend from man_src.py
import bpy, bmesh, numpy as np, math, os, json
from mathutils import Vector, Quaternion, Matrix
WHO = os.environ.get("WHO", "man")
CR = json.load(open("/content/crew.json"))[WHO]; hp = lambda q: ((q[0] * 1.254 - 125.4) * 1.8022, (q[1] * 1.254 + 50) * 1.8022); bp = lambda q: (q[0] * 1.254, q[1] * 1.254)
F = np.load(WD + "/man_fit2.npz"); L2 = F["L2"]; g_ = lambda *k: tuple(L2[list(k)].mean(0)); KK = (L2[[263, 362]].mean(0) - L2[[33, 133]].mean(0))[0] / 340; e0, e1 = g_(33, 133), g_(263, 362)
CF = dict(top=CR["btop"] * 1.254, eyes=[e0, e1], brow=[g_(55, 107), g_(285, 336), g_(105, 52), g_(334, 282)], mouth=[g_(61), g_(291)], cheek=[(e0[0] - 40 * KK, (e0[1] + L2[61, 1]) / 2 + 30 * KK), (e1[0] + 40 * KK, (e1[1] + L2[291, 1]) / 2 + 30 * KK)], sh=bp(CR["bsh"]), el=bp(CR["bel"]), wr=bp(CR["bwr"]), zn=(CR["bchin"] - 14) * 1.254)
LIDS = [([33, 246, 161, 160, 159, 158, 157, 173, 133], [33, 7, 163, 144, 145, 153, 154, 155, 133]), ([362, 398, 384, 385, 386, 387, 388, 466, 263], [362, 382, 381, 380, 374, 373, 390, 249, 263])]
bpy.ops.wm.open_mainfile(filepath=WD + "/man.blend"); hd, bd = bpy.data.objects["man_head"], bpy.data.objects["man_body"]

PX = lambda x, y: ((627 - x) * UN, TOP - (y - CF['top']) * UN)     # body photo pixel -> |x|, z
Pb = np.array([v.co for v in bd.data.vertices]); UN = np.ptp(Pb[:, 0]) / ((CR['hx'][1] - CR['hx'][0]) * 1.254); TOP = max(v.co.z for v in hd.data.vertices); SC = CR['hh'] / ((CR['bchin'] - CR['btop']) * 1.254 * UN); OX = Vector((0, 1.0, CR['seat'] - TOP * SC)); print('scale', round(SC, 3), OX); print('unit', UN, 'top', TOP); Ph = np.array([v.co for v in hd.data.vertices])
def cen(x, z, r=.025): q = Pb[np.hypot(Pb[:, 0] - x, Pb[:, 2] - z) < r]; return Vector((x, (q[:, 1].min() + q[:, 1].max()) / 2, z))
# ---- blink shape key, in the space of the head photo
U, V, mpp = F["U"], F["V"], F["mpp"]
N = np.array([v.normal for v in hd.data.vertices]); fr = (N[:, 1] < .2) & (Ph[:, 1] < max(np.median(Ph[:, 1]) - .02, Ph[:, 1].min() + .09)); print('front', round(float(np.median(Ph[:, 1]) - .02), 3), round(float(Ph[:, 1].min() + .09), 3), 'eyes', np.round(Ph[np.hypot(F['U'] - CF['eyes'][0][0], F['V'] - CF['eyes'][0][1]) < 30][:, 1].min(), 3)); hd.shape_key_add(name="Basis"); k = hd.shape_key_add(name="blink"); new = Ph.copy(); eyes = []
for (ex, ey), (up_, lo_) in zip(CF['eyes'], LIDS):
    a_, b_ = L2[up_], L2[lo_]; x0_, x1_ = a_[0, 0] - 6 * KK, a_[-1, 0] + 6 * KK; top = np.interp(U, a_[:, 0], a_[:, 1]); low = np.interp(U, b_[:, 0], b_[:, 1]); hgt = (b_[4, 1] - a_[4, 1]); inx = (U > x0_) & (U < x1_); soft_ = np.clip(np.minimum(U - x0_, x1_ - U) / (18 * KK), 0, 1); hi = top - 48 * KK * soft_ - 2; m = fr & inx & (V > hi) & (V < low + 1); goal = low - 1
    a = np.where(V < top, hi + (V - hi) / np.maximum(top - hi, 1) * (goal - hi), goal + (V - top) * .06); d = np.where(m, np.maximum(a - V, 0), 0)
    new[:, 2] -= d * mpp; new[:, 1] -= np.where(m, .0012 * np.clip(d / 40, 0, 1), 0); eyes.append((fr & inx & (V > top - 1) & (V < low + 1), ex, ey)); print("eye verts", int(m.sum()), int(eyes[-1][0].sum()), "height", round(float(hgt), 1))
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
R = 1024; Hb = pix(base(hd)); Hb = Hb[::Hb.shape[0] // R, ::Hb.shape[0] // R, :3][:R, :R]; lum = Hb.mean(-1); skin = np.clip((Hb[..., 0] - Hb[..., 2] - .12) / .12, 0, 1) * np.clip((lum - .28) / .15, 0, 1); rh = gaussian_filter((.72 if WHO == 'man' else .56) - (.24 if WHO == 'man' else .10) * skin, 1.2); T, UVt = tri_uv(hd)
for m, *_ in eyes: fill(rh, UVt[m[T].all(1)], .16)
rh = gaussian_filter(rh, .8)
Bb = pix(base(bd)); Bb = Bb[::Bb.shape[0] // R, ::Bb.shape[0] // R, :3][:R, :R]; sk = np.clip((Bb[..., 0] - Bb[..., 2] - .08) / .10, 0, 1); sk = sk * (Bb.mean(-1) > .12); rb = gaussian_filter(CR['cloth'] + (.52 - CR['cloth']) * sk, 1.5)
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

if WHO not in ('man', 'lady'):
    # hands get the tone of the face
    from PIL import Image, ImageDraw
    im = base(bd); A_ = pix(im); n_ = A_.shape[0]; ids = {g.index for g in bd.vertex_groups if g.name.startswith(('hand', 'thumb', 'f1', 'f2', 'f3', 'f4'))}; hv = np.array([sum(g.weight for g in v.groups if g.group in ids) > .5 for v in bd.data.vertices]); Tb, Ub = tri_uv(bd); mk = Image.new('L', (n_, n_)); dr = ImageDraw.Draw(mk)
    for t in Ub[hv[Tb].all(1)] * n_: dr.polygon([tuple(p) for p in t], fill=255, outline=255)
    mk = np.asarray(mk) > 0; col = A_[..., :3]; sk_ = mk & ((col[..., 0] - col[..., 2]) > .06); Hf = pix(base(hd))[..., :3]; Th, Uh = tri_uv(hd); fv = fr & (np.abs(U - (CF['eyes'][0][0] + CF['eyes'][1][0]) / 2) < 300 * KK) & (V > CF['eyes'][0][1] + 60 * KK) & (V < CF['mouth'][0][1]); ft = Uh[fv[Th].all(1)].mean(1) * Hf.shape[0]; face = np.median(Hf[ft[:, 1].astype(int).clip(0, Hf.shape[0] - 1), ft[:, 0].astype(int).clip(0, Hf.shape[0] - 1)], 0); hand = np.median(col[sk_], 0); gl = float(np.clip(face.mean() * .84 / hand.mean(), .5, 1.2)); gt = np.clip((face / face.mean()) / (hand / hand.mean()), .9, 1.12); gg = gl * gt; print('hand tone', hand.round(2), 'face', face.round(2), 'gain', gg.round(2)); gg = gg if WHO != 'vegas' else 1.; col[mk] = np.clip(col[mk] * gg, 0, 1)  # bare arms already match the hands
    im.pixels.foreach_set(A_.ravel()); im.update(); im.pack()
hd.parent = rig; hd.modifiers.new("Armature", "ARMATURE").object = rig; gh, gc = hd.vertex_groups.new(name="head"), hd.vertex_groups.new(name="chest"); Z1 = F["zchin"] - .002 / SC; Z0 = Z1 - .080 / SC; hw_ = lambda z: (lambda x: x * x * (3 - 2 * x))(np.clip((z - Z0) / (Z1 - Z0), 0, 1)); x = hw_(Ph[:, 2]); print("seam below chin mm", round(float((F["zchin"] - F["seamz"]) * SC * 1000), 1), "neck radius mm", round(float(F["nr"] * SC * 1000), 1))
# the neck of the body bends with exactly the same weights as the neck of the scan, so the seam stays closed
ih, ic_, hb_ = bd.vertex_groups["head"].index, bd.vertex_groups["chest"], bd.vertex_groups["head"]; bpy.context.view_layer.update()
for v in bd.data.vertices:
    rr_ = math.hypot(v.co.x - float(F["nx"]), v.co.y - float(F["ny"])) / float(F["nr"]); want = float(hw_(v.co.z)) * min(1, max(0, (1.45 - rr_) / .25)); have = sum(g.weight for g in v.groups if g.group == ih)
    if want > 0 or have > 0:
        rest = [(g.group, g.weight) for g in v.groups if g.group != ih]; tot = sum(w for _, w in rest)
        if tot <= 0: rest = [(ic_.index, 1.)]; tot = 1.
        for g, w in rest: bd.vertex_groups[g].add([v.index], w / tot * (1 - want), "REPLACE")
        hb_.add([v.index], want, "REPLACE")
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
bpy.ops.wm.save_as_mainfile(filepath=WD + "/man_rig.blend")
# game file: the pose is stored as frame 1 of one action
for b in pb: b.keyframe_insert("location", frame=1); b.rotation_mode = "QUATERNION"; b.keyframe_insert("rotation_quaternion", frame=1); b.keyframe_insert("scale", frame=1)
os.makedirs(WD + "/man_out", exist_ok=True); bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in (rig, hd, bd)]
bpy.ops.export_scene.gltf(filepath=WD + "/man_out/man.gltf", export_format="GLTF_SEPARATE", use_selection=True, export_image_format="JPEG", export_jpeg_quality=94, export_animations=True, export_morph=True, export_morph_normal=False, export_tangents=False, export_frame_range=False)
print(sorted((f, round(os.path.getsize(WD + "/man_out/" + f) / 1e6, 2)) for f in os.listdir(WD + "/man_out")))
