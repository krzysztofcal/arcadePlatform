"""One hand: the MakeHuman base mesh (CC0: anatomy, five fingers, skin weights) with skin taken from our own reference photo.
hand2.py <data dir> <name> <out dir>   data dir: mh/ (base.obj, default.mhskel, default_weights.mhw, *.target), dl/ (skins), hand.task, <name>.png"""
import json, sys, os, math, struct
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, distance_transform_edt, map_coordinates, label, binary_fill_holes, binary_erosion
from scipy.interpolate import RBFInterpolator

D, WHO, OUT = sys.argv[1:4]
# size (wrist to the middle fingertip, m), shape of the mesh, how much of the photo's fine relief
WHAT = {
    "h_man": (.190, [("caucasian-male-young", 1), ("universal-male-young-averagemuscle-averageweight", 1)], 1.0),
    "h_dark": (.190, [("african-male-young", 1), ("universal-male-young-averagemuscle-averageweight", 1)], .8),
    "h_lady": (.176, [("caucasian-female-young", 1), ("universal-female-young-averagemuscle-averageweight", 1)], .5),
    "h_old": (.174, [("caucasian-female-old", .7), ("caucasian-female-young", .3), ("universal-female-old-averagemuscle-averageweight", .7), ("universal-female-young-averagemuscle-averageweight", .3), ("jujube_knobby_knuckles", .35)], 1.0),
}[WHO]
SIZE, SHAPE, RELIEF = WHAT
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)

# ---- mesh, weights, joints
V, U, F, g = [], [], [], ""
for l in open(D + "/mh/base.obj"):
    p = l.split()
    if not p: continue
    if p[0] == "v": V.append([float(x) for x in p[1:4]])
    elif p[0] == "vt": U.append([float(x) for x in p[1:3]])
    elif p[0] == "g": g = p[1]
    elif p[0] == "f" and g == "body": F.append([[int(y) for y in x.split("/")[:2]] for x in p[1:]])
V, U, F = np.array(V), np.array(U), np.array(F) - 1
for n, k in SHAPE:
    for l in open(f"{D}/mh/{n}.target"):
        p = l.split()
        if len(p) == 4 and p[0][0] != "#": V[int(p[0])] += k * np.array([float(x) for x in p[1:]])
sk = json.load(open(D + "/mh/default.mhskel")); mw = json.load(open(D + "/mh/default_weights.mhw"))["weights"]
at = lambda n: V[sk["joints"][n]].mean(0)
NAMES = ["palm", "fore"] + [n + k for n in ("t", "f1", "f2", "f3", "f4") for k in "abc"]
bone = {"wrist.R": 0, "lowerarm02.R": 1, "lowerarm01.R": 1, **{f"metacarpal{i}.R": 0 for i in range(1, 5)}, **{f"finger{i + 1}-{k + 1}.R": 2 + 3 * i + k for i in range(5) for k in range(3)}}
W = np.zeros((len(V), len(NAMES)))
for n, i in bone.items():
    for v, w in mw[n]: W[v, i] += w
J = np.zeros((21, 3)); J[0] = at("wrist.R____head")
for i in range(5):
    for k in range(3): J[1 + 4 * i + k] = at(f"finger{i + 1}-{k + 1}.R____head")
    J[4 + 4 * i] = at(f"finger{i + 1}-3.R____tail")
# hand space: fingers along +y, little finger towards +x, back of the hand towards +z
y = unit(J[9] - J[0]); x = J[17] - J[5]; x = unit(x - y * (x @ y)); z = np.cross(x, y); R = np.stack([x, y, z]); s = SIZE / np.linalg.norm(J[12] - J[0])
V = (V - J[0]) @ R.T * s; J = (J - J[0]) @ R.T * s
keep = (W[F[:, :, 0]].sum(-1) > .6).all(1) & (V[F[:, :, 0]][:, :, 1] > -.36 * SIZE).all(1); F = F[keep]
used, inv = np.unique(F[:, :, 0], return_inverse=True); FV = inv.reshape(F.shape[:2]); V, W = V[used], W[used]; W /= W.sum(1, keepdims=True); FT = F[:, :, 1]
tri = np.concatenate([FV[:, [0, 1, 2]], FV[:, [0, 2, 3]]]); trt = np.concatenate([FT[:, [0, 1, 2]], FT[:, [0, 2, 3]]])
def normals(P):
    n = np.zeros_like(P); c = np.cross(P[tri[:, 1]] - P[tri[:, 0]], P[tri[:, 2]] - P[tri[:, 0]])
    for k in range(3): np.add.at(n, tri[:, k], c)
    return unit(n)
N = normals(V)
if N[np.argmax(V[:, 2])][2] < 0: raise SystemExit("back of the hand is on the wrong side")

# ---- which way every finger bends, and where its pad is
def palmar(i):
    a = 1 + 4 * i; d = unit(J[a + 3] - J[a]); q = np.array([0, 0, -1.])
    if i == 0:  # the nail of the thumb looks away from its pad
        m = W[:, 2 + 2] > .95; c = V[m]; e = np.linalg.eigh(np.cov((c - c.mean(0)).T))[1]; q = e[:, 0]  # the end of a thumb is flat: its thinnest direction
        if q @ np.array([.6, 0, -.8]) < 0: q = -q
    return unit(q - d * (q @ d))
PALM = [palmar(i) for i in range(5)]
thick = np.zeros(21)
for i in range(5):
    a = 1 + 4 * i; m = W[:, 2 + 3 * i:5 + 3 * i].sum(1) > .5
    end = unit(J[a + 3] - J[a + 2]); t = (V[m] - J[a + 2]) @ end; far = t.max(); near = V[m][(t > far - .014) & (t < far - .004)]; h = (near - J[a + 2]) @ PALM[i]; r = (h.max() - h.min()) / 2
    J[a + 3] = J[a + 2] + end * (far - .8 * r) + PALM[i] * ((h.max() + h.min()) / 2 - end @ PALM[i] * 0); thick[a + 3] = 2 * r
    for k in range(3): q = V[m if k else slice(None)]; c = q[np.linalg.norm(q - J[a + k], axis=1) < (.016 if k else .02)]; h = (c - J[a + k]) @ PALM[i]; thick[a + k] = 2 * max(h.max(), .005)
c = V[np.abs(V[:, 1]) < .012]; thick[0] = 2 * abs(c[:, 2].min()); print(WHO, "tris", len(tri), "lengths", [round(float(np.linalg.norm(J[4 + 4 * i] - J[1 + 4 * i])), 4) for i in range(5)], "tip radius", (thick[4::4] / 2).round(4), "thumb pad", PALM[0].round(2))

# ---- photo: joints and outline
photo = np.asarray(Image.open(f"{D}/{WHO}.png").convert("RGB")).astype(np.float32) / 255; Hp, Wp = photo.shape[:2]
def joints2d():
    import mediapipe as mp
    from mediapipe.tasks.python import vision, BaseOptions
    d = vision.HandLandmarker.create_from_options(vision.HandLandmarkerOptions(base_options=BaseOptions(model_asset_path=D + "/hand.task"), num_hands=1, min_hand_detection_confidence=.05, min_hand_presence_confidence=.05))
    for pad in (.5, .3, .8, .15):
        n = int(max(Hp, Wp) * (1 + 2 * pad)); big = np.empty((n, n, 3)); big[:] = photo[:6].mean((0, 1)); y0, x0 = (n - Hp) // 2, (n - Wp) // 2; big[y0:y0 + Hp, x0:x0 + Wp] = photo
        r = d.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(np.asarray(Image.fromarray((big * 255).astype(np.uint8)).resize((768, 768))))))
        if r.hand_landmarks: return np.array([(p.x * n - x0, p.y * n - y0) for p in r.hand_landmarks[0]])
    raise SystemExit("no hand in the photo")
cache = f"{D}/{WHO}.joints.json"
if not os.path.exists(cache): json.dump(joints2d().tolist(), open(cache, "w"))
L = np.array(json.load(open(cache)))
bg = np.concatenate([photo[:, :12], photo[:, -12:]], 1).mean((0, 1)); mk = gaussian_filter(np.abs(photo - bg).max(-1), 1.5) > .08; lb, n = label(mk); mk = binary_fill_holes(lb == np.argmax(np.bincount(lb.ravel())[1:]) + 1)
def march(mask, p, d, most):  # way from p along d to the outline
    for q in np.arange(0, most, 1.):
        a = p + d * q; i, j = int(round(a[1])), int(round(a[0]))
        if not (0 <= i < mask.shape[0] and 0 <= j < mask.shape[1]): return None
        if not mask[i, j]: return q
    return None

# ---- the mesh takes the pose of the photo (flat hand), so that a straight projection fits
px = np.linalg.norm(L[9] - L[0]) / np.linalg.norm(J[9] - J[0]); L3 = np.stack([(L[:, 0] - L[0, 0]) / px, -(L[:, 1] - L[0, 1]) / px], 1)
turn = math.atan2(*(L3[9])) ; ct, st = math.cos(turn), math.sin(turn); to2 = lambda q: q @ np.array([[ct, st], [-st, ct]]); L3 = to2(L3)  # middle finger's knuckle straight above the wrist
def basis(d, n): f = unit(d); q = unit(n - f * (n @ f)); return np.stack([q, f, np.cross(q, f)], 1)
M = np.zeros((len(NAMES), 4, 4)); M[:] = np.eye(4)
for i in range(5):
    a = 1 + 4 * i; p = np.append(J[a][:2], J[a][2]) if i else J[a].copy()
    for k in range(3):
        dirn = np.append(L3[a + k + 1] - L3[a + k], 0); back = np.array([0, 0, -1.]) if i else unit(np.array([.35, .1, -1.]))
        Q = basis(dirn, back) @ basis(J[a + k + 1] - J[a + k], PALM[i]).T; m = np.eye(4); m[:3, :3] = Q; m[:3, 3] = p - Q @ J[a + k]; M[2 + 3 * i + k] = m; p = (m @ np.append(J[a + k + 1], 1))[:3]
flat = lambda P, w: np.einsum("nb,bij,nj->ni", w, M, np.concatenate([P, np.ones((len(P), 1))], 1))[:, :3]
VF, NF = flat(V, W), None; NF = normals(VF); JF = np.zeros((21, 3)); JF[0] = J[0]
for i in range(5):
    a = 1 + 4 * i; JF[a] = J[a]
    for k in range(3): JF[a + k + 1] = (M[2 + 3 * i + k] @ np.append(J[a + k + 1], 1))[:3]
# outline of the flat mesh
G = 6000.; o0 = VF[:, :2].min(0) - .01; dim = np.ceil((VF[:, :2].max(0) - o0 + .01) * G).astype(int); im = Image.new("L", tuple(dim)); dr = ImageDraw.Draw(im); q = (VF[:, :2] - o0) * G; [dr.polygon([tuple(q[v]) for v in t], fill=255, outline=255) for t in tri]; mm = np.asarray(im) > 0
A, B = [], []  # points of the flat mesh and of the photo that belong together
def pair(a, b): A.append(a / G + o0); B.append(b)
for i in range(5):
    a = 1 + 4 * i; mj, pj = (JF[a:a + 4, :2] - o0) * G, L[a:a + 4]
    for k in range(0 if i else 1, 3):
        dm, dp = unit(mj[k + 1] - mj[k]), unit(pj[k + 1] - pj[k]); sm, sp = np.array([dm[1], -dm[0]]), np.array([-dp[1], dp[0]])
        for t in np.linspace(0, 1, 5)[(3 if k == 0 else 1):]:
            p1, p2 = mj[k] + t * (mj[k + 1] - mj[k]), pj[k] + t * (pj[k + 1] - pj[k]); side = []
            for e in (1, -1):
                r1, r2 = march(mm, p1, e * sm, .016 * G), march(mk, p2, e * sp, .016 * px)
                if r1 and r2: pair(p1 + e * sm * r1, p2 + e * sp * r2); side.append((p1 + e * sm * r1, p2 + e * sp * r2))
            if len(side) == 2: pair((side[0][0] + side[1][0]) / 2, (side[0][1] + side[1][1]) / 2)
            else: pair(p1, p2)
    dm, dp = unit(mj[3] - mj[2]), unit(pj[3] - pj[2]); r1, r2 = march(mm, mj[3], dm, .03 * G), march(mk, pj[3], dp, .03 * px)
    if r1 and r2: pair(mj[3] + dm * r1, pj[3] + dp * r2)
for i in (0, 1, 5, 9, 13, 17): pair((JF[i, :2] - o0) * G, L[i])
for e in (1, -1):  # wrist and the edge of the palm
    for f0 in (-.25, 0, .3, .6):
        if e < 0 and f0 > .1: continue
        p1 = (JF[0, :2] * (1 - f0) + JF[9 if f0 >= 0 else 9, :2] * f0 - o0) * G; p2 = L[0] * (1 - f0) + L[9] * f0; u = unit(L[9] - L[0]); r1, r2 = march(mm, p1, np.array([e, 0.]), .07 * G), march(mk, p2, e * np.array([-u[1], u[0]]), .07 * px)
        if r1 and r2: pair(p1 + np.array([e * r1, 0]), p2 + e * np.array([-u[1], u[0]]) * r2)
A, B = np.array(A), np.array(B); _u, ui = np.unique(A.round(4), axis=0, return_index=True); A, B = A[ui], B[ui]; warp = RBFInterpolator(A * 10, B, kernel="thin_plate_spline", smoothing=.01); print("fit px", np.abs(warp(A * 10) - B).mean().round(2), "points", len(A))

# ---- texture
# two flat pieces, back and palm, as seen in the pose of the photo: fingers keep their full length in the picture
RT = 1024; fn = unit(np.cross(VF[tri[:, 1]] - VF[tri[:, 0]], VF[tri[:, 2]] - VF[tri[:, 0]])); ek = {}
for i, t in enumerate(tri):
    for a, b in ((0, 1), (1, 2), (2, 0)): ek.setdefault((min(t[a], t[b]), max(t[a], t[b])), []).append(i)
adj = [[] for _ in tri]; [(adj[e[0]].append(e[1]), adj[e[1]].append(e[0])) for e in ek.values() if len(e) == 2]
sc = fn[:, 2].copy()
for _ in range(2): sc = np.array([.5 * sc[i] + .5 * (sc[adj[i]].mean() if adj[i] else sc[i]) for i in range(len(sc))])
back = sc > 0
for want in (True, False, True):  # no small islands
    seen = np.zeros(len(tri), bool); parts = []
    for i in np.where(back == want)[0]:
        if seen[i]: continue
        todo, c = [i], []; seen[i] = True
        while todo:
            a = todo.pop(); c.append(a)
            for b in adj[a]:
                if back[b] == want and not seen[b]: seen[b] = True; todo.append(b)
        parts.append(c)
    for c in sorted(parts, key=len, reverse=True)[1:]: back[c] = not want
wide, tall = np.ptp(VF[:, 0]), np.ptp(VF[:, 1]); kx, ky = .484 / wide, .984 / tall; nv = len(V); x0, y0 = VF[:, 0].min(), VF[:, 1].min()
UN = np.concatenate([np.stack([.008 + (VF[:, 0] - x0) * kx, .008 + (VF[:, 1] - y0) * ky], 1), np.stack([.508 + (x0 + wide - VF[:, 0]) * kx, .008 + (VF[:, 1] - y0) * ky], 1)]); tn = tri + np.where(back, 0, nv)[:, None]; uv01 = UN[tn]
jy, jx, tid, bc = [], [], [], []
for t, q in enumerate(uv01 * RT):
    a, b = np.floor(q.min(0)).astype(int), np.ceil(q.max(0)).astype(int); X, Y = np.meshgrid(np.arange(a[0], b[0] + 1), np.arange(a[1], b[1] + 1)); P = np.stack([X.ravel() + .5, Y.ravel() + .5], 1); e1, e2 = q[1] - q[0], q[2] - q[0]; de = e1[0] * e2[1] - e1[1] * e2[0]
    if abs(de) < 1e-9: continue
    r = P - q[0]; u_, v_ = (r[:, 0] * e2[1] - r[:, 1] * e2[0]) / de, (e1[0] * r[:, 1] - e1[1] * r[:, 0]) / de; ok = (u_ > -.02) & (v_ > -.02) & (u_ + v_ < 1.02); jx.append(X.ravel()[ok]); jy.append(Y.ravel()[ok]); tid.append(np.full(ok.sum(), t)); bc.append(np.stack([1 - u_ - v_, u_, v_], 1)[ok])
jx, jy, tid, bc = np.concatenate(jx).clip(0, RT - 1), np.concatenate(jy).clip(0, RT - 1), np.concatenate(tid), np.concatenate(bc)
mix = lambda a: (a[tri[tid]] * bc[..., None]).sum(1)
pf, nf = mix(VF), unit(mix(NF)); uvw = (U[trt[tid]] * bc[..., None]).sum(1); wf = warp(pf[:, :2] * 10)
samp = lambda im, u, v: np.stack([map_coordinates(im[..., c], [v, u], order=1, mode="nearest") for c in range(im.shape[-1])], 1)
inside = gaussian_filter(binary_erosion(mk, iterations=4).astype(np.float32), 1.5)[..., None]; col = samp(photo, wf[:, 0], wf[:, 1]); fit = samp(inside, wf[:, 0], wf[:, 1])[:, 0]
wt = np.clip((nf[:, 2] - .18) / .3, 0, 1) * np.clip((fit - .5) * 2, 0, 1); wt *= (wf[:, 1] < Hp - 6)
def sheet(d): a = np.zeros((RT, RT, d.shape[1]), np.float32); a[jy, jx] = d; return a
def grow(a, hole): ij = distance_transform_edt(hole, return_distances=False, return_indices=True); return a[ij[0], ij[1]]
full = np.ones((RT, RT), bool); full[jy, jx] = False
skin = np.median(col[wt > .95], 0)
# soft colour that goes on where the photo sees nothing, with the skin lines of the (CC0) palm picture
c_, w_ = sheet(col * wt[:, None]), sheet(wt[:, None]); soft = np.zeros((RT, RT, 3)); got = np.zeros((RT, RT, 1))
for r in (6, 20, 60):
    a, b = gaussian_filter(c_, (r, r, 0)), gaussian_filter(w_, (r, r, 0)); k = np.clip(b * 6, 0, 1) * (1 - got); soft += k * a / np.maximum(b, 1e-6); got += k
soft += (1 - got) * skin; soft = .55 * soft + .45 * skin
def mh(name): return np.asarray(Image.open(f"{D}/dl/{name}").convert("RGB")).astype(np.float32) / 255
ref, nrm = mh("sk_skin_male_african_middleage.png"), mh("sk_skin_male_african_middleage_NRM.png"); n0 = ref.shape[0]; ru, rv = uvw[:, 0] * n0 - .5, (1 - uvw[:, 1]) * n0 - .5
lum = ref.mean(-1); lw = (lum > .06).astype(np.float32); det = lum / np.maximum(gaussian_filter(lum * lw, 7) / np.maximum(gaussian_filter(lw, 7), .05), .03); det[binary_erosion(lum > .06, iterations=5) == 0] = 1; det = np.clip(samp(det[..., None], ru, rv)[:, 0], .62, 1.15)
palm = np.clip((-nf[:, 2] - .2) / .5, 0, 1); tone = np.array([1.06, .98, .96]) if skin.mean() > .42 else np.array([1.55, 1.45, 1.38]); rim = np.clip(np.abs(nf[:, 2]) / .5, 0, 1)[:, None]; soft_ = soft[jy, jx] * rim + skin * (1 - rim)  # both pieces have the same plain skin where they meet
base = soft_ * (1 + (tone - 1) * palm[:, None]) * (det[:, None] ** (.75 * palm[:, None] + .15 * rim))
out = base * (1 - wt[:, None]) + col * wt[:, None]
flatc = grow(sheet(np.clip(out, 0, 1)), full)
# relief: tendons and palm lines from the CC0 normal map, fine folds from the photo
h = grow(sheet((col.mean(1) * wt + base.mean(1) * (1 - wt))[:, None]), full)[..., 0]; h = np.clip(h - gaussian_filter(h, 7), -.07, .05); h = gaussian_filter(h, .8); gy, gx = np.gradient(h); w2 = grow(sheet(wt[:, None]), full)[..., 0]
nm = samp(nrm, ru, rv) * 2 - 1; nm[np.abs(nm).sum(1) < .2] = [0, 0, 1]; 
q1, q2, u1, u2 = VF[tri[:, 1]] - VF[tri[:, 0]], VF[tri[:, 2]] - VF[tri[:, 0]], U[trt[:, 1]] - U[trt[:, 0]], U[trt[:, 2]] - U[trt[:, 0]]; de = u1[:, 0] * u2[:, 1] - u2[:, 0] * u1[:, 1]; sg = np.sign(de)[:, None]  # from the layout of that picture into ours
Tm, Bm = unit((q1 * u2[:, 1:] - q2 * u1[:, 1:]) * sg), unit((q2 * u1[:, :1] - q1 * u2[:, :1]) * sg); n3 = Tm[tid] * nm[:, :1] + Bm[tid] * nm[:, 1:2] + nf * nm[:, 2:]; ax = np.where(back[tid], 1., -1.)[:, None] * np.array([1., 0, 0]); T2 = unit(ax - nf * (ax * nf).sum(1, keepdims=True)); B2 = unit(np.array([0, 1., 0]) - nf * nf[:, 1:2]); nm = np.stack([(n3 * T2).sum(1), (n3 * B2).sum(1), (n3 * nf).sum(1)], 1); nm = nm * rim + np.array([0, 0, 1.]) * (1 - rim); nm = grow(sheet(nm), full); nx = nm[..., 0] * .55 - gx * 9 * RELIEF * w2; ny = nm[..., 1] * .55 - gy * 9 * RELIEF * w2; nn = unit(np.stack([nx, ny, np.ones_like(nx)], -1))
os.makedirs(OUT, exist_ok=True)
save = lambda a, n, q, size: Image.fromarray((np.clip(a, 0, 1)[::-1] * 255 + .5).astype(np.uint8)).resize((size, size), Image.LANCZOS).save(f"{OUT}/{WHO}_{n}.webp", quality=q, method=6)
save(flatc, "col", 88, 1024); save(nn * .5 + .5, "nor", 86, 512)

# ---- file: one vertex for every pair of point and place in the texture
key = np.stack([tri.ravel(), tn.ravel()], 1); uq, ix = np.unique(key, axis=0, return_inverse=True); ix = ix.reshape(-1); P, NN, T = V[uq[:, 0]], N[uq[:, 0]], UN[uq[:, 1]].copy(); T[:, 1] = 1 - T[:, 1]
wv = W[uq[:, 0]]; o = np.argsort(-wv, 1)[:, :4]; w4 = np.take_along_axis(wv, o, 1); w4 /= w4.sum(1, keepdims=True)
head = np.zeros((len(NAMES), 3)); par = [-1, 0]
for i in range(5):
    for k in range(3): head[2 + 3 * i + k] = J[1 + 4 * i + k]; par.append(0 if k == 0 else 1 + 3 * i + k)
ib = np.zeros((len(NAMES), 4, 4), np.float32); ib[:] = np.eye(4); ib[:, :3, 3] = -head
q16 = np.round(w4 * 65535).astype(np.int64); q16[:, 0] += 65535 - q16.sum(1)
blobs = [(P.astype("<f4"), 5126, "VEC3", 34962), (NN.astype("<f4"), 5126, "VEC3", 34962), (T.astype("<f4"), 5126, "VEC2", 34962), (o.astype("u1"), 5121, "VEC4", 34962), (q16.astype("<u2"), 5123, "VEC4", 34962), (ix.astype("<u2"), 5123, "SCALAR", 34963), (ib.transpose(0, 2, 1).astype("<f4"), 5126, "MAT4", None)]
data, views, acc = b"", [], []
for a, ct_, ty, tg in blobs:
    b = a.tobytes(); v = {"buffer": 0, "byteOffset": len(data), "byteLength": len(b)}; tg and v.update(target=tg); views.append(v); c = {"bufferView": len(views) - 1, "componentType": ct_, "count": len(a), "type": ty}
    if ct_ == 5123 and ty == "VEC4": c["normalized"] = True
    if not acc: c.update(min=a.min(0).tolist(), max=a.max(0).tolist())
    acc.append(c); data += b + b"\0" * (-len(b) % 4)
nodes = [{"name": n, "translation": (head[i] - (head[par[i]] if par[i] >= 0 else 0)).round(6).tolist(), **({"children": [c for c in range(len(NAMES)) if par[c] == i]} if i in par else {})} for i, n in enumerate(NAMES)]
nodes += [{"name": "hand_mesh", "mesh": 0, "skin": 0}, {"name": "hrig", "children": [0, len(NAMES)]}]
json.dump({"asset": {"version": "2.0", "copyright": "Mesh and weights: MakeHuman, CC0"}, "scene": 0, "scenes": [{"nodes": [len(NAMES) + 1]}], "nodes": nodes, "skins": [{"joints": list(range(len(NAMES))), "inverseBindMatrices": 6}],
           "meshes": [{"name": "hand", "primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2, "JOINTS_0": 3, "WEIGHTS_0": 4}, "indices": 5, "material": 0}]}],
           "materials": [{"name": "hand", "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "metallicFactor": 0, "roughnessFactor": .5}, "normalTexture": {"index": 1}}],
           "textures": [{"source": 0, "extensions": {"EXT_texture_webp": {"source": 0}}}, {"source": 1, "extensions": {"EXT_texture_webp": {"source": 1}}}], "extensionsUsed": ["EXT_texture_webp"],
           "images": [{"uri": f"{WHO}_col.webp"}, {"uri": f"{WHO}_nor.webp"}], "accessors": acc, "bufferViews": views, "buffers": [{"uri": WHO + ".bin", "byteLength": len(data)}]}, open(f"{OUT}/{WHO}.gltf", "w"))
open(f"{OUT}/{WHO}.bin", "wb").write(data)
json.dump({"joints": J.round(5).tolist(), "thick": thick.round(5).tolist(), "thumb": PALM[0].round(4).tolist(), "skin": skin.round(3).tolist()}, open(f"{OUT}/{WHO}.json", "w"))
