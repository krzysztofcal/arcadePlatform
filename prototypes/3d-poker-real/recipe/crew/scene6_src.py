# Poker table and room: builds geometry with scanned CC0 materials (Poly Haven), renders a preview, bakes indirect light, exports GLB
import bpy, bmesh, math, os, json, urllib.request, random
from mathutils import Vector, Matrix
W = "/content/scene"; os.makedirs(W, exist_ok=True); MODE = os.environ.get("MODE", "preview"); random.seed(3)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; COL = S.collection
def ph(a, res="2k"):
    out = {}
    man = json.load(urllib.request.urlopen(urllib.request.Request(f"https://api.polyhaven.com/files/{a}", headers={"User-Agent": "Mozilla/5.0"})))
    for k, key in (("diff", ("Diffuse", "diff")), ("nor", ("nor_gl",)), ("rough", ("Rough",))):
        for c in key:
            if c in man:
                u = man[c][res]["jpg"]["url"]; p = f"{W}/{a}_{k}.jpg"
                if not os.path.exists(p): open(p, "wb").write(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})).read())
                out[k] = p; break
    return out
def mat(name, tex=None, scale=1.0, tint=None, rough=None, metal=0, color=(.8, .8, .8), coat=0, emit=None, nstr=1.0, sheen=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Metallic"].default_value = metal; b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .12
    if sheen: b.inputs["Sheen Weight"].default_value = sheen; b.inputs["Sheen Roughness"].default_value = .5
    if rough is not None: b.inputs["Roughness"].default_value = rough
    if emit: b.inputs["Emission Color"].default_value = (*emit[0], 1); b.inputs["Emission Strength"].default_value = emit[1]
    if tex:
        f = ph(tex); uv = nt.nodes.new("ShaderNodeUVMap"); uv.uv_map = "UVMap"; mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale, scale, scale); nt.links.new(uv.outputs[0], mp.inputs[0])
        def im(p, cs):
            n = nt.nodes.new("ShaderNodeTexImage"); n.image = bpy.data.images.load(p, check_existing=True); n.image.colorspace_settings.name = cs; nt.links.new(mp.outputs[0], n.inputs[0]); return n
        d = im(f["diff"], "sRGB"); o = d.outputs[0]
        if tint:
            mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1; nt.links.new(o, mx.inputs[6]); mx.inputs[7].default_value = (*tint, 1); o = mx.outputs[2]
        nt.links.new(o, b.inputs["Base Color"])
        if rough is None and "rough" in f: nt.links.new(im(f["rough"], "Non-Color").outputs[0], b.inputs["Roughness"])
        if "nor" in f:
            nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs[0].default_value = nstr; nt.links.new(im(f["nor"], "Non-Color").outputs[0], nm.inputs[1]); nt.links.new(nm.outputs[0], b.inputs["Normal"])
    return m
M = {"felt": mat("felt", "scuba_suede", 5, tint=(.014, .175, .072), rough=.95, sheen=.12, nstr=1.6), "leather": mat("leather", "brown_leather", 2.6, tint=(.36, .23, .19), nstr=1.5),
     "wood": mat("wood", "sapele_veneer", 1.0, tint=(.42, .30, .26), rough=.32, coat=.35), "wall": mat("wall", "sapele_veneer", .8, tint=(.52, .34, .27), rough=.45, coat=.15),
     "floor": mat("floor", "herringbone_parquet", 1.2, tint=(.35, .26, .2)), "brass": mat("brass", None, color=(.78, .53, .24), metal=1, rough=.24), "white": mat("lampin", None, color=(.9, .85, .75), rough=.5),
     "bulb": mat("bulb", None, emit=((1, .72, .42), 60)), "shade": mat("shade", None, color=(.9, .8, .6), emit=((1, .62, .32), 3)), "line": mat("line", None, color=(.62, .52, .30), rough=.8), "thread": mat("thread", None, color=(.55, .42, .30), rough=.8),
     "dark": mat("dark", None, color=(.02, .02, .02), rough=.5)}
def obj(name, bm, m, smooth=True, grp="room"):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); COL.objects.link(o); me.materials.append(m); o["grp"] = grp
    if smooth: [setattr(p, "use_smooth", True) for p in me.polygons]
    return o
A, R = .62, .60
def outline(d, n=128):
    """stadium outline offset by d: list of (point, outward normal, arc length)"""
    out = []; r = R + d; k = n // 4
    seg = [((A, -r), (-A, -r), None), None, ((-A, r), (A, r), None), None]; pts = []
    for i in range(k): t = i / k; pts.append((Vector((A - 2 * A * t, -r)), Vector((0, -1))))
    for i in range(k): a = -math.pi / 2 - math.pi * i / k; pts.append((Vector((-A + r * math.cos(a), r * math.sin(a))), Vector((math.cos(a), math.sin(a)))))
    for i in range(k): t = i / k; pts.append((Vector((-A + 2 * A * t, r)), Vector((0, 1))))
    for i in range(k): a = math.pi / 2 - math.pi * i / k; pts.append((Vector((A + r * math.cos(a), r * math.sin(a))), Vector((math.cos(a), math.sin(a)))))
    return pts
def sweep(name, prof, m, grp, n=256, mod=None):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new("UVMap"); base = outline(0, n); L = [0]
    for i in range(n): L.append(L[-1] + ((base[(i + 1) % n][0] - base[i][0]).length + .0001))
    pl = [0]; [pl.append(pl[-1] + math.dist(prof[j], prof[j + 1])) for j in range(len(prof) - 1)]; V = []
    for i in range(n):
        p, nn = base[i]; k = mod(i, n) if mod else 0
        V.append([bm.verts.new((p.x + nn.x * (d - k * nx), p.y + nn.y * (d - k * nx), z - k * nz)) for (d, z), (nx, nz) in zip(prof, norms(prof))])
    for i in range(n):
        for j in range(len(prof) - 1):
            f = bm.faces.new((V[i][j], V[(i + 1) % n][j], V[(i + 1) % n][j + 1], V[i][j + 1]))
            for l, (u, v) in zip(f.loops, ((L[i], pl[j]), (L[i + 1], pl[j]), (L[i + 1], pl[j + 1]), (L[i], pl[j + 1]))): l[uv].uv = (u, v)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return obj(name, bm, m, True, grp)
def norms(p):
    o = []
    for j in range(len(p)):
        a = p[max(0, j - 1)]; b = p[min(len(p) - 1, j + 1)]; t = Vector((b[0] - a[0], b[1] - a[1])).normalized(); o.append((-t.y, t.x))
    return o
# rail: padded leather, seams every quarter
rail = [(.128 * 0 - .004, .738)] + [(.062 - .066 * math.cos(a), .752 + .052 * math.sin(a) ** .8) for a in [math.pi * i / 22 for i in range(1, 22)]] + [(.129, .735), (.128, .715), (.118, .700), (.095, .694)]
SE = [0, 32, 64, 96, 128, 160, 192, 224]
def seam(i, n): d = min(min((i - s) % n, (s - i) % n) for s in SE); return .0045 * math.exp(-(d / .8) ** 2)
sweep("rail", rail, M["leather"], "table", 256, seam)
base = outline(0, 256); bm = bmesh.new(); u0 = bm.loops.layers.uv.new("UVMap"); st = 0
for s in SE:
    p, nn = base[s]; tg = Vector((-nn.y, nn.x))
    for side in (-1, 1):
        for a in [math.pi * i / 26 for i in range(3, 24)]:
            d, z = .062 - .0675 * math.cos(a), .752 + .0535 * math.sin(a) ** .8; a2 = a + .07; d2, z2 = .062 - .0675 * math.cos(a2), .752 + .0535 * math.sin(a2) ** .8
            q1 = Vector((*(p + nn * d + tg * side * .008), z)); q2 = Vector((*(p + nn * d2 + tg * side * .008), z2)); c = (q1 + q2) / 2
            g = bmesh.ops.create_cube(bm, size=1); mt = Matrix.Translation(c) @ (q2 - q1).to_track_quat("X", "Z").to_matrix().to_4x4() @ Matrix.Diagonal(((q2 - q1).length, .0013, .0016, 1)); bmesh.ops.transform(bm, matrix=mt, verts=g["verts"])
obj("stitches", bm, M["thread"], True, "table")
# felt
bm = bmesh.new(); uv = bm.loops.layers.uv.new("UVMap"); rings = [bm.verts.new((0, 0, .74))]; prev = None; steps = 14
for k in range(1, steps + 1):
    f = k / steps; ring = [bm.verts.new((p.x * f, p.y * f, .74)) for p, _ in outline(.004, 128)]
    for i in range(128):
        if prev is None: bm.faces.new((rings[0], ring[i], ring[(i + 1) % 128]))
        else: bm.faces.new((prev[i], ring[i], ring[(i + 1) % 128], prev[(i + 1) % 128]))
    prev = ring
for f in bm.faces:
    for l in f.loops: l[uv].uv = (l.vert.co.x, l.vert.co.y)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces); [f.normal_flip() for f in bm.faces if f.normal.z < 0]; obj("felt", bm, M["felt"], True, "table")
sweep("betline", [(-.1705, .7404), (-.169, .7406), (-.1675, .7404)], M["line"], "table", 128)
sweep("apron", [(.112, .70), (.112, .672), (.100, .664), (.100, .60), (.106, .592), (.100, .584), (.05, .58)], M["wood"], "table", 128)
def lathe(name, prof, m, loc, grp, n=48):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new("UVMap"); V = [[bm.verts.new((r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z)) for r, z in prof] for i in range(n)]
    for i in range(n):
        for j in range(len(prof) - 1):
            f = bm.faces.new((V[i][j], V[(i + 1) % n][j], V[(i + 1) % n][j + 1], V[i][j + 1]))
            for l, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): l[uv].uv = (a / n * .5, prof[b][1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = obj(name, bm, m, True, grp); o.location = loc; return o
for x in (-.55, .55): lathe("leg", [(.0, .0), (.30, .0), (.30, .03), (.24, .06), (.10, .10), (.085, .2), (.11, .34), (.08, .48), (.16, .58), (.0, .585)], M["wood"], (x, 0, 0), "table")
def box(name, c, s, m, grp="room", bev=.006, uvs=1.0, rot=0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=s, verts=bm.verts)
    if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=2, affect="EDGES", profile=.6)
    uv = bm.loops.layers.uv.new("UVMap"); off = Vector((random.random(), random.random()))
    for f in bm.faces:
        ax = max(range(3), key=lambda i: abs(f.normal[i])); ij = [i for i in range(3) if i != ax]
        for l in f.loops:
            q = l.vert.co; a, b = q[ij[0]], q[ij[1]]
            if s[ij[1]] < s[ij[0]]: a, b = b, a          # grain along the longer side
            l[uv].uv = (a * uvs + off.x, b * uvs + off.y)
    o = obj(name, bm, m, False, grp); o.location = c; o.rotation_euler[2] = rot; return o
# room: panelled walls
X0, X1, Y0, Y1, H = -2.5, 2.5, -2.5, 2.05, 2.75
def wall(p, rot, L):
    mtx = Matrix.Translation(p) @ Matrix.Rotation(rot, 4, "Z")
    def b(x, z, w, h, y, d, bev=.006): o = box("wall", (0, 0, 0), (w, d, h), M["wall"], "room", bev); o.matrix_world = mtx @ Matrix.Translation((x, y, z))
    b(0, H / 2, L, H, .03, .04, 0); b(0, .09, L, .18, -.012, .05); b(0, .93, L, .07, -.02, .07); b(0, H - .07, L, .14, -.03, .10)
    n = round(L / .83); w = L / n
    for i in range(n):
        cx = -L / 2 + w * (i + .5)
        for z0, z1 in ((.22, .86), (1.02, H - .20)):
            h = z1 - z0; cz = (z0 + z1) / 2
            for dx in (-1, 1): b(cx + dx * (w / 2 - .045), cz, .05, h, -.004, .03); b(cx + dx * (w / 2 - .115), cz, .022, h - .13, -.006, .03, .009)
            for dz in (-1, 1): b(cx, cz + dz * (h / 2 - .02), w - .1, .04, -.003, .028); b(cx, cz + dz * (h / 2 - .075), w - .21, .022, -.006, .03, .009)
            b(cx, cz, w - .30, h - .22, .002, .03, .012)
wall(Vector((0, Y1, 0)), 0, X1 - X0); wall(Vector((X0, (Y0 + Y1) / 2, 0)), math.pi / 2, Y1 - Y0); wall(Vector((X1, (Y0 + Y1) / 2, 0)), -math.pi / 2, Y1 - Y0); wall(Vector((0, Y0, 0)), math.pi, X1 - X0)
box("floor", (0, (Y0 + Y1) / 2, -.02), (X1 - X0, Y1 - Y0, .04), M["floor"], "room", 0); box("ceil", (0, (Y0 + Y1) / 2, H + .02), (X1 - X0, Y1 - Y0, .04), M["wall"], "room", 0)
# lamp over the table
LZ = 1.86; LX = (-.86, 0, .86)
for lx in LX:
    lathe("lamp", [(.012, .42), (.03, .415), (.034, .30), (.05, .27), (.10, .24), (.18, .17), (.235, .07), (.25, .0), (.254, -.004), (.25, -.006), (.246, .0)], M["brass"], (lx, 0, LZ), "lamp", 72)
    lathe("lampin", [(.246, .0), (.231, .068), (.176, .166), (.098, .235), (.0, .262)], M["white"], (lx, 0, LZ), "lamp", 72); lathe("rod", [(.006, .41), (.006, 1.0)], M["brass"], (lx, 0, LZ), "lamp", 12)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=16, radius=.034); o = obj("bulb", bm, M["bulb"], True, "lamp"); o.location = (lx, 0, LZ + .10)
for x, y, dx, dy in ((-1.25, Y1, 0, -1), (1.25, Y1, 0, -1), (0, Y1, 0, -1), (X0, .95, 1, 0), (X0, -.55, 1, 0), (X1, .95, -1, 0), (X1, -.55, -1, 0)):
    lathe("sconce", [(.05, .0), (.075, .15)], M["shade"], (x + dx * .13, y + dy * .13, 1.62), "lamp", 32); box("sconcearm", (x + dx * .07, y + dy * .07, 1.60), (.12 if dx else .03, .12 if dy else .03, .03), M["brass"], "lamp", .004)
    l = bpy.data.lights.new("sconce", "POINT"); l.energy = 13; l.color = (1, .60, .32); l.shadow_soft_size = .05; q = bpy.data.objects.new("sconceL", l); COL.objects.link(q); q.location = (x + dx * .14, y + dy * .14, 1.74)
for lx in LX: l = bpy.data.lights.new("key", "SPOT"); l.energy = 62; l.color = (1, .79, .56); l.spot_size = math.radians(132); l.spot_blend = .5; l.shadow_soft_size = .06; q = bpy.data.objects.new("keyL", l); COL.objects.link(q); q.location = (lx, 0, LZ + .03)
# chair of the player
def cushion(name, c, s, rx, m=M["leather"]):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=12, use_grid_fill=True)
    for v in bm.verts:
        q = v.co * 2; r = Vector((abs(q.x) ** 5, abs(q.y) ** 5, abs(q.z) ** 5)); k = (r.x + r.y + r.z) ** (1 / 5); v.co = Vector((q.x / k * s[0] / 2, q.y / k * s[1] / 2, q.z / k * s[2] / 2)) * (max(abs(q.x), abs(q.y), abs(q.z)))
    uv = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        ax = max(range(3), key=lambda i: abs(f.normal[i])); ij = [i for i in range(3) if i != ax]
        for l in f.loops: l[uv].uv = (l.vert.co[ij[0]], l.vert.co[ij[1]])
    o = obj(name, bm, m, True, "table"); o.location = c; o.rotation_euler = (rx, 0, 0); return o
def chair(x, a, y=1.0):
    c, s_ = math.cos(a), math.sin(a); R_ = lambda dx, dy: (x + c * dx - s_ * dy, y + s_ * dx + c * dy)
    for n, d, z, sz, rx in (("chairback", .22, .80, (.50, .11, .62), math.radians(-9)), ("chairseat", -.03, .45, (.52, .52, .13), 0)):
        o = cushion(n, (*R_(0, d), z), sz, rx); o.rotation_euler = (rx, 0, a)
    for dx in (-.21, .21):
        for dy in (-.2, .22): box("chairleg", (*R_(dx, dy), .2), (.04, .04, .4), M["wood"], "table", .005, rot=a)
chair(-.37, .16); chair(.33, -.10); chair(-1.44, .96, .57); chair(-1.375, 2.18, -.53); chair(1.44, -.96, .57); chair(1.375, -2.18, -.53)
# chip tray in front of the croupier
TX, TY = .315, .545
box("tray", (TX, TY, .744), (.27, .092, .008), M["dark"], "table", .003); 
for dy in (-.045, .045): box("trayrim", (TX, TY + dy, .752), (.276, .006, .022), M["dark"], "table", .002)
for dx in (-.135, .135): box("trayrim", (TX + dx, TY, .752), (.006, .092, .022), M["dark"], "table", .002)
json.dump({"A": A, "R": R, "LZ": LZ}, open(W + "/dims.json", "w"))
exec(open("/content/out_src.py").read())
