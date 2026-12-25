import os; WD = "/content/w_" + os.environ["WHO"]; os.makedirs(WD, exist_ok=True)
# second half: body texture, neck colours, clean body, export for rigp
# body: photo projected as before
exec(src[src.index("def bake("):src.index("th = bake(")]); WH = WHO; tbd = bake(bd, ibd, tbd, ph_b, pb, "body")
# the neck of the body takes the skin tone of the scan
nr_ = hw * 1.254 * un; nyb = Pb[(np.abs(x_ - 503) < hw * 1.1) & (np.abs(y_ - CR["bchin"] - 22) < 14) & (Nb[:, 1] < .3)][:, 1]; nya = float(nyb.min() + nr_) if len(nyb) else 0.; zch = float(toB(L3[152][None])[0, 2]); smp = []
for i in ii[wc[ii] > .5][::5]:
    g = bvn.find_nearest(XB[i])
    if g[0] is not None and g[3] < .05: tri = nti[g[2]]; bb = bary(np.array(g[0]), Pb[Tb[tri, 0]], Pb[Tb[tri, 1]], Pb[Tb[tri, 2]]); smp.append((*col[i], *tb(tbd, (UVb[tri] * bb[:, None]).sum(0)[None])[0]))
smp = np.array(smp); okc = isk(smp[:, :3]) & isk(smp[:, 3:]); gn = np.clip(np.median(smp[okc, :3], 0) / np.median(smp[okc, 3:], 0), .6, 1.5) if okc.sum() > 40 else np.ones(3); print("neck gain", gn.round(2), okc.sum(), len(smp))
for i in ii:
    g = bvn.find_nearest(XB[i])
    if g[0] is None or g[3] > .05: wc[i] = 0; continue
    tri = nti[g[2]]; bb = bary(np.array(g[0]), Pb[Tb[tri, 0]], Pb[Tb[tri, 1]], Pb[Tb[tri, 2]]); uvb = (UVb[tri] * bb[:, None]).sum(0); col[i] = col[i] * (1 - wc[i]) + tb(tbd, uvb[None])[0] * (gn if okc.sum() > 40 else 1.) * wc[i]; ln[i] = ln[i] * (1 - wc[i]) + np.array([0, 0, 1.]) * wc[i]
def write(name, data, cs, R=R, jy=jy, jx=jx):
    from scipy.ndimage import distance_transform_edt
    a = np.zeros((R, R, 3)); hole = np.ones((R, R), bool); a[jy, jx] = data; hole[jy, jx] = False; ij = distance_transform_edt(hole, return_distances=False, return_indices=True); a = a[ij[0], ij[1]]; im = bpy.data.images.new(name, R, R); im.colorspace_settings.name = cs; q = np.ones((R, R, 4), np.float32); q[..., :3] = np.clip(a, 0, 1)[::-1]; im.pixels.foreach_set(q.ravel()); im.update(); im.pack(); return im, a
ic, ac = write(WHO + "_col", col, "sRGB"); inn, an_ = write(WHO + "_nor", ln * .5 + .5, "Non-Color")
mt = high.data.materials[0].copy(); mt.name = "man_head"; low.data.materials.clear(); low.data.materials.append(mt)
for n_ in mt.node_tree.nodes:
    if n_.type == "TEX_IMAGE" and n_.image:
        if n_.image.colorspace_settings.name == "sRGB": n_.image = ic
        elif any(l_.to_node.type == "NORMAL_MAP" for o_ in n_.outputs for l_ in o_.links): n_.image = inn
# body without its own head; what stays of its neck hides inside the edge of the scan
dn = kd.query(Pb)[0]; fr_ = Pb[:, 1] < nya - .25 * nr_; inside = (y_ < CR["bchin"] - np.where(fr_, 4, 24)) & (np.abs(x_ - 500) < CR.get("wide", 115)); neck = (np.abs(x_ - 503) < hw * 1.2) & (y_ < lo) & (Nb[:, 1] < .5); eb_ = np.array([ed.vertices[:] for ed in bd.data.edges])
seam = Pw[edge]; ang = lambda Q: Q[:, 0]; oz = np.argsort(ang(seam)); zs = np.interp(Pb[:, 0], seam[oz, 0], gaussian_filter(moved[edge][oz, 2], 3)); up_ = Pb[:, 2] - zs; vcb = vcol(bd, tbd); rad = np.hypot(Pb[:, 0], Pb[:, 1] - nya) / nr_; dead = inside | (neck & (up_ > .012)) | ((WHO == 'red') & (vcb[:, 0] > vcb[:, 2] + .09) & (rad > 1.45) & (Pb[:, 1] > nya + nr_ * .7) & (Pb[:, 2] > zch - .055 / (CR['hh'] / hh)) & (np.abs(Pb[:, 0]) < nr_ * 2.4)); ax_ = Pb[neck & (y_ > CR["bchin"])].mean(0); dv = ax_[:2] - Pb[:, :2]; dv /= np.maximum(np.linalg.norm(dv, axis=1, keepdims=True), 1e-6); sk_ = neck & ~dead; Pn = Pb.copy(); Pn[:, :2] += dv * (np.clip((up_ + .001) / .012, 0, 1) * .005 * sk_)[:, None]; bd.data.vertices.foreach_set("co", Pn.astype(np.float32).ravel()); drop(bd, dead)
# light body with its own clean texture layout
bh = bd; bl = bd.copy(); bl.data = bd.data.copy(); bpy.context.scene.collection.objects.link(bl); bpy.context.view_layer.objects.active = bl; bpy.ops.object.select_all(action="DESELECT"); bl.select_set(True); bm = bmesh.new(); bm.from_mesh(bl.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0003); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(bl.data); bm.free(); Pq, _ = arr(bl); vg = bl.vertex_groups.new(name="dense"); hx_ = np.abs(Pq[:, 0]) > un * (627 - CR["bwr"][0] * 1.254) - .05; [vg.add([i], .12 if h_ else 1.0, "REPLACE") for i, h_ in enumerate(hx_)]
md = bl.modifiers.new("d", "DECIMATE"); md.ratio = min(1, 19000 / len(bl.data.polygons)); md.vertex_group = "dense"; md.vertex_group_factor = 1.0; md.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier="d"); bl.vertex_groups.clear(); bpy.ops.object.shade_smooth(); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.smart_project(angle_limit=math.radians(70), island_margin=.0); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=False, scale=True, margin_method="FRACTION", margin=.003); bpy.ops.object.mode_set(mode="OBJECT")
P2_, N2_ = arr(bl); T2, U2 = tris(bl); RB = 2048; y2, x2, f2, X2, Xn2 = bake_uv(T2, U2, P2_, N2_, RB); c2, l2_, _ = transfer(bh, tbd, X2, Xn2, f2, T2, U2, P2_); rd2 = np.hypot(X2[:, 0], X2[:, 1] - nya) / nr_; fz = np.clip((X2[:, 2] - (zch - .10 / (CR['hh'] / hh))) / (.05 / (CR['hh'] / hh)), 0, 1) * np.clip((1.7 - rd2) / .4, 0, 1) * isk(c2); c2 = c2 * (1 + (gn - 1) * fz[:, None]); 
if WHO == "vegas":  # brown patches in the folds of the dress take the violet around them
    vio = (c2[:, 2] > c2[:, 1] * 1.22) & (c2[:, 0] > c2[:, 1] * 1.05); rg2 = np.random.default_rng(3); pk2 = rg2.choice(len(X2), min(90000, len(X2)), replace=False); tk2 = cKDTree(X2[pk2]); bad2 = np.where(~vio)[0]; nfix = 0
    for a_ in range(0, len(bad2), 60000):
        b_ = bad2[a_:a_ + 60000]; dd, jj = tk2.query(X2[b_], k=40, distance_upper_bound=.035); okj = np.isfinite(dd); jj = np.where(okj, jj, 0); q_ = vio[pk2][jj] & okj; g_ = q_.sum(1) / np.maximum(okj.sum(1), 1) > .5; m_ = (c2[pk2][jj] * q_[..., None]).sum(1) / np.maximum(q_.sum(1), 1)[:, None]; c2[b_[g_]] = m_[g_] * np.clip(c2[b_[g_]].mean(-1) / m_[g_].mean(-1), .7, 1.1)[:, None]; nfix += int(g_.sum())
    print("dress fixed", nfix)
if "tint" in CR:  # another colour of the same hoodie
    cl = (c2[:, 2] > c2[:, 0] - .01) & ~isk(c2) & (X2[:, 2] > np.quantile(X2[:, 2], .02)); lm_ = c2[cl].mean(-1); c2[cl] = np.clip((lm_ / np.median(lm_))[:, None] * np.array(CR["tint"]), 0, 1)
mb_ = bh.data.materials[0].copy(); ib2, tbd = write(WHO + "_bcol", c2, "sRGB", RB, y2, x2); in2, _ = write(WHO + "_bnor", l2_ * .5 + .5, "Non-Color", RB, y2, x2)
for n_ in mb_.node_tree.nodes:
    if n_.type == "TEX_IMAGE" and n_.image:
        if n_.image.colorspace_settings.name == "sRGB": n_.image = ib2
        elif any(l_.to_node.type == "NORMAL_MAP" for o_ in n_.outputs for l_ in o_.links): n_.image = in2
bl.data.materials.clear(); bl.data.materials.append(mb_); bpy.data.objects.remove(bh); bd = bl; print("light body", len(T2)); print("body kept", len(bd.data.vertices), "head", len(low.data.vertices))
bpy.data.objects.remove(high); low.name = "man_head"; low.data.name = "man_head"; bd.name = "man_body"; bd.data.name = "man_body"; bd.data.materials[0].name = "man_body"
u, v = cam(Pl); dep = cam.raw(Pl)[2]; ny_ = Pb[neck & (np.abs(y_ - lo) < 20)][:, 1]; np.savez(WD + "/man_fit2.npz", nr=hw * 1.254 * un, nx=(503 - 500) * 0., ny=nya, U=u, V=v, mpp=dep / cam.f * s, L2=L2, P0=Pw, seamz=float(np.median(moved[edge][:, 2])), zchin=float(toB(L3[152][None])[0, 2])); bpy.ops.wm.save_as_mainfile(filepath=WD + "/man.blend")
for yw, n_ in ((0, "front"), (.6, "left"), (-.6, "right")):
    Pq, _ = arr(low); c_ = Pq.mean(0); ex_ = np.ptp(Pq[:, 2]) * .56; a1, p1 = look(low, ac, c_[0], c_[2], ex_, 700, yw, True); a2_, p2 = look(bd, tbd, c_[0], c_[2], ex_, 700, yw, True); d1 = p1[..., 0] * math.sin(yw) + p1[..., 1] * math.cos(yw); d2_ = p2[..., 0] * math.sin(yw) + p2[..., 1] * math.cos(yw); m_ = np.nan_to_num(d2_, nan=9) < np.nan_to_num(d1, nan=9); a1[m_] = a2_[m_]; save(a1, "see_" + n_)
save(ac, "tex"); print("STAGE1 OK")
