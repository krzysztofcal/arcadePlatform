S.render.engine = "CYCLES"; p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "CUDA"; p.get_devices(); [setattr(d, "use", True) for d in p.devices]; GP = any(d.type == "CUDA" for d in p.devices); S.cycles.device = "GPU" if GP else "CPU"; print("device", S.cycles.device); S.cycles.use_denoising = True
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.10, .082, .072, 1); S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = float(os.environ.get("EXP", .4))
def cam(loc, tgt, lens, f=None):
    c = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", c); COL.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); c.lens = lens
    if f: c.dof.use_dof = True; c.dof.focus_distance = f; c.dof.aperture_fstop = 4.5
    S.camera = o; return o
if os.path.exists("/content/none.glb"): bpy.ops.import_scene.gltf(filepath="/content/none.glb")
if "preview" in MODE:
    S.cycles.samples = 96; S.render.resolution_x, S.render.resolution_y = 1280, 720
    for n, a in (("p1", ((0, -1.15, 1.22), (0, .75, .95), 34, 1.7)), ("p2", ((-.75, -.45, 1.02), (.05, .62, .92), 42, 1.4)), ("p3", ((.0, -.72, .93), (0, .3, .78), 50, .9))):
        cam(*a); S.render.filepath = f"{W}/{n}.png"; bpy.ops.render.render(write_still=True)
if "bake" in MODE:
    for o in [o for o in bpy.data.objects if o.name.startswith(("man", "Man", "rig"))]: o.hide_render = True
    groups = {}
    for o in [o for o in bpy.data.objects if o.type == "MESH" and "grp" in o]: groups.setdefault(o["grp"], []).append(o)
    final = {}
    for g, L in groups.items():
        bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.make_single_user(object=True, obdata=True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.join(); o = bpy.context.object; o.name = g; final[g] = o
        o.data.uv_layers.new(name="LM"); o.data.uv_layers.active = o.data.uv_layers["LM"]; bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.0015, area_weight=.0); bpy.ops.object.mode_set(mode="OBJECT")
    ALL = dict(final); SZ = {"room": int(os.environ.get("RS", 2048)), "table": 1024, "props": 1024, "lamp": 512}; import numpy as np; scale = {}
    S.cycles.samples = int(os.environ.get("BS", 512)); S.render.bake.margin = 6; S.render.bake.use_pass_color = False
    for g, o in final.items():
        if os.environ.get("ONLY", g) != g: continue
        bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o; tot = 0
        for tag, d, i, key in (("ind", False, True, True), ("dir", True, False, g == "room")):  # walls and floor take all light from the picture
            im = bpy.data.images.new(f"{g}_{tag}", SZ[g], SZ[g], float_buffer=True)
            for sl in o.material_slots:
                nt = sl.material.node_tree; n = nt.nodes.get("BK") or nt.nodes.new("ShaderNodeTexImage"); n.name = "BK"; n.image = im; nt.nodes.active = n
                if not nt.nodes.get("LMUV"): u = nt.nodes.new("ShaderNodeUVMap"); u.name = "LMUV"; u.uv_map = "LM"; nt.links.new(u.outputs[0], n.inputs[0])
            [setattr(k_, "hide_render", not key) for k_ in bpy.data.objects if k_.name.startswith("keyL")]; S.render.bake.use_pass_direct = d; S.render.bake.use_pass_indirect = i; bpy.ops.object.bake(type="DIFFUSE", use_clear=True)
            a = np.empty(SZ[g] ** 2 * 4, np.float32); im.pixels.foreach_get(a); tot = tot + a.reshape(SZ[g], SZ[g], 4)[..., :3]
        [setattr(k_, "hide_render", False) for k_ in bpy.data.objects if k_.name.startswith("keyL")]
        from scipy.ndimage import median_filter, gaussian_filter
        tot = np.stack([gaussian_filter(median_filter(tot[..., k], 3), .7) for k in range(3)], -1)
        mx = float(np.percentile(tot, 99.8)); scale[g] = mx; out = np.ones((SZ[g], SZ[g], 4), np.float32); out[..., :3] = np.clip(tot / mx, 0, 1)
        q = bpy.data.images.new(g + "_lm", SZ[g], SZ[g], float_buffer=True); q.colorspace_settings.name = "Linear Rec.709"; q.pixels.foreach_set(out.ravel()); s2 = bpy.data.scenes.new("t"); s2.view_settings.view_transform = "Standard"; s2.render.image_settings.file_format = "PNG"; s2.render.image_settings.color_depth = "8"; s2.render.dither_intensity = 1; q.save_render(f"{W}/lm_{g}.png", scene=s2); print("baked", g, round(mx, 3), len(o.data.polygons), flush=True)
    json.dump(scale, open(W + "/lm.json", "w"))
    bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in ALL.values()]
    bpy.ops.export_scene.gltf(filepath=W + "/scene.glb", export_format="GLB", use_selection=True, export_image_format="NONE", export_animations=False, export_apply=True); print("glb", os.path.getsize(W + "/scene.glb") / 1e6)
