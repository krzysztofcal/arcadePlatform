# Joins the head scan and the body, projects the reference photos onto them, adds a skeleton and a seated pose
import bpy, bmesh, numpy as np, math, os, json
from mathutils import Vector, Quaternion, Matrix
from scipy.optimize import least_squares
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
WHO = os.environ.get("WHO", "man"); PF = {"man": "m", "lady": "l"}[WHO]
bpy.ops.wm.read_factory_settings(use_empty=True)
def img(path=None, im=None):
    im = im or bpy.data.images.load(path); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(h, w, 4)[..., :3][::-1].copy()   # row 0 = top, sRGB values
def load(n):
    old = set(bpy.data.objects); oi = set(bpy.data.images); bpy.ops.import_scene.gltf(filepath=f"/content/{n}.glb", merge_vertices=True)
    o = [x for x in bpy.data.objects if x not in old and x.type == "MESH"][0]; bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM"); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    base = [i for i in bpy.data.images if i not in oi and i.colorspace_settings.name == "sRGB"][0]; return o, img(im=base), base
def arr(o):
    me = o.data; P = np.array([v.co for v in me.vertices]); N = np.array([v.normal for v in me.vertices]); return P, N
def vcol(o, tex):
    me = o.data; uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2); vi = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", vi); c = np.zeros((len(me.vertices), 3), np.float32)
    H, W = tex.shape[:2]; c[vi] = tex[np.clip(((1 - uv[:, 1]) * H).astype(int), 0, H - 1), np.clip((uv[:, 0] * W).astype(int), 0, W - 1)]; return c
def samp(im, u, v):
    H, W = im.shape[:2]; u = np.clip(u, 0, W - 1.01); v = np.clip(v, 0, H - 1.01); x = u.astype(int); y = v.astype(int); fx = (u - x)[..., None]; fy = (v - y)[..., None]
    return (im[y, x] * (1 - fx) + im[y, x + 1] * fx) * (1 - fy) + (im[y + 1, x] * (1 - fx) + im[y + 1, x + 1] * fx) * fy
def proj(p, P): f, D, cx, cy, pt = p; c, s = math.cos(pt), math.sin(pt); y = P[:, 1] * c - P[:, 2] * s; z = P[:, 1] * s + P[:, 2] * c; d = y + D; return cx + f * P[:, 0] / d, cy - f * z / d
def fit(o, tex, photo, tag):
    """camera of the reference photo: match the generated colours with the photo"""
    P, N = arr(o); C = vcol(o, tex); H, W = photo.shape[:2]; bg = np.median(photo[:20].reshape(-1, 3), 0); m = np.abs(photo - bg).sum(-1) > .12; xs = np.where(m.any(0))[0]; ys = np.where(m.any(1))[0]
    vis = (N[:, 1] < -.55); i = np.random.default_rng(0).choice(np.where(vis)[0], min(9000, vis.sum()), replace=False); D = 4.0; ex = P[:, 0].max() - P[:, 0].min(); f = (xs[-1] - xs[0]) / ex * D
    p = np.array([f, D, (xs[0] + xs[-1]) / 2, ys[0] + f * P[:, 2].max() / D, 0.0]); sc = np.array([f * .02, 1.0, W * .01, H * .01, .02])
    for s in (24, 10, 4, 1.5):
        ph = np.stack([gaussian_filter(photo[..., k], s) for k in range(3)], -1); g = np.gradient(ph.mean(-1))
        def r(q):
            u, v = proj(p + q * sc, P[i]); a = samp(ph, u, v); b = C[i]; a = (a - a.mean(0)) / (a.std(0) + .02); bb = (b - b.mean(0)) / (b.std(0) + .02); return np.concatenate([(a - bb).ravel() * .3, q * .05])
        t = least_squares(r, np.zeros(5), loss="soft_l1", diff_step=.02, max_nfev=60); p = p + t.x * sc; p[1] = max(p[1], 1.2); print(tag, "blur", s, "cost", round(t.cost, 1), p.round(3), flush=True)
    return p
ph_h, ph_b = img(f"/content/{PF}head.png"), img(f"/content/{PF}body.png")
hd, th, ih = load(PF + "head"); bd, tb, ib = load(PF + "body"); ph = fit(hd, th, ph_h, "head"); pb = fit(bd, tb, ph_b, "body")
def bake(o, base, tex, photo, p, tag):
    """write the photo into the texture wherever the surface faces the camera"""
    me = o.data; P, N = arr(o); H, W = tex.shape[:2]; me.calc_loop_triangles(); from mathutils.bvhtree import BVHTree; bv = BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get()); cam = np.array([0, -p[1], 0]); c, s = math.cos(p[4]), math.sin(p[4]); cam = np.array([0, -p[1] * c, p[1] * s]); V = cam - P; L = np.linalg.norm(V, axis=1, keepdims=True); V = V / L
    fc = (N * V).sum(1); vis = np.zeros(len(P))
    for i in np.where(fc > .1)[0]: vis[i] = bv.ray_cast(Vector(P[i] + N[i] * .0015 + V[i] * .0015), Vector(V[i]))[0] is None
    for _ in range(2):  # shrink the visible area a little to avoid smears at outlines
        e = np.array([ed.vertices[:] for ed in me.edges]); mn = vis.copy(); np.minimum.at(mn, e[:, 0], vis[e[:, 1]]); np.minimum.at(mn, e[:, 1], vis[e[:, 0]]); vis = mn
    wt = np.clip((fc - .28) / .30, 0, 1) * vis; u, v = proj(p, P); uvl = me.uv_layers[0].data; UV = np.empty(len(me.loops) * 2, np.float32); uvl.foreach_get("uv", UV); UV = UV.reshape(-1, 2) * [W, -H] + [0, H]
    phc = samp(photo, u, v); k = wt > .9; C = vcol(o, tex); gain = np.array([np.polyfit(C[k][:, q], phc[k][:, q], 1) for q in range(3)]); gain[:, 0] = np.clip(gain[:, 0], .6, 1.6); print(tag, "photo share", round(float((wt > .5).mean()), 3), "gain", gain.round(2).tolist())
    out = tex * gain[:, 0] + gain[:, 1]; odd = (WHO == 'man') & (out.min(-1) > (.60 if tag == 'head' else .50)) & ((out.max(-1) - out.min(-1)) < (1 if tag == 'head' else .10)); out[odd] = [.66, .45, .36] if tag == 'head' else np.median(out[(out[..., 2] > out[..., 0]) & (out.max(-1) < .4)], 0); print(tag, 'odd', int(odd.sum())); T = np.array([t.vertices[:] for t in me.loop_triangles]); TL = np.array([t.loops[:] for t in me.loop_triangles]); act = np.where(wt[T].max(1) > 0)[0]
    for t in act:
        a, b, c_ = UV[TL[t]]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c_)).astype(int) - 1; x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c_)).astype(int) + 1; x0 = max(x0, 0); y0 = max(y0, 0); x1 = min(x1, W - 1); y1 = min(y1, H - 1)
        if x1 <= x0 or y1 <= y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); den = (b[1] - c_[1]) * (a[0] - c_[0]) + (c_[0] - b[0]) * (a[1] - c_[1])
        if abs(den) < 1e-9: continue
        l0 = ((b[1] - c_[1]) * (gx - c_[0]) + (c_[0] - b[0]) * (gy - c_[1])) / den; l1 = ((c_[1] - a[1]) * (gx - c_[0]) + (a[0] - c_[0]) * (gy - c_[1])) / den; l2 = 1 - l0 - l1; m = (l0 > -.12) & (l1 > -.12) & (l2 > -.12)
        if not m.any(): continue
        B = np.stack([l0[m], l1[m], l2[m]], 1); q = B @ np.stack([u[T[t]], v[T[t]]], 1); ww = np.clip(B @ wt[T[t]], 0, 1)[:, None]; iy, ix = np.where(m); iy += y0; ix += x0; out[iy, ix] = out[iy, ix] * (1 - ww) + samp(photo, q[:, 0], q[:, 1]) * ww
    a = np.ones((H, W, 4), np.float32); a[..., :3] = np.clip(out, 0, 1)[::-1]; base.pixels.foreach_set(a.ravel()); base.update(); base.pack(); return out
th = bake(hd, ih, th, ph_h, ph, "head"); tb = bake(bd, ib, tb, ph_b, pb, "body")
# align the head scan with the head of the body (similarity ICP on skin and hair)
def skin(o, tex):
    C = vcol(o, tex); s = ((C[:, 0] - C[:, 2]) > -.012).astype(float); e = np.array([ed.vertices[:] for ed in o.data.edges]); dg = np.bincount(e.ravel(), minlength=len(s))
    for _ in range(14): a = np.zeros(len(s)); np.add.at(a, e[:, 0], s[e[:, 1]]); np.add.at(a, e[:, 1], s[e[:, 0]]); s = .5 * s + .5 * a / np.maximum(dg, 1)
    return s > .5, e
def ladypart(o, tex, p, tag):
    P, _ = arr(o); C = vcol(o, tex); u, v = proj(p, P); warm = (C[:, 0] - C[:, 2]) > .10; e = np.array([ed.vertices[:] for ed in o.data.edges])
    if tag == "head": k = 1.254 * 1.8563; y = (v / 1.8563 - 50) / 1.254; x = (u / 1.8563 + 140) / 1.254; s = ((y < 690) & ~((C.min(1) > .62) & (y > 560) & (np.abs(x - 503) > 150))) | (warm & (C.min(1) < .56) & (np.abs(x - 503) < 160)) | ((C.max(1) < .35) & (y < 700) & (P[:, 1] > np.median(P[:, 1])))
    else: y = v / 1.254; x = u / 1.254; s = (y < 262) | (warm & (y < 286) & (np.abs(x - 500) < 75)); s &= np.abs(x - 500) < 110
    return s, e
def headpart(o, tex, zmin):
    s, e = skin(o, tex); P, _ = arr(o); s &= (np.abs(P[:, 0]) < .30) & (P[:, 2] > zmin); par = np.arange(len(P))
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for a, b in e[s[e[:, 0]] & s[e[:, 1]]]: ra, rb = find(a), find(b); par[ra] = rb
    top = np.where(s)[0][P[s][:, 2].argmax()]; r = find(top); return np.array([s[i] and find(i) == r for i in range(len(P))]), e
Pb, Nb = arr(bd); Ph, Nh = arr(hd); sb, eb_ = headpart(bd, tb, Pb[:, 2].max() - .36) if WHO == 'man' else ladypart(bd, tb, pb, 'body'); sh, eh = headpart(hd, th, -9) if WHO == 'man' else ladypart(hd, th, ph, 'head'); print("head verts body/scan", sb.sum(), sh.sum())
A = Pb[sb]; B = Ph[sh]; print('sizes', np.ptp(A, 0).round(3), np.ptp(B, 0).round(3)); wa = np.ptp(A[A[:, 2] > A[:, 2].max() - .2][:, 0]); wb = np.ptp(B[:, 0]); s = wa / wb; Rm = np.eye(3); t = np.array([0, np.median(A[:, 1]) - s * np.median(B[:, 1]), A[:, 2].max() - s * B[:, 2].max()]); kd = cKDTree(A); Bs = B[:: max(1, len(B) // 6000)]
for it in range(60):
    q = (s * (Rm @ Bs.T)).T + t; d, j = kd.query(q); k = d < np.quantile(d, .8); X, Y = Bs[k], A[j[k]]; mx, my = X.mean(0), Y.mean(0); U, D_, Vt = np.linalg.svd((Y - my).T @ (X - mx)); E = np.diag([1, 1, np.sign(np.linalg.det(U @ Vt))]); Rm = U @ E @ Vt; s = np.clip((D_ * np.diag(E)).sum() / ((X - mx) ** 2).sum(), .9 * wa / wb, 1.12 * wa / wb); t = my - s * Rm @ mx
print("icp scale", round(float(s), 4), "err mm-ish", round(float(np.median(d) * 1000), 2)); mw = Matrix(np.block([[s * Rm, t[:, None]], [np.zeros((1, 3)), np.ones((1, 1))]]).tolist()); hd.data.transform(mw); hd.data.update()
def ring(sel, e, n):
    sel = sel.copy()
    for _ in range(abs(n)):
        o = sel.copy()
        if n > 0: o[e[sel[e[:, 1]], 0]] = True; o[e[sel[e[:, 0]], 1]] = True
        else: o[e[~sel[e[:, 1]], 0]] = False; o[e[~sel[e[:, 0]], 1]] = False
        sel = o
    return sel
def drop(o, dead):
    bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.where(dead)[0]], context="VERTS"); bm.to_mesh(o.data); bm.free(); o.data.update()
drop(bd, ring(sb, eb_, -3)); drop(hd, ~ring(sh, eh, 1 if WHO == 'man' else 3)); hd.name = "man_head"; bd.name = "man_body"; print("kept", len(hd.data.vertices), len(bd.data.vertices))
for o, n in ((hd, "man_head"), (bd, "man_body")): o.data.materials[0].name = n; o.data.name = n
W0 = np.array([v.co for v in bd.data.vertices]); np.savez("/content/man_fit.npz", ph=ph, pb=pb, s=s, R=Rm, t=t); bpy.ops.wm.save_as_mainfile(filepath="/content/man.blend")
bpy.ops.object.select_all(action="SELECT"); bpy.ops.export_scene.gltf(filepath="/content/man_join.glb", export_format="GLB", export_image_format="JPEG", export_jpeg_quality=93, export_animations=False)
