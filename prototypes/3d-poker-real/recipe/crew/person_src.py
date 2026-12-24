# Joins the head scan and the body, projects the reference photos onto them, adds a skeleton and a seated pose
import bpy, bmesh, numpy as np, math, os, json
from mathutils import Vector, Quaternion, Matrix
from scipy.optimize import least_squares
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
WHO = os.environ.get("WHO", "man"); PF = WHO + "_"; CR = json.load(open("/content/crew.json"))[WHO]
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
    """camera of the reference photo: match the generated colours with the photo, mostly on the face"""
    P, N = arr(o); C = vcol(o, tex); H, W = photo.shape[:2]; side = np.concatenate([photo[:, :14], photo[:, -14:]], 1).mean(1)[:, None]; side[int(H * .45):] = side[int(H * .3):int(H * .45)].mean(0); d = np.abs(photo - side).max(-1); d = gaussian_filter(d, 3); m = d > .055; cols = m[: int(H * .5)].sum(0); rows = np.where(m[:, int(W * .4):int(W * .6)].mean(1) > .25)[0]; top = rows[0]
    if tag == "body": fx = np.where(m[int(H * .5):].sum(0) > 6)[0]; x0, x1 = fx[0], fx[-1]
    else: x0, x1 = 0, W - 1
    ex = np.ptp(P[:, 0]); ez = np.ptp(P[:, 2]); D = 2.0; f = (x1 - x0) / ex * D; mc = (P[:, 0].max() + P[:, 0].min()) / 2
    zcut = P[:, 2].max() - ez * (.62 if tag == "head" else 2); vis = (N[:, 1] < -.5) & (P[:, 2] > zcut); e = np.array([ed.vertices[:] for ed in o.data.edges]); dg = np.maximum(np.bincount(e.ravel(), minlength=len(P)), 1)[:, None]; Cs = C.copy()
    for _ in range(14): a = np.zeros_like(Cs); np.add.at(a, e[:, 0], Cs[e[:, 1]]); np.add.at(a, e[:, 1], Cs[e[:, 0]]); Cs = .4 * Cs + .6 * a / dg
    hp = C - Cs; rng = np.random.default_rng(0); i = rng.choice(np.where(vis)[0], min(12000, vis.sum()), replace=False); best = None; print(tag, "box", x0, x1, top, "points", len(i))
    ph = {s: np.stack([gaussian_filter(photo[..., k], s) for k in range(3)], -1) for s in (12, 5, 2)}; sc = np.array([f * .02, .5, W * .008, H * .008, .025])
    def solve(p, s, prior, n):
        def r(q):
            u, v = proj(p + q * sc, P[i]); a = samp(ph[s], u, v); b = C[i]; a = (a - a.mean(0)) / (a.std(0) + .02); bb = (b - b.mean(0)) / (b.std(0) + .02); h1 = (samp(ph[s], u, v) - samp(ph[12], u, v)).mean(-1); h2 = hp[i].mean(-1); h1 = h1 / (h1.std() + .004); h2 = h2 / (h2.std() + .004); return np.concatenate([(a - bb).ravel() * .3, (h1 - h2) * (.0 if s == 12 else .45), q * prior])
        t = least_squares(r, np.zeros(5), loss="soft_l1", diff_step=.04, max_nfev=n); q = p + t.x * sc; q[1] = max(q[1], 1.1); return q, float(np.mean(np.minimum(np.abs(r(t.x)[:-5]), 1)))
    for pt in (-.20, -.14, -.08, -.02, .05):
        for k in (.96, 1.0, 1.04):
            p = np.array([f * k, D, (x0 + x1) / 2 - f * k * mc / D, top + f * k * P[:, 2].max() / D, pt]); q, c = solve(p, 12, 1.5, 14)
            if best is None or c < best[1]: best = (q, c)
    q, c = best
    for s_ in (5, 5, 2): q, c = solve(q, s_, .6, 50)
    print(tag, "fit", q.round(3), "mean residual", round(c, 4), flush=True); return q
ph_h, ph_b = img(f"/content/{PF}head.png"), img(f"/content/{PF}body.png")
hd, th, ih = load(PF + "head"); bd, tb, ib = load(PF + "body"); ph = fit(hd, th, ph_h, "head"); pb = fit(bd, tb, ph_b, "body")
def bake(o, base, tex, photo, p, tag):
    """write the photo into the texture wherever the surface faces the camera"""
    me = o.data; P, N = arr(o); H, W = tex.shape[:2]; me.calc_loop_triangles(); from mathutils.bvhtree import BVHTree; bv = BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get()); cam = np.array([0, -p[1], 0]); c, s = math.cos(p[4]), math.sin(p[4]); cam = np.array([0, -p[1] * c, p[1] * s]); V = cam - P; L = np.linalg.norm(V, axis=1, keepdims=True); V = V / L
    fc = (N * V).sum(1); vis = np.zeros(len(P))
    for i in np.where(fc > .1)[0]: vis[i] = bv.ray_cast(Vector(P[i] + N[i] * .0015 + V[i] * .0015), Vector(V[i]))[0] is None
    e = np.array([ed.vertices[:] for ed in me.edges]); dgv = np.maximum(np.bincount(e.ravel(), minlength=len(P)), 1); ok = fc > .1
    for _ in range(6): av = np.zeros(len(P)); np.add.at(av, e[:, 0], vis[e[:, 1]]); np.add.at(av, e[:, 1], vis[e[:, 0]]); vis = np.where(ok, ((vis + av / dgv) > (.62 if _ < 3 else 1.0)).astype(float), 0)
    for _ in range(2):  # shrink the visible area a little to avoid smears at outlines
        e = np.array([ed.vertices[:] for ed in me.edges]); mn = vis.copy(); np.minimum.at(mn, e[:, 0], vis[e[:, 1]]); np.minimum.at(mn, e[:, 1], vis[e[:, 0]]); vis = mn
    wt = np.clip((fc - .28) / .30, 0, 1) * vis
    if WHO not in ('man', 'lady'):  # never take the background of the photo
        from scipy.ndimage import minimum_filter
        Hp = photo.shape[0]; sd_ = np.concatenate([photo[:, :14], photo[:, -14:]], 1).mean(1)[:, None]; sd_[int(Hp * .45):] = sd_[int(Hp * .3):int(Hp * .45)].mean(0); fg = (gaussian_filter(np.abs(photo - sd_).max(-1), 1.5) > .05).astype(np.float32); fg = gaussian_filter(minimum_filter(fg, 9 if tag == 'body' else 15), 3); u0, v0 = proj(p, P); wt = wt * np.clip(samp(fg[..., None], u0, v0)[:, 0] * 1.6 - .6, 0, 1)
    u, v = proj(p, P); uvl = me.uv_layers[0].data; UV = np.empty(len(me.loops) * 2, np.float32); uvl.foreach_get("uv", UV); UV = UV.reshape(-1, 2) * [W, -H] + [0, H]
    phc = samp(photo, u, v); k = wt > .9; C = vcol(o, tex); from scipy.cluster.vq import kmeans2
    cen, lab = kmeans2(C[k].astype(np.float64), 6 if tag == 'body' else 5, seed=1, minit='++'); G = np.array([np.clip(np.median(phc[k][lab == q_], 0) / np.maximum(np.median(C[k][lab == q_], 0), .02), .55, 1.8) if (lab == q_).sum() > 40 else np.ones(3) for q_ in range(len(cen))]); print(tag, "photo share", round(float((wt > .5).mean()), 3), "colours", np.hstack([cen, G]).round(2).tolist())
    out = np.empty_like(tex)
    for r0 in range(0, H, 256):
        b_ = tex[r0:r0 + 256].reshape(-1, 3); d_ = ((b_[:, None] - cen[None]) ** 2).sum(-1); w_ = 1 / (d_ + .0015) ** 2; w_ /= w_.sum(1, keepdims=True); out[r0:r0 + 256] = (b_ * (w_ @ G)).reshape(-1, W, 3).astype(np.float32)
    if tag == 'head' and WHO not in ('man', 'grandma'):
        ne = (out.min(-1) > .40) & ((out.max(-1) - out.min(-1)) < .13); dark = gaussian_filter(out.mean(-1), 14) < .30; skin_ = np.median(phc[k][(phc[k][:, 0] - phc[k][:, 2]) > .1], 0); hair_ = np.median(out[out.mean(-1) < .22], 0) if (out.mean(-1) < .22).any() else skin_; out[ne & ~dark] = skin_; out[ne & dark] = hair_
    odd = (WHO == 'man') & (out.min(-1) > (.60 if tag == 'head' else .50)) & ((out.max(-1) - out.min(-1)) < (1 if tag == 'head' else .10)); out[odd] = [.66, .45, .36] if tag == 'head' else np.median(out[(out[..., 2] > out[..., 0]) & (out.max(-1) < .4)], 0); print(tag, 'odd', int(odd.sum())); T = np.array([t.vertices[:] for t in me.loop_triangles]); TL = np.array([t.loops[:] for t in me.loop_triangles]); act = np.where(wt[T].max(1) > 0)[0]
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
    P, N_ = arr(o); u, v = proj(p, P); e = np.array([ed.vertices[:] for ed in o.data.edges])
    if tag == "head":
        k = 1.8022; y = (v / k - 50) / 1.254; x = (u / k + 125.4) / 1.254; N = np.array(CR["neck"], float); l = np.interp(y, N[:, 0], N[:, 1]); r = np.interp(y, N[:, 0], N[:, 2]); ny = P[(y > CR["chin"] - 40) & (np.abs(x - 505) < 120)][:, 1]; mid = (ny.min() + ny.max()) / 2 if len(ny) else 0
        s = (y < CR["side"]) | ((y < N[-1, 0]) & (x > l) & (x < r) & (P[:, 1] < mid))
    else: y = v / 1.254; x = u / 1.254; low = CR["bchin"] + .72 * (CR["neck"][-1][0] - CR["chin"]) * (CR["bchin"] - CR["btop"]) / (CR["chin"] - 50); hw = (CR["neck"][-1][2] - CR["neck"][-1][1]) / 2 * (CR["bchin"] - CR["btop"]) / (CR["chin"] - 50); s = ((y < CR["bchin"] - 4) & (np.abs(x - 500) < CR.get("wide", 115))) | ((y < low) & (np.abs(x - 503) < hw) & (N_[:, 1] < .3))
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
if WHO not in ('man', 'lady'):
    # the body's own neck sinks a little below the neck of the scan, so the two never fight for the surface
    u_, v_ = proj(pb, Pb); y_ = v_ / 1.254; x_ = u_ / 1.254; kh = (CR["bchin"] - CR["btop"]) / (CR["chin"] - 50); lo_ = CR["bchin"] + .72 * (CR["neck"][-1][0] - CR["chin"]) * kh; hw_ = (CR["neck"][-1][2] - CR["neck"][-1][1]) / 2 * kh
    z_ = (y_ > CR["bchin"] - 40) & (y_ < lo_ + 30) & (np.abs(x_ - 503) < hw_ * 1.25); ax_ = Pb[z_].mean(0) if z_.any() else np.zeros(3); fade = np.clip((lo_ + 30 - y_) / 26, 0, 1); dv = np.stack([ax_[0] - Pb[:, 0], ax_[1] - Pb[:, 1]], 1); dv /= np.maximum(np.linalg.norm(dv, axis=1, keepdims=True), 1e-6)
    for i_ in np.where(z_)[0]: bd.data.vertices[i_].co.x += dv[i_, 0] * .011 * fade[i_]; bd.data.vertices[i_].co.y += dv[i_, 1] * .011 * fade[i_]
drop(bd, ring(sb, eb_, -3 if WHO in ('man', 'lady') else -2)); drop(hd, ~ring(sh, eh, 1 if WHO == 'man' else 3)); hd.name = "man_head"; bd.name = "man_body"; print("kept", len(hd.data.vertices), len(bd.data.vertices))
for o, n in ((hd, "man_head"), (bd, "man_body")): o.data.materials[0].name = n; o.data.name = n
W0 = np.array([v.co for v in bd.data.vertices]); np.savez("/content/man_fit.npz", ph=ph, pb=pb, s=s, R=Rm, t=t); bpy.ops.wm.save_as_mainfile(filepath="/content/man.blend")
bpy.ops.object.select_all(action="SELECT"); bpy.ops.export_scene.gltf(filepath="/content/man_join.glb", export_format="GLB", export_image_format="JPEG", export_jpeg_quality=93, export_animations=False)
