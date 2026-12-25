# One detailed hand: photo fitted to the scan by joints and outline, clean light mesh with two texture charts (back and palm), 19 bones
import os
W0_ = os.environ["WHO"]; src = open("/content/person_src.py").read().replace('CR = json.load(open("/content/crew.json"))[WHO]', "CR = {}"); exec(src[:src.index("ph_h, ph_b =")])
h2 = open("/content/head2_src.py").read(); from scipy.interpolate import RBFInterpolator; from mathutils.bvhtree import BVHTree; import mediapipe as mp; from PIL import Image
exec(h2[h2.index('OUT = "/content/dbg"'):h2.index("def lm3(")]); exec(h2[h2.index("def rot(a, b, c)"):h2.index("photo, ph_b = img(")]); exec(h2[h2.index("from PIL import ImageDraw"):h2.index("UVt = UV2[LI]; jy, jx")])
SIZE = float(os.environ.get("SIZE", .19)); TRIS = int(os.environ.get("TRIS", 6000))
def hands(im):
    from mediapipe.tasks.python import vision, BaseOptions
    d = vision.HandLandmarker.create_from_options(vision.HandLandmarkerOptions(base_options=BaseOptions(model_asset_path="/content/hand.task"), num_hands=1, min_hand_detection_confidence=.05, min_hand_presence_confidence=.05)); H, W = im.shape[:2]
    for pad in (.5, .3, .8, .15, 1.2):  # the detector wants air around the hand
        n = int(max(H, W) * (1 + 2 * pad)); big = np.empty((n, n, 3)); big[:] = im[:6].mean((0, 1)); y0, x0 = (n - H) // 2, (n - W) // 2; big[y0:y0 + H, x0:x0 + W] = im
        for turn in (0, 2):
            b = np.rot90(big, turn).copy(); sm = np.asarray(Image.fromarray((np.clip(b, 0, 1) * 255).astype(np.uint8)).resize((768, 768))); r = d.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(sm)))
            if r.hand_landmarks:
                q = np.array([(p.x * n, p.y * n) for p in r.hand_landmarks[0]]); q = n - q if turn else q; print("found with margin", pad, turn); return q - [x0, y0]
    return None
photo = img(f"/content/{WHO}.png"); hd, th, ih = load(WHO); P, N = arr(hd); mn, mx = P.min(0), P.max(0); print("size", (mx - mn).round(3), "tris", len(hd.data.polygons)); cx0, cz0, half = (mn[0] + mx[0]) / 2, (mn[2] + mx[2]) / 2, (mx - mn).max() / 2 * 1.06
im, pos = look(hd, th, cx0, cz0, half, 900); save(im, "render"); L2 = hands(photo); Lr = hands(im); print("joints photo", L2 is not None, "render", Lr is not None)
Hp, Wp = photo.shape[:2]; bg = np.concatenate([photo[:, :12], photo[:, -12:]], 1).mean((0, 1)); mk = gaussian_filter(np.abs(photo - bg).max(-1), 2) > .07
from scipy.ndimage import label, binary_erosion, binary_fill_holes
lb, n = label(mk); mk = binary_fill_holes(lb == np.argmax(np.bincount(lb.ravel())[1:]) + 1); ys, xs = np.where(mk)
if Lr is None:  # same picture, so the outline boxes match
    Lr = np.stack([(np.interp(L2[:, 0], [xs.min(), xs.max()], [mn[0], mx[0]]) - cx0) / half * 450 + 450, 450 - (np.interp(L2[:, 1], [ys.min(), ys.max()], [mx[2], mn[2]]) - cz0) / half * 450], 1)
T, UV = tris(hd); bvh = BVHTree.FromPolygons(P.tolist(), T.tolist())
def mid(px, py):
    x, z = cx0 + (px / 450 - 1) * half, cz0 - (py / 450 - 1) * half
    for r in range(0, 14):  # a joint at the very edge moves to the nearest covered place
        for a in np.linspace(0, 2 * math.pi, 1 + 8 * min(r, 2), endpoint=False):
            q = (x + r * .004 * math.cos(a), z + r * .004 * math.sin(a)); f = bvh.ray_cast(Vector((q[0], -3, q[1])), Vector((0, 1, 0)))[0]
            if f is not None: b = bvh.ray_cast(Vector((q[0], 3, q[1])), Vector((0, -1, 0)))[0]; return np.array([q[0], (f.y + b.y) / 2, q[1]]), np.array(f), (b.y - f.y)
jt = [mid(*q) for q in Lr]; J = np.array([j[0] for j in jt]); F3 = np.array([j[1] for j in jt]); th_k = np.array([j[2] for j in jt]); print("thickness", th_k.round(3))
# ---- camera of the photo: joints first, then the outline
def outline(m): e = m & ~binary_erosion(m); y, x = np.where(e); ok = (y < m.shape[0] - 8) & (y > 2) & (x > 2) & (x < m.shape[1] - 3); return np.stack([x[ok], y[ok]], 1).astype(float)
from scipy.spatial import cKDTree
C2 = outline(mk); kc = cKDTree(C2)
def silhouette(cam):
    u, v, _ = cam.raw(P); q = Image.new("L", (Wp, Hp)); d = ImageDraw.Draw(q); p2 = np.stack([u, v], 1); [d.polygon([tuple(a) for a in t], fill=255, outline=255) for t in p2[T]]; c = outline(np.asarray(q) > 0)[::3]; i = cKDTree(p2).query(c)[1]; return i
x0 = [3, 3.0, L2[9, 0] / 1000, L2[9, 1] / 1000 + .3, 0, 0, 0]; sc_ = np.ptp(L2[:, 1]) / np.ptp(J[:, 2]); x0[0] = sc_ * 3 / 3000; x0[2] = (L2[:, 0].mean() - sc_ * J[:, 0].mean()) / 1000; x0[3] = (L2[:, 1].mean() + sc_ * J[:, 2].mean()) / 1000
mkc = lambda q: Cam([q[0] * 3000, q[1], q[2] * 1000, q[3] * 1000, *q[4:]])
def solve(q, idx, tgt):
    def r(z):
        c = mkc(z); u, v, _ = c.raw(F3); a = [(u - L2[:, 0]) * .5, (v - L2[:, 1]) * .5, [(z[1] - 3) * 8], np.array(z[4:]) * 150]
        if idx is not None: u, v, _ = c.raw(P[idx]); a += [(u - tgt[:, 0]) * .25, (v - tgt[:, 1]) * .25]
        return np.concatenate(a)
    return least_squares(r, q, loss="soft_l1", f_scale=5).x
q = solve(x0, None, None)
for _ in range(6): c = mkc(q); idx = silhouette(c); u, v, _z = c.raw(P[idx]); d, j = kc.query(np.stack([u, v], 1)); g = d < 60; q = solve(q, idx[g], C2[j[g]])
cam = mkc(q); idx = silhouette(cam); u, v, _z = cam.raw(P[idx]); A = np.stack([u, v], 1); d, j = kc.query(A); g = d < 40; print("camera", q.round(3), "outline px", np.median(d).round(1), np.quantile(d, .95).round(1)); uj, vj, _z = cam.raw(F3)
K = np.concatenate([A[g][::4], np.stack([uj, vj], 1)]); E = np.concatenate([(C2[j[g]] - A[g])[::4], np.clip(L2 - np.stack([uj, vj], 1), -12, 12)]); K, ui = np.unique(K.round(1), axis=0, return_index=True); rb = RBFInterpolator(K, E[ui], smoothing=60, neighbors=60); cam.w = lambda X: rb(X)
# ---- light mesh
high = hd
# one clean outer surface: fill the scan in a fine grid and take the skin of the filled body
from scipy.ndimage import binary_dilation; from skimage.measure import marching_cubes
vx = .0042; rg = np.random.default_rng(1); a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; ar = np.linalg.norm(np.cross(b - a, c - a), axis=1); pick = rg.choice(len(T), 3000000, p=ar / ar.sum()); r1, r2 = np.sqrt(rg.random((len(pick), 1))), rg.random((len(pick), 1)); pts = a[pick] * (1 - r1) + b[pick] * r1 * (1 - r2) + c[pick] * r1 * r2
o0 = mn - 8 * vx; dim = np.ceil((mx - mn) / vx).astype(int) + 17; gd = np.zeros(dim, bool); q3 = np.round((pts - o0) / vx).astype(int); gd[q3[:, 0], q3[:, 1], q3[:, 2]] = True
solid = binary_dilation(gd); solid = np.stack([binary_fill_holes(solid[:, :, z]) for z in range(solid.shape[2])], 2); solid = binary_fill_holes(solid); solid = binary_erosion(solid);  # the scan is open at the wrist, so every slice is filled on its own
l3, n3 = label(solid); solid = l3 == np.argmax(np.bincount(l3.ravel())[1:]) + 1; fld = gaussian_filter(solid.astype(np.float32), 1.0); vv, ff, _n, _v = marching_cubes(fld, .5); vv = vv * vx + o0; print("solid voxels", int(solid.sum()), "faces", len(ff))
ml = bpy.data.meshes.new("low"); ml.from_pydata(vv.tolist(), [], ff.tolist()); ml.uv_layers.new(name="UVMap"); low = bpy.data.objects.new("low", ml); bpy.context.scene.collection.objects.link(low); bpy.context.view_layer.objects.active = low; bpy.ops.object.select_all(action="DESELECT"); low.select_set(True)
bm = bmesh.new(); bm.from_mesh(low.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0008); bmesh.ops.triangulate(bm, faces=bm.faces); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
wz, L_ = J[0, 2], np.linalg.norm(J[12] - J[0]); cut = wz - .32 * L_; bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, cut), plane_no=(0, 0, -1), clear_outer=True); bm.to_mesh(low.data); bm.free()
md = low.modifiers.new("d", "DECIMATE"); md.ratio = TRIS / len(low.data.polygons); md.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier="d"); bpy.ops.object.shade_smooth(); me = low.data; Pl, Nl = arr(low); T2 = np.array([p.vertices[:] for p in me.polygons]); print("light", len(T2))
fn = np.cross(Pl[T2[:, 1]] - Pl[T2[:, 0]], Pl[T2[:, 2]] - Pl[T2[:, 0]]); fn /= np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-12); adj = [[] for _ in T2]; ek = {}
for i, p in enumerate(me.polygons):
    for q_ in p.edge_keys: ek.setdefault(q_, []).append(i)
for a in ek.values():
    if len(a) == 2: adj[a[0]].append(a[1]); adj[a[1]].append(a[0])
s = -fn[:, 1].copy()
for _ in range(3): s = np.array([.5 * s[i] + .5 * (np.mean([s[j] for j in adj[i]]) if adj[i] else s[i]) for i in range(len(s))])
front = s > -.12
for want in (True, False, True):  # no small islands
    seen = np.zeros(len(T2), bool); comps = []
    for i in np.where(front == want)[0]:
        if seen[i]: continue
        st, c = [i], []; seen[i] = True
        while st:
            a = st.pop(); c.append(a)
            for b in adj[a]:
                if front[b] == want and not seen[b]: seen[b] = True; st.append(b)
        comps.append(c)
    comps.sort(key=len, reverse=True)
    for c in comps[1:]: front[c] = not want
LI = np.array([p.loop_indices[:] for p in me.polygons]); sp = np.ptp(Pl[:, 0]); hz = np.ptp(Pl[:, 2]); k = min(.485 / sp, .985 / hz); UVn = np.zeros((len(me.loops), 2), np.float32)
for sel, ox, sg in ((front, .006, 1), (~front, .506, -1)): li, vi = LI[sel].ravel(), T2[sel].ravel(); x = Pl[vi, 0] if sg > 0 else -Pl[vi, 0]; x0_ = Pl[:, 0].min() if sg > 0 else -Pl[:, 0].max(); UVn[li, 0] = ox + (x - x0_) * k + (.485 - sp * k) / 2; UVn[li, 1] = .008 + (Pl[vi, 2] - Pl[:, 2].min()) * k
me.uv_layers[0].data.foreach_set("uv", UVn.ravel()); me.update(); RT = 1024; UVt = UVn[LI]; jy, jx, f, X, Xn = bake_uv(T2, UVt, Pl, Nl, RT); col, ln, _b = transfer(high, th, X, Xn, f, T2, UVt, Pl)
ey = cam.eye(); Vd = ey - X; Vd /= np.linalg.norm(Vd, axis=1, keepdims=True); fc = (Xn * Vd).sum(1); vis = np.array([fc[i] > .05 and bvh.ray_cast(X[i] + Xn[i] * .012 + Vd[i] * .012, Vd[i])[0] is None for i in range(len(X))], float); u, v = cam(X); fg = gaussian_filter(binary_erosion(mk, iterations=5).astype(np.float32), 1.5); wt = np.clip((fc - .12) / .25, 0, 1) * vis * samp(fg[..., None], u, v)[:, 0]; im_ = np.zeros((RT, RT)); im_[jy, jx] = wt; pc = samp(photo, u, v)
b_ = wt > .8; gain = np.median(pc[b_], 0) / np.maximum(np.median(col[b_], 0), .03); print("photo share", round(float((wt > .5).mean()), 2), "gain", gain.round(2)); skin = np.median(pc[b_], 0); lum = col @ [.3, .6, .1]; base = np.clip(col * np.clip(gain, .5, 1.7), 0, 1)
odd = (np.abs(base / np.maximum(base.mean(-1, keepdims=True), .02) - skin / skin.mean()).max(-1) > .5) & (wt < .5); base[odd] = skin * .95; palm = (~front)[f]; im_ = np.zeros((RT, RT)); im_[jy, jx] = base.mean(-1); mk2 = np.zeros((RT, RT)); mk2[jy, jx] = 1; lo_ = (gaussian_filter(im_, 1.2) / np.maximum(gaussian_filter(mk2, 1.2), .02))[jy, jx] / np.maximum((gaussian_filter(im_, 22) / np.maximum(gaussian_filter(mk2, 22), .02))[jy, jx], .02); base[palm] = np.clip(skin * [1.07, .97, .95] * np.clip(lo_[palm], .82, 1.08)[:, None] ** .5, 0, 1); wt[palm] = 0; ln[palm] = ln[palm] * .25 + np.array([0, 0, .75]); col = base * (1 - wt[:, None]) + pc * wt[:, None]; ln = ln * .7 + np.array([0, 0, .3])
def write(name, data, cs):
    from scipy.ndimage import distance_transform_edt
    a = np.zeros((RT, RT, 3)); hole = np.ones((RT, RT), bool); a[jy, jx] = data; hole[jy, jx] = False; ij = distance_transform_edt(hole, return_distances=False, return_indices=True); a = a[ij[0], ij[1]]; im = bpy.data.images.new(name, RT, RT); im.colorspace_settings.name = cs; q = np.ones((RT, RT, 4), np.float32); q[..., :3] = np.clip(a, 0, 1)[::-1]; im.pixels.foreach_set(q.ravel()); im.update(); im.pack(); return im, a
ic, ac = write(WHO + "_col", col, "sRGB"); inn, _x = write(WHO + "_nor", ln * .5 + .5, "Non-Color"); mt = high.data.materials[0].copy(); mt.name = "hand"; low.data.materials.clear(); low.data.materials.append(mt); nt = mt.node_tree
for n_ in nt.nodes:
    if n_.type == "TEX_IMAGE" and n_.image:
        if n_.image.colorspace_settings.name == "sRGB": n_.image = ic
        elif any(l_.to_node.type == "NORMAL_MAP" for o_ in n_.outputs for l_ in o_.links): n_.image = inn
bs = [n_ for n_ in nt.nodes if n_.type == "BSDF_PRINCIPLED"][0]
for ip, val in (("Metallic", 0), ("Roughness", .5)): [nt.links.remove(l) for l in list(bs.inputs[ip].links)]; bs.inputs[ip].default_value = val
# ---- wrist to the origin, fingers along +Z, back of the hand along -Y, real size
bpy.data.objects.remove(high); dr = J[9] - J[0]; ang = math.atan2(dr[0], dr[2]); tilt = math.atan2(dr[1], math.hypot(dr[0], dr[2])); s = SIZE / np.linalg.norm(J[12] - J[0]); M = Matrix.Scale(s, 4) @ Matrix.Rotation(-tilt, 4, "X").inverted() @ Matrix.Rotation(-ang, 4, "Y") @ Matrix.Translation(-Vector(J[0])); low.data.transform(M); low.data.update(); J = np.array([M @ Vector(j) for j in J]); print("joints\n", J.round(3).tolist())
arm = bpy.data.armatures.new("hrig"); rig = bpy.data.objects.new("hrig", arm); bpy.context.scene.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode="EDIT"); eb = arm.edit_bones
def bone(n, a, b, p=None): e = eb.new(n); e.head = Vector(a); e.tail = Vector(b); e.parent = eb[p] if p else None
bone("palm", J[0], J[9]); bone("fore", J[0], (0, 0, -.32 * SIZE), "palm")
for i, n in enumerate(("t", "f1", "f2", "f3", "f4")):
    a = 1 + 4 * i; bone(n + "a", J[a], J[a + 1], "palm"); bone(n + "b", J[a + 1], J[a + 2], n + "a"); bone(n + "c", J[a + 2], J[a + 3], n + "b")
bpy.ops.object.mode_set(mode="OBJECT"); low.parent = rig; low.modifiers.new("Armature", "ARMATURE").object = rig; low.name = "hand_mesh"
# weights joint by joint: every point belongs to its nearest finger, joints blend over about one finger radius, webs are smoothed at the end
V3 = np.array([v.co for v in low.data.vertices]); rd = np.maximum(th_k * s / 2, .006); st = lambda x: (lambda q: q * q * (3 - 2 * q))(np.clip(x, 0, 1)); names = ["palm", "fore"] + [n + k for n in ("t", "f1", "f2", "f3", "f4") for k in "abc"]; Wt = np.zeros((len(V3), len(names)))
def along(q, a, b): d = b - a; l = np.linalg.norm(d); d = d / l; return (q - a) @ d, l
dist = np.full((len(V3), 5), 9.); chain = []
for i in range(5):
    a = 1 + 4 * i
    for k in range(3):
        if i == 0 and k == 0: continue
        p0, p1 = J[a + k], J[a + k + 1]; t_, l_ = along(V3, p0, p1); q = p0 + np.clip(t_, 0, l_)[:, None] * (p1 - p0) / l_; dist[:, i] = np.minimum(dist[:, i], np.linalg.norm((V3 - q) * [1, .55, 1], axis=1))
own = dist.argmin(1)
for i in range(5):
    a = 1 + 4 * i; m = own == i; q = V3[m]; c = 2 + 3 * i; u0, _l = along(q, J[a], J[a + 1]); u1, _l = along(q, J[a + 1], J[a + 2]); u2, _l = along(q, J[a + 2], J[a + 3]); r0, r1, r2 = rd[a] * (1.0 if i else 1.2), rd[a + 1], rd[a + 2]
    if i: w0 = st((u0 + r0 * .9) / (r0 * 1.9))
    else:  # the ball of the thumb moves with the thumb, the palm does not
        t_, l_ = along(q, J[1], J[2]); near = np.linalg.norm(q - (J[1] + np.clip(t_, 0, l_)[:, None] * (J[2] - J[1]) / l_), axis=1); w0 = st((t_ + .008) / .03) * st((.034 - near) / .016); w0 = np.maximum(w0, st((u1 + r1) / (r1 * 1.6)))
    w1 = st((u1 + r1 * .75) / (r1 * 1.5)) * w0; w2 = st((u2 + r2 * .75) / (r2 * 1.5)) * w1; Wt[np.where(m)[0], c] = w0 - w1; Wt[np.where(m)[0], c + 1] = w1 - w2; Wt[np.where(m)[0], c + 2] = w2; Wt[m, 0] = 1 - w0
fo = st((-V3[:, 2] - .004) / .022); Wt[:, 1] = Wt[:, 0] * fo; Wt[:, 0] *= 1 - fo
e = np.array([ed.vertices[:] for ed in low.data.edges]); dgv = np.maximum(np.bincount(e.ravel(), minlength=len(V3)), 1)[:, None]
for _ in range(5): a_ = np.zeros_like(Wt); np.add.at(a_, e[:, 0], Wt[e[:, 1]]); np.add.at(a_, e[:, 1], Wt[e[:, 0]]); Wt = .5 * Wt + .5 * a_ / dgv
kth = np.sort(Wt, 1)[:, -4][:, None]; Wt = np.where(Wt >= kth, Wt, 0); Wt[Wt < .01] = 0; Wt /= Wt.sum(1, keepdims=True)
for c, n in enumerate(names):
    g = low.vertex_groups.new(name=n)
    for i in np.where(Wt[:, c] > 0)[0]: g.add([int(i)], float(Wt[i, c]), "REPLACE")
print("weights", (Wt.max(0) > .9).sum(), "of", len(names))
# test pose: fist and a relaxed hand
out = f"/content/hand_{WHO}"; os.makedirs(out, exist_ok=True); json.dump({"joints": [[round(float(j[0]), 5), round(float(j[2]), 5), round(float(-j[1]), 5)] for j in J], "thick": [round(float(t * s), 5) for t in th_k], "skin": [round(float(c), 3) for c in skin]}, open(out + "/hand.json", "w"))
bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in (rig, low)]; bpy.ops.export_scene.gltf(filepath=out + "/hand.gltf", export_format="GLTF_SEPARATE", use_selection=True, export_image_format="JPEG", export_jpeg_quality=94, export_animations=False, export_morph=False, export_tangents=False)
pbn = rig.pose.bones; rig.data.pose_position = "POSE"
def pose(k):
    for n in ("f1", "f2", "f3", "f4"):
        for j_, q_ in (("a", .9), ("b", 1.2), ("c", .7)): b = pbn[n + j_]; b.rotation_mode = "QUATERNION"; ax = b.bone.matrix_local.to_3x3().inverted() @ Vector((1, 0, 0)); b.rotation_quaternion = Quaternion(ax, math.radians(-k * q_))
    for j_, q_ in (("a", .25), ("b", .5), ("c", .6)): b = pbn["t" + j_]; b.rotation_mode = "QUATERNION"; ax = b.bone.matrix_local.to_3x3().inverted() @ Vector((.55, 0, -.6)).normalized(); b.rotation_quaternion = Quaternion(ax, math.radians(-k * q_))
    bpy.context.view_layer.update()
sh = []
for k in (0, 35, 70):
    pose(k); dg = bpy.context.evaluated_depsgraph_get(); e = low.evaluated_get(dg); o2 = bpy.data.objects.new("t", bpy.data.meshes.new_from_object(e)); bpy.context.scene.collection.objects.link(o2); Pq, _ = arr(o2)
    for yw in (-.6, 1.2, 3.6): c = Pq.mean(0); a1, _p = look(o2, ac, c[0], c[2] + .01, SIZE * .62, 420, yw, True); sh.append(a1)
save(np.concatenate([np.concatenate(sh[i * 3:i * 3 + 3], 1) for i in range(3)], 0), "hand"); save(ac, "handtex"); print(sorted(os.listdir(out)), "HAND OK")
