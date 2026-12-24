def texmat(name, path, rough, coat=0, metal=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; n = nt.nodes.new("ShaderNodeTexImage"); n.image = bpy.data.images.load(path); nt.links.new(n.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough; b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .25; return m
M["cards"] = texmat("cards", "/content/cards.png", .38, .25); M["chips"] = texmat("chips", "/content/chips.png", .55)
def card(cell, x, y, z, rot, grp="props", bend=.0):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new("UVMap"); w, h, r = .0315, .044, .0032; T = .00034; C = []
    for cx, cy, a0 in ((w - r, h - r, 0), (-w + r, h - r, 90), (-w + r, -h + r, 180), (w - r, -h + r, 270)):
        for k in range(5): a = math.radians(a0 + 22.5 * k); C.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    top = [bm.verts.new((x_, y_, T)) for x_, y_ in C]; bot = [bm.verts.new((x_, y_, 0)) for x_, y_ in C]; f = bm.faces.new(top); g = [bm.faces.new((bot[i], bot[(i + 1) % 20], top[(i + 1) % 20], top[i])) for i in range(20)]
    cu, cv = cell % 3, 1 - cell // 3
    for l in f.loops: l[uv].uv = ((cu + (l.vert.co.x / w + 1) / 2) / 3, (cv + (l.vert.co.y / h + 1) / 2) / 2)
    for q in g:
        for l in q.loops: l[uv].uv = ((cu + .5) / 3, (cv + .012) / 2)
    o = obj("card", bm, M["cards"], False, grp); o.location = (x, y, z); o.rotation_euler = (0, 0, rot); return o
for i in range(5): card(i, -.142 + i * .071, -.03 + random.uniform(-.001, .001), .7404, random.uniform(-.02, .02))
card(5, -.018, .40, .7404, .10); card(5, .012, .402, .7409, -.06)
card(5, -.02, -.42, .7404, .12); card(5, .014, -.418, .7409, -.08)
def stack(c, n, x, y):
    for k in range(n):
        bm = bmesh.new(); uv = bm.loops.layers.uv.new("UVMap"); N = 40; R0, T = .0195, .0033; P = [(0, 0), (R0 - .0008, 0), (R0, .0006), (R0, T - .0006), (R0 - .0008, T), (0, T)]
        V = [[bm.verts.new((r * math.cos(2 * math.pi * i / N), r * math.sin(2 * math.pi * i / N), z)) for r, z in P[1:5]] for i in range(N)]
        for i in range(N):
            for j in range(3):
                f = bm.faces.new((V[i][j], V[(i + 1) % N][j], V[(i + 1) % N][j + 1], V[i][j + 1])); f.smooth = True
                for l, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): l[uv].uv = ((c + a / N) / 4, (.01 + .17 * b / 3))
        for z, j, s in ((T, 3, 1), (0, 0, -1)):
            f = bm.faces.new([V[i][j] for i in (range(N) if s > 0 else reversed(range(N)))])
            for l in f.loops: l[uv].uv = ((c + .5 + .49 * l.vert.co.x / R0) / 4, .2 + .8 * (.5 + .49 * l.vert.co.y / R0))
        o = obj("chip", bm, M["chips"], False, "props"); o.location = (x + random.gauss(0, .0005), y + random.gauss(0, .0005), .7402 + k * T); o.rotation_euler[2] = random.uniform(0, 6.3)
for c, n, x, y in ((0, 11, -.21, .37), (1, 8, -.168, .385), (2, 13, -.19, .335), (3, 5, -.148, .345), (0, 4, .06, .12), (1, 3, .10, .105), (2, 2, .075, .08), (3, 14, .20, -.40), (0, 9, .242, -.385), (1, 12, .222, -.36), (2, 6, .262, -.42)): stack(c, n, x, y)
