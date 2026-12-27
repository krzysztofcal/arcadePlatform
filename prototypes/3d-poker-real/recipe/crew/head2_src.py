# Person v2: photo fitted by face landmarks, clean light head with one face island, smooth neck seam
import bpy, bmesh, numpy as np, math, os, json, sys
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from scipy.optimize import least_squares
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import gaussian_filter
WHO = os.environ.get("WHO", "vegas"); src = open("/content/person_src.py").read()
exec(src[:src.index("ph_h, ph_b =")])            # helpers: img, load, arr, vcol, samp, proj, fit
import mediapipe as mp
from PIL import Image
OUT = "/content/dbg"; os.makedirs(OUT, exist_ok=True)
def save(a, n): Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f"{OUT}/{WHO}_{n}.jpg", quality=88)
def detect(im):
    from mediapipe.tasks.python import vision, BaseOptions
    d = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path="/content/face.task"), num_faces=1, min_face_detection_confidence=.2))
    r = d.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray((np.clip(im, 0, 1) * 255).astype(np.uint8)))); assert r.face_landmarks, "no face"; return np.array([(q.x * im.shape[1], q.y * im.shape[0]) for q in r.face_landmarks[0]])
def tris(o): me = o.data; me.calc_loop_triangles(); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); return np.array([t.vertices[:] for t in me.loop_triangles]), uv.reshape(-1, 2)[np.array([t.loops[:] for t in me.loop_triangles])]
def bary(p, a, b, c): v0, v1, v2 = b - a, c - a, p - a; d00 = (v0 * v0).sum(-1); d01 = (v0 * v1).sum(-1); d11 = (v1 * v1).sum(-1); d20 = (v2 * v0).sum(-1); d21 = (v2 * v1).sum(-1); q = np.maximum(d00 * d11 - d01 * d01, 1e-20); v = (d11 * d20 - d01 * d21) / q; w = (d00 * d21 - d01 * d20) / q; return np.stack([1 - v - w, v, w], -1)
def tb(t, uv): H, W = t.shape[:2]; return samp(t, uv[:, 0] * W - .5, (1 - uv[:, 1]) * H - .5)
def look(o, tex, cx, cz, half, n=900, yaw=0., shade=False):
    """picture of the model from the front (parallel rays) and the 3D point under every pixel"""
    P, _ = arr(o); T, UV = tris(o); bv = BVHTree.FromPolygons(P.tolist(), T.tolist()); g = (np.arange(n) + .5) / n * 2 - 1; cy, sy = math.cos(yaw), math.sin(yaw); dr = Vector((sy, cy, 0)); im = np.full((n, n, 3), .6); pos = np.full((n, n, 3), np.nan); hit = []
    for j in range(n):
        for i in range(n):
            a = g[i] * half; r = bv.ray_cast(Vector((cx + a * cy - 3 * sy, -a * sy - 3 * cy, cz - g[j] * half)), dr)
            if r[0] is not None: hit.append((j, i, r[2], *r[0], *r[1]))
    h = np.array(hit); j, i, f = h[:, 0].astype(int), h[:, 1].astype(int), h[:, 2].astype(int); p = h[:, 3:6]; B = bary(p, P[T[f, 0]], P[T[f, 1]], P[T[f, 2]]); uv = (UV[f] * B[..., None]).sum(1); c = tb(tex, uv)
    if shade: c = c * (.35 + .75 * np.clip(-(h[:, 6:] @ np.array([-.4 * cy + sy * .8, .8 * cy, -.45])), 0, 1))[:, None]
    im[j, i] = c; pos[j, i] = p; return im, pos
def lm3(o, tex, cx, cz, half, tag):
    im, pos = look(o, tex, cx, cz, half); save(im, "lm_" + tag); L = detect(im); q = np.round(L - .5).astype(int).clip(0, im.shape[0] - 1); return pos[q[:, 1], q[:, 0]], L
def rot(a, b, c): ca, sa, cb, sb, cc, sc_ = math.cos(a), math.sin(a), math.cos(b), math.sin(b), math.cos(c), math.sin(c); return np.array([[1, 0, 0], [0, ca, -sa], [0, sa, ca]]) @ np.array([[cb, -sb, 0], [sb, cb, 0], [0, 0, 1]]) @ np.array([[cc, 0, sc_], [0, 1, 0], [-sc_, 0, cc]])
class Cam:
    def __init__(s, q): s.f, s.D, s.cx, s.cy = q[:4]; s.R = rot(*q[4:7]); s.w = None
    def raw(s, P): Q = P @ s.R.T; d = Q[:, 1] + s.D; return s.cx + s.f * Q[:, 0] / d, s.cy - s.f * Q[:, 2] / d, d
    def __call__(s, P):
        u, v, _ = s.raw(P)
        if s.w is not None: e = s.w(np.stack([u, v], 1)); u = u + e[:, 0]; v = v + e[:, 1]
        return u, v
    def eye(s): return s.R.T @ np.array([0, -s.D, 0])
photo, ph_b = img(f"/content/{WHO}_head.png"), img(f"/content/{WHO}_body.png"); hd, th, ih = load(WHO + "_head"); bd, tbd, ibd = load(WHO + "_body")
# ---- camera of the photo from 478 points of the face
P, N = arr(hd); ex = P.max(0); en = P.min(0); L3, _ = lm3(hd, th, (ex[0] + en[0]) / 2, (ex[2] + en[2]) / 2, max(ex[0] - en[0], ex[2] - en[2]) / 2 * 1.04, "scan"); L2 = detect(photo); ok = ~np.isnan(L3[:, 0]); print("landmarks", ok.sum())
def res(q): u, v, _ = Cam(np.append(q[:2] * [3000, 1.5], [q[2] * 1000, q[3] * 1000, *q[4:]])).raw(L3[ok]); return np.concatenate([u - L2[ok, 0], v - L2[ok, 1], [(q[1] - 1.4) * 40]])
r = least_squares(res, [1, 1.4, .9, 1, 0, 0, 0], loss="soft_l1", f_scale=6); q = np.append(r.x[:2] * [3000, 1.5], [r.x[2] * 1000, r.x[3] * 1000, *r.x[4:]]); cam = Cam(q); u, v, _ = cam.raw(L3[ok]); E = np.stack([L2[ok, 0] - u, L2[ok, 1] - v], 1); en_ = np.linalg.norm(E, axis=1); print("camera", q.round(3), "error px", np.median(en_).round(1), np.quantile(en_, .95).round(1))
good = en_ < max(30, np.quantile(en_, .97)); K = np.stack([u, v], 1)[good]; rb = RBFInterpolator(K, E[good], smoothing=30, neighbors=60); from scipy.spatial import cKDTree; kt = cKDTree(K)
def warp(X): d = kt.query(X)[0]; w = np.clip(1 - (d - 15) / 220, 0, 1); w = w * w * (3 - 2 * w); return rb(X) * w[:, None]
cam.w = warp
# ---- the same points on the head of the body: exact position, size and turn of the scan
pb = fit(bd, tbd, ph_b, "body"); Pb, Nb = arr(bd); Hs = (CR["bchin"] - CR["btop"]) * 1.254; un = np.ptp(Pb[:, 0]) / ((CR["hx"][1] - CR["hx"][0]) * 1.254); hh = Hs * un; B3, _ = lm3(bd, tbd, 0, Pb[:, 2].max() - hh * .52, hh * .68, "body"); m = ok & ~np.isnan(B3[:, 0]); w = np.ones(m.sum())
for _ in range(12):
    X, Y = L3[m], B3[m]; W_ = w / w.sum(); mx, my = W_ @ X, W_ @ Y; U, D_, Vt = np.linalg.svd((Y - my).T @ ((X - mx) * W_[:, None])); Ed = np.diag([1, 1, np.sign(np.linalg.det(U @ Vt))]); Rm = U @ Ed @ Vt; s = (D_ * np.diag(Ed)).sum() / (W_ * ((X - mx) ** 2).sum(1)).sum(); t = my - s * Rm @ mx; e = np.linalg.norm((s * (Rm @ X.T)).T + t - Y, axis=1); w = 1 / (1 + (e / .004) ** 2)
print("align scale", round(float(s), 4), "turn", np.degrees(np.array(Matrix(Rm.tolist()).to_euler())).round(1), "err mm", (np.median(e) * 1000).round(2)); Rm = np.array(cam.R); W_ = w / w.sum(); t = W_ @ Y - s * Rm @ (W_ @ X)  # in both photos the person looks straight ahead, so the head stays upright
s_scale = 1.0 if s > .9 else s * 2.8; toB = lambda X: (s * (Rm @ X.T)).T + t; toS = lambda X: ((X - t) @ Rm) / s
# ---- which part of the scan is head and neck
u, v = cam(P); k = 1.8022; y = (v / k - 50) / 1.254; x = (u / k + 125.4) / 1.254; NK = np.array(CR["neck"], float); l = np.interp(y, NK[:, 0], NK[:, 1]); rr = np.interp(y, NK[:, 0], NK[:, 2]); ny = P[(y > CR["chin"] - 40) & (np.abs(x - 505) < 120)][:, 1]; mid = (ny.min() + ny.max()) / 2; ecut = CR.get('ecut', CR['chin'] + 28)
keep = (y < min(CR['side'], CR['chin'] - 12)) | ((y < ecut) & (x > l) & (x < rr) & (P[:, 1] < mid + .06))
e = np.array([ed.vertices[:] for ed in hd.data.edges]); kf = keep.astype(float); dg = np.maximum(np.bincount(e.ravel(), minlength=len(P)), 1)
for _ in range(6): a = np.zeros(len(P)); np.add.at(a, e[:, 0], kf[e[:, 1]]); np.add.at(a, e[:, 1], kf[e[:, 0]]); kf = .4 * kf + .6 * a / dg
keep = kf > .5
high = hd; low = hd.copy(); low.data = hd.data.copy(); bpy.context.scene.collection.objects.link(low); low.name = "low"
def drop(o, dead): bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.where(dead)[0]], context="VERTS"); bm.to_mesh(o.data); bm.free(); o.data.update()
drop(low, ~keep); bpy.context.view_layer.objects.active = low; bpy.ops.object.select_all(action="DESELECT"); low.select_set(True)
bm = bmesh.new(); bm.from_mesh(low.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0006)
# loose crumbs away
seen = set(); parts = []
for v0 in bm.verts:
    if v0 in seen: continue
    st, c = [v0], []; seen.add(v0)
    while st:
        a = st.pop(); c.append(a)
        for ed in a.link_edges:
            b = ed.other_vert(a)
            if b not in seen: seen.add(b); st.append(b)
    parts.append(c)
big = max(map(len, parts)); bmesh.ops.delete(bm, geom=[v_ for c in parts if len(c) < max(60, big * .004) for v_ in c], context="VERTS")
bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(low.data); bm.free(); print("parts", len(parts), "tris", len(low.data.polygons))
# the face keeps more triangles than the hair
Pl, Nl = arr(low); u, v = cam(Pl); eye0 = L2[[33, 133, 263, 362]].mean(0); fw = abs(L2[263, 0] - L2[33, 0]); zone = np.clip(1.3 - np.hypot((u - eye0[0]) / fw, (v - eye0[1] - fw * .45) / fw / 1.15), 0, 1) * (Nl[:, 1] < .1); zone = np.maximum(zone, .8 * (Pl[:, 2] > L3[[33, 263]][:, 2].mean() - .02)) if CR.get('bald') else zone; vg = low.vertex_groups.new(name="dense"); [vg.add([i], float(1 - .85 * z), "REPLACE") for i, z in enumerate(zone)]
md = low.modifiers.new("d", "DECIMATE"); md.ratio = 27000 / len(low.data.polygons); md.vertex_group = "dense"; md.vertex_group_factor = 1.0; md.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier="d"); low.vertex_groups.clear(); print("light tris", len(low.data.polygons))
# smooth the edge of the neck
bm = bmesh.new(); bm.from_mesh(low.data); lz = Pl[:, 2].min(); bv_ = [v_ for v_ in bm.verts if v_.is_boundary]
for _ in range(12):
    new = {v_: sum((ed.other_vert(v_).co for ed in v_.link_edges if ed.is_boundary), Vector()) / max(1, sum(ed.is_boundary for ed in v_.link_edges)) for v_ in bv_}
    for v_, c in new.items(): v_.co = v_.co.lerp(c, .5)
bm.verts.ensure_lookup_table(); Pz = np.array([v_.co for v_ in bm.verts]); uz, vz = cam(Pz); ez = np.zeros(len(Pz)); LID = [[33, 133, 159, 145], [263, 362, 386, 374]]
for q_ in LID: c_ = L2[q_].mean(0); ez = np.maximum(ez, np.clip(1.35 - np.hypot((uz - c_[0]) / (fw * .24), (vz - c_[1]) / (fw * .13)), 0, 1))
ez *= Pz[:, 1] < np.median(L3[ok][:, 1]) + .06; act_ = [v_ for v_ in bm.verts if ez[v_.index] > 0]
for _ in range(9):
    new = [sum((ed.other_vert(v_).co for ed in v_.link_edges), Vector()) / len(v_.link_edges) for v_ in act_]
    for v_, c in zip(act_, new): v_.co = v_.co.lerp(c, .5 * float(ez[v_.index]))
# freckles must not be bumps: calm forehead, cheeks and chin, but keep eyes, nose and mouth sharp
hull = L2[[10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]]; from matplotlib.path import Path as MP; feat = L2[[1, 2, 4, 5, 19, 94, 98, 327, 48, 278, 129, 358, 61, 291, 0, 17, 37, 267, 84, 314, 40, 270, 91, 321, 13, 14, 78, 308, 33, 133, 159, 145, 263, 362, 386, 374, 6, 197, 195, 168]]; Pz = np.array([v_.co for v_ in bm.verts]); uz, vz = cam(Pz); q_ = np.stack([uz, vz], 1); fz = MP(hull).contains_points(q_) * np.clip((cKDTree(feat).query(q_)[0] / fw - .06) / .08, 0, 1) * (Pz[:, 1] < np.median(L3[ok][:, 1]) + .09); act_ = [v_ for v_ in bm.verts if fz[v_.index] > 0]
for it_ in range(14):  # shrink and inflate in turn, so the shape of the face stays
    new = [sum((ed.other_vert(v_).co for ed in v_.link_edges), Vector()) / len(v_.link_edges) for v_ in act_]; lam = .55 if it_ % 2 == 0 else -.57
    for v_, c in zip(act_, new): v_.co = v_.co.lerp(c, lam * float(fz[v_.index]))
bm.to_mesh(low.data); bm.free(); bpy.ops.object.shade_smooth()
# ---- new texture layout: everything visible from the front in one piece, the rest unwrapped automatically
me = low.data; Pl, Nl = arr(low); T, _ = tris(low); T = np.array([p.vertices[:] for p in me.polygons]); c3 = Pl[T].mean(1); fn = np.cross(Pl[T[:, 1]] - Pl[T[:, 0]], Pl[T[:, 2]] - Pl[T[:, 0]]); fn /= np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-12); ey = cam.eye(); vw = ey - c3; vw /= np.linalg.norm(vw, axis=1, keepdims=True); bvl = BVHTree.FromPolygons(Pl.tolist(), T.tolist())
fcg = (fn * vw).sum(1); fcg = np.where(fcg == 0, 0, fcg); u, v = cam(Pl); uc, vc = u[T].mean(1), v[T].mean(1); infc = np.hypot((uc - eye0[0]) / fw, (vc - eye0[1] - fw * .4) / fw / 1.25) < .95
front = np.array([bvl.ray_cast(Vector(c + n_ * 1e-4), Vector(d))[0] is None if g > .16 else False for c, n_, d, g in zip(c3, fn, vw, fcg)])
adj = [[] for _ in T]; me.update(); ek = {}
for i, p in enumerate(me.polygons):
    for q_ in p.edge_keys: ek.setdefault(q_, []).append(i)
for a in ek.values():
    if len(a) == 2: adj[a[0]].append(a[1]); adj[a[1]].append(a[0])
for _ in range(4): front = np.array([(front[i] + sum(front[j] for j in adj[i]) >= 2) and fcg[i] > .05 if infc[i] else front[i] and sum(front[j] for j in adj[i]) >= 2 for i in range(len(T))])
start = [i for i in np.where(front & infc)[0]][0:1]; seedf = int(np.where(front & infc)[0][np.argmin(np.hypot(uc - eye0[0], vc - eye0[1] - fw * .3)[front & infc])]); isl = {seedf}; st = [seedf]
while st:
    a = st.pop()
    for b in adj[a]:
        if front[b] and b not in isl: isl.add(b); st.append(b)
isf = np.zeros(len(T), bool); isf[list(isl)] = True; print("front piece", isf.sum(), "of", len(T))
uvl = me.uv_layers[0]; me.polygons.foreach_set("select", ~isf); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_mode(type="FACE"); bpy.ops.object.mode_set(mode="OBJECT"); me.polygons.foreach_set("select", ~isf); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.uv.smart_project(angle_limit=math.radians(72), island_margin=.0); bpy.ops.object.mode_set(mode="OBJECT"); uvl = me.uv_layers[0]
UV = np.empty(len(me.loops) * 2, np.float32); uvl.data.foreach_get("uv", UV); UV = UV.reshape(-1, 2); LI = np.array([p.loop_indices[:] for p in me.polygons]); a3 = np.linalg.norm(np.cross(Pl[T[:, 1]] - Pl[T[:, 0]], Pl[T[:, 2]] - Pl[T[:, 0]]), axis=1) / 2; q2 = UV[LI]; a2 = np.abs((q2[:, 1, 0] - q2[:, 0, 0]) * (q2[:, 2, 1] - q2[:, 0, 1]) - (q2[:, 1, 1] - q2[:, 0, 1]) * (q2[:, 2, 0] - q2[:, 0, 0])) / 2; sc = math.sqrt(a3[~isf].sum() / max(a2[~isf].sum(), 1e-9)); UV[LI[~isf].ravel()] *= sc
ppm = cam.f / (cam.D + c3[isf][:, 1].mean()); fl = LI[isf].ravel(); fv = T[isf].ravel(); UV[fl, 0] = u[fv] / ppm * 1.55; UV[fl, 1] = -v[fv] / ppm * 1.55; uvl.data.foreach_set("uv", UV.ravel()); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.pack_islands(rotate=False, scale=True, margin_method="FRACTION", margin=.0025); bpy.ops.object.mode_set(mode="OBJECT")
uvl.data.foreach_get("uv", UV.reshape(-1)) if False else None; UV2 = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", UV2); UV2 = UV2.reshape(-1, 2); print("face piece size in texture", np.ptp(UV2[fl], 0).round(3))
# ---- textures of the light head, texel by texel from the scan
R = 2048; Ph, Nh = arr(high); Th, UVh = tris(high); bvh = BVHTree.FromPolygons(Ph.tolist(), Th.tolist())
from PIL import ImageDraw
def raster(UVt, R):
    """triangle index per texel, with a border of a few texels around every piece"""
    im_ = Image.new("I", (R, R), -1); d = ImageDraw.Draw(im_)
    for i, t_ in enumerate(UVt * R): d.polygon([(float(a), float(R - b)) for a, b in t_], fill=i, outline=i)
    idx = np.asarray(im_).copy()
    from scipy.ndimage import distance_transform_edt
    dist, ij = distance_transform_edt(idx < 0, return_indices=True); near = dist < 6; idx[near] = idx[ij[0][near], ij[1][near]]; return idx
def bake_uv(T, UVt, Pl, Nl, R):
    idx = raster(UVt, R); jy, jx = np.where(idx >= 0); f = idx[jy, jx]; pt = np.stack([(jx + .5) / R, 1 - (jy + .5) / R], 1); a, b, c = UVt[f, 0], UVt[f, 1], UVt[f, 2]; den = (b[:, 1] - c[:, 1]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 1] - c[:, 1]); den = np.where(np.abs(den) < 1e-14, 1e-14, den); l0 = ((b[:, 1] - c[:, 1]) * (pt[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (pt[:, 1] - c[:, 1])) / den; l1 = ((c[:, 1] - a[:, 1]) * (pt[:, 0] - c[:, 0]) + (a[:, 0] - c[:, 0]) * (pt[:, 1] - c[:, 1])) / den; BC = np.stack([l0, l1, 1 - l0 - l1], 1).clip(-1.5, 2.5); BC /= BC.sum(1, keepdims=True)
    X = (Pl[T[f]] * BC[..., None]).sum(1); Xn = (Nl[T[f]] * BC[..., None]).sum(1); Xn /= np.maximum(np.linalg.norm(Xn, axis=1, keepdims=True), 1e-9); return jy, jx, f, X, Xn
def tangent(P_, T_, U_): e1, e2 = P_[T_[:, 1]] - P_[T_[:, 0]], P_[T_[:, 2]] - P_[T_[:, 0]]; d1, d2 = U_[:, 1] - U_[:, 0], U_[:, 2] - U_[:, 0]; r_ = d1[:, 0] * d2[:, 1] - d2[:, 0] * d1[:, 1]; r_ = np.where(np.abs(r_) < 1e-14, 1e-14, r_); return (e1 * d2[:, 1:2] - e2 * d1[:, 1:2]) / r_[:, None], np.sign(r_)
def frame(tn, sg, n_): tn = tn - n_ * (tn * n_).sum(1, keepdims=True); tn /= np.maximum(np.linalg.norm(tn, axis=1, keepdims=True), 1e-12); return tn, np.cross(n_, tn) * sg[:, None]
def transfer(high, tex, X, Xn, f, T, UVt, Pl):
    """colour and surface detail of the dense model for every texel of the light one"""
    Ph, Nh = arr(high); Th, UVh = tris(high); bvh = BVHTree.FromPolygons(Ph.tolist(), Th.tolist()); hf = np.empty(len(X), int); hp_ = np.empty_like(X); fn_ = bvh.find_nearest
    for i in range(len(X)): g = fn_(X[i]); hf[i] = g[2]; hp_[i] = g[0]
    B = bary(hp_, Ph[Th[hf, 0]], Ph[Th[hf, 1]], Ph[Th[hf, 2]]); huv = (UVh[hf] * B[..., None]).sum(1); col = tb(tex, huv); nn = [n_ for n_ in high.data.materials[0].node_tree.nodes if n_.type == "NORMAL_MAP"]; nt = img(im=nn[0].inputs["Color"].links[0].from_node.image); nv = tb(nt, huv) * 2 - 1
    th_, sh_ = tangent(Ph, Th, UVh); hn = (Nh[Th[hf]] * B[..., None]).sum(1); hn /= np.maximum(np.linalg.norm(hn, axis=1, keepdims=True), 1e-9); tx, bx = frame(th_[hf], sh_[hf], hn); wn = tx * nv[:, :1] + bx * nv[:, 1:2] + hn * nv[:, 2:]; wn /= np.maximum(np.linalg.norm(wn, axis=1, keepdims=True), 1e-9)
    tl_, sl_ = tangent(Pl, T, UVt); tx, bx = frame(tl_[f], sl_[f], Xn); ln = np.stack([(wn * tx).sum(1), (wn * bx).sum(1), np.maximum((wn * Xn).sum(1), .15)], 1); return col, ln / np.linalg.norm(ln, axis=1, keepdims=True), bvh
UVt = UV2[LI]; jy, jx, f, X, Xn = bake_uv(T, UVt, Pl, Nl, R); print("texels", len(X), flush=True); col, ln, bvh = transfer(high, th, X, Xn, f, T, UVt, Pl)
# ---- photo on everything that the camera saw
V_ = ey - X; Vd = V_ / np.linalg.norm(V_, axis=1, keepdims=True); fc = (Xn * Vd).sum(1); vis = np.zeros(len(X)); q_ = np.where(fc > .1)[0]
for i in q_: vis[i] = bvh.ray_cast(X[i] + Xn[i] * .004 + Vd[i] * .004, Vd[i])[0] is None
im_ = np.zeros((R, R)); im_[jy, jx] = vis; v1 = gaussian_filter(im_, 2.5)[jy, jx]; v2 = gaussian_filter(im_, 11)[jy, jx]; u, v = cam(X); vis = np.clip((v1 - .55) / .4, 0, 1); oval = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]; ov = Image.new("L", (photo.shape[1], photo.shape[0])); ImageDraw.Draw(ov).polygon([tuple(q_) for q_ in L2[oval]], fill=255); ov = np.clip((gaussian_filter(np.asarray(ov) / 255., 22) - .35) / .5, 0, 1); inner = samp(ov[..., None], u, v)[:, 0] * np.clip((v2 - .1) / .25, 0, 1); vis = np.maximum(vis, inner); im_ = np.zeros((R, R)); im_[jy, jx] = fc; mk_ = np.zeros((R, R)); mk_[jy, jx] = 1; fcs = gaussian_filter(im_, 6)[jy, jx] / np.maximum(gaussian_filter(mk_, 6)[jy, jx], .05); fc = np.where(inner > .4, np.maximum(fc, fcs), fc); wt = np.clip((fc - .22 + .12 * inner) / .3, 0, 1) * vis
eyz = np.zeros(len(X))
for q_ in LID: c_ = L2[q_].mean(0); eyz = np.maximum(eyz, np.clip((1.25 - np.hypot((u - c_[0]) / (fw * .24), (v - c_[1]) / (fw * .13))) / .3, 0, 1))
ln = ln * (1 - .6 * inner[:, None]) + np.array([0, 0, .6]) * inner[:, None]; eyz *= fc > .12; wt = np.maximum(wt, eyz); ln = ln * (1 - .85 * eyz[:, None]) + np.array([0, 0, .85]) * eyz[:, None]
from scipy.ndimage import minimum_filter
Hp = photo.shape[0]; sd_ = np.concatenate([photo[:, :14], photo[:, -14:]], 1).mean(1)[:, None]; sd_[int(Hp * .45):] = sd_[int(Hp * .3):int(Hp * .45)].mean(0); fg = (gaussian_filter(np.abs(photo - sd_).max(-1), 1.5) > .05).astype(np.float32); fg = gaussian_filter(minimum_filter(fg, 15), 3); infa = np.hypot((u - eye0[0]) / fw, (v - eye0[1] - fw * .35) / fw / 1.2) < .8; wt = wt * np.where(infa, 1, np.clip(samp(fg[..., None], u, v)[:, 0] * 1.6 - .6, 0, 1)); pc = samp(photo, u, v)
from scipy.cluster.vq import kmeans2
k_ = wt > .9; cen, lab = kmeans2(col[k_].astype(np.float64)[::7], 5, seed=1, minit="++"); pk = pc[k_][::7]; ck = col[k_][::7]; G = np.array([np.clip(np.median(pk[lab == a_], 0) / np.maximum(np.median(ck[lab == a_], 0), .02), .55, 1.6) if (lab == a_).sum() > 40 else np.ones(3) for a_ in range(len(cen))]); d_ = ((col[:, None] - cen[None]) ** 2).sum(-1); w_ = 1 / (d_ + .0015) ** 2; w_ /= w_.sum(1, keepdims=True); col = col * (w_ @ G)
skin_ = np.median(pc[infa & (wt > .9)], 0); hz = (u > L2[:, 0].min() - fw) & (v < L2[10, 1] - fw * .15) & (wt > .8); hair_ = np.median(pc[hz], 0) if hz.sum() > 500 else skin_; print("skin", skin_.round(2), "hair", hair_.round(2), "photo share", round(float((wt > .5).mean()), 2))
if hair_.mean() < .35:  # pale smears of the photo background between dark hair
    pale = (col.min(-1) > .23) & (np.ptp(col, axis=1) < .10); col[pale] = hair_
col = col * (1 - wt[:, None]) + pc * wt[:, None]
# single dark strokes in the middle of skin (stray strands, bits of straps) take the skin around them
rg = np.random.default_rng(2); pick = rg.choice(len(X), min(90000, len(X)), replace=False); isk = lambda c_: (np.abs(c_ / np.maximum(c_.mean(-1, keepdims=True), .02) - skin_ / skin_.mean()).max(-1) < .28) & (c_.mean(-1) > skin_.mean() * .5) & (np.ptp(c_, axis=-1) > .2 * c_.mean(-1)); sp = isk(col[pick]); tk = cKDTree(X[pick]); bad = np.where((wt < .6) & ~isk(col))[0]; fixed = 0
for a_ in range(0, len(bad), 60000):
    b_ = bad[a_:a_ + 60000]; dd, jj = tk.query(X[b_], k=48, distance_upper_bound=.045 / s_scale); okj = np.isfinite(dd); jj = np.where(okj, jj, 0); q_ = sp[jj] & okj; share = q_.sum(1) / np.maximum(okj.sum(1), 1); g_ = share > .62; m_ = (col[pick][jj] * q_[..., None]).sum(1) / np.maximum(q_.sum(1), 1)[:, None]; col[b_[g_]] = m_[g_]; ln[b_[g_]] = [0, 0, 1]; fixed += int(g_.sum())
print("strokes fixed", fixed)
if CR.get("bald"):  # no hair hides the back of the head: one skin tone all around, only the pores stay
    zc, ze, yE = L3[152, 2], L3[[33, 263]][:, 2].mean(), np.nanmean(L3[[234, 454]][:, 1]); fh = (wt > .9) & (X[:, 2] > np.nanmean(L3[[105, 334]][:, 2]) + .02); tone = np.median(col[fh], 0); open_ = np.clip(np.maximum((X[:, 1] - yE - .004) / .016, (X[:, 2] - ze + .004) / .035), 0, 1); face_ = open_ <= 0; open_ *= np.clip(np.maximum((X[:, 1] - yE + .045) / .035, (X[:, 2] - np.nanmean(L3[[105, 334]][:, 2]) - .008) / .03), 0, 1); sc_ = np.where((open_ > 0) & (X[:, 2] > zc + .01))[0]; tk3 = cKDTree(X[pick]); lm3_ = np.zeros((len(sc_), 3))
    for a_ in range(0, len(sc_), 60000): b_ = sc_[a_:a_ + 60000]; jj = tk3.query(X[b_], k=60)[1]; lm3_[a_:a_ + 60000] = col[pick][jj].mean(1)
    pore = np.clip(col[sc_] / np.maximum(lm3_, .05), .8, 1.2); w3 = ((1 - wt[sc_]) * np.clip((X[sc_, 2] - zc - .01) / .03, 0, 1) * np.clip(1.6 - np.abs(lm3_ / np.maximum(lm3_.mean(1, keepdims=True), .02) - tone / tone.mean()).max(1) / .25, 0, 1) * open_[sc_])[:, None]; col[sc_] = col[sc_] * (1 - w3) + tone * (.9 + .1 * np.clip(fc[sc_] + .4, 0, 1))[:, None] * (1 + (pore - 1) * .7) * w3; print("bald tone", tone.round(2), len(sc_), round(float(w3.mean()), 2))
flat_ = isk(col) * (1 - inner) * .6; ln = ln * (1 - flat_[:, None]) + np.array([0, 0, 1.]) * flat_[:, None]
# the back of the head was never in the photo: skin-coloured patches there take the colour of the hair
if not isk(hair_[None])[0]:
    bk = (fc < .05) & (X[:, 1] > max(np.median(L3[ok][:, 1]) + .16, X[:, 1].min() + .6 * np.ptp(X[:, 1]))) & (X[:, 2] > L3[[61, 291]][:, 2].mean()) & (np.ptp(col, axis=1) > np.ptp(hair_) + .04); lb = col[bk].mean(-1, keepdims=True); col[bk] = np.clip(lb / max(np.median(lb), .05) * hair_ * .9, 0, 1) if bk.any() else col[bk]; print("back of head", int(bk.sum()))
if hair_.mean() < .35:  # the opposite: pale crumbs in the middle of dark hair
    ish = lambda c_: np.abs(c_ - hair_).max(-1) < .13; hp2 = ish(col[pick]); bad = np.where((inner < .05) & (wt < .97) & (col.mean(-1) > hair_.mean() + .10))[0]; n2 = 0
    for a_ in range(0, len(bad), 60000):
        b_ = bad[a_:a_ + 60000]; dd, jj = tk.query(X[b_], k=64, distance_upper_bound=.06); okj = np.isfinite(dd); jj = np.where(okj, jj, 0); q_ = hp2[jj] & okj; share = q_.sum(1) / np.maximum(okj.sum(1), 1); g_ = share > .45; m_ = (col[pick][jj] * q_[..., None]).sum(1) / np.maximum(q_.sum(1), 1)[:, None]; col[b_[g_]] = m_[g_]; n2 += int(g_.sum())
    top_ = ~isk(col) & (col.mean(-1) > hair_.mean() + .13) & (inner < .3) & (X[:, 2] > L3[[33, 263]][:, 2].mean() + .03); col[top_] = hair_ * (.85 + .3 * rg.random(int(top_.sum())))[:, None]
    print("pale crumbs fixed", n2, int(top_.sum()))
# ---- place the head on the body and let the edge of the neck run into it
low.data.transform(Matrix(np.block([[s * Rm, t[:, None]], [np.zeros((1, 3)), np.ones((1, 1))]]).tolist())); low.data.update(); Pw = toB(Pl); XB = toB(X); u_, v_ = proj(pb, Pb); y_ = v_ / 1.254; x_ = u_ / 1.254; kh = (CR["bchin"] - CR["btop"]) / (CR["chin"] - 50); hw = float(np.interp(ecut, NK[:, 0], NK[:, 2] - NK[:, 1])) / 2 * kh; lo = CR["bchin"] + (ecut - CR["chin"]) * kh
nz = (y_ > CR["bchin"] - 12) & (y_ < lo + 45) & (np.abs(x_ - 503) < hw * 1.12) & (Nb[:, 1] < .5); Tb, UVb = tris(bd); nt_ = nz[Tb].all(1); bvn = BVHTree.FromPolygons(Pb.tolist(), Tb[nt_].tolist()); nti = np.where(nt_)[0]; print("neck triangles", nt_.sum())
bme = bmesh.new(); bme.from_mesh(low.data); edge = np.array([v_.is_boundary for v_ in bme.verts]); bme.free(); us, vs = cam(Pl); ysc = (vs / k - 50) / 1.254; xsc = (us / k + 125.4) / 1.254; nhw = np.interp(ysc, NK[:, 0], (NK[:, 2] - NK[:, 1]) / 2); nmid = np.interp(ysc, NK[:, 0], (NK[:, 2] + NK[:, 1]) / 2); ind = np.clip((1.22 - np.abs(xsc - nmid) / nhw) / .12, 0, 1) * np.clip((ysc - CR["chin"] - 2) / 10, 0, 1); edge &= (ind > .5) & (ysc > CR["chin"] + 12); kd = cKDTree(Pw[edge]); BAND = .030 / (CR["hh"] / hh); dist = kd.query(Pw)[0]; wz = np.clip(1 - dist / BAND, 0, 1); wz = wz * wz * (3 - 2 * wz) * ind; moved = Pw.copy(); near_ = np.zeros(len(Pw))
for i in np.where(wz > 0)[0]:
    g = bvn.find_nearest(Pw[i])
    if g[0] is not None and g[3] < .05: nn_ = np.array(g[1]); nn_ = nn_ if nn_[1] < .3 else -nn_; moved[i] = Pw[i] + (np.array(g[0]) + nn_ * .0006 - Pw[i]) * wz[i]; near_[i] = g[3]
print("neck edge", edge.sum(), "gap mm", (np.median(near_[edge]) * 1000).round(1), (near_[edge].max() * 1000).round(1)); ee = np.array([ed_.vertices[:] for ed_ in low.data.edges]); dgn = np.maximum(np.bincount(ee.ravel(), minlength=len(Pw)), 1)[:, None]; hold = np.clip(wz * 4, 0, 1) * ~edge
grow = np.zeros(len(Pw)); np.maximum.at(grow, ee[:, 0], hold[ee[:, 1]]); np.maximum.at(grow, ee[:, 1], hold[ee[:, 0]]); hold = np.maximum(hold, grow * .6) * ~edge
for _ in range(14): a = np.zeros_like(moved); np.add.at(a, ee[:, 0], moved[ee[:, 1]]); np.add.at(a, ee[:, 1], moved[ee[:, 0]]); moved = moved + (a / dgn - moved) * (.5 * hold)[:, None]
low.data.vertices.foreach_set("co", moved.astype(np.float32).ravel()); low.data.update()
dt = kd.query(XB, distance_upper_bound=BAND * 1.3)[0]; wc = np.clip(1.15 - dt / (BAND * 1.1), 0, 1); wc = np.where(np.isfinite(dt), wc * wc * (3 - 2 * wc), 0); ii = np.where(wc > 0)[0]
