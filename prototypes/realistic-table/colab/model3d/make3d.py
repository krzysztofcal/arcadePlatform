import json, os, time, urllib.request, glob, subprocess, copy
E = os.environ.get; NAME = E("NAME", "fox"); RES = int(E("RES", 1024)); FACES = int(E("FACES", 150000)); TEX = int(E("TEX", 2048)); REM = int(E("REM", 512)); SEED = int(E("SEED", 42))
n = lambda t, **i: {"class_type": t, "inputs": i}
g = {"img": n("LoadImage", image=E("IMG", "start.png")), "bgm": n("LoadBackgroundRemovalModel", bg_removal_name="birefnet.safetensors"),
 "msk": n("RemoveBackground", bg_removal_model=["bgm", 0], image=["img", 0]),
 "crop": n("ImageCropToMask", images=["img", 0], masks=["msk", 0], width=1024, height=1024, pad_factor=1.1, grow_mask=0, background="#000000"),
 "prev": n("SaveImage", images=["crop", 0], filename_prefix=NAME + "_crop"),
 "moge": n("LoadMoGeModel", model_name="moge_2_vitl_normal_fp16.safetensors"),
 "geo": n("MoGeInference", moge_model=["moge", 0], image=["crop", 0], resolution_level=9, fov_x_degrees=0.0, batch_size=4, force_projection=True, apply_mask=True, refine_steps=3),
 "fov": n("MoGeGeometryToFOV", moge_geometry=["geo", 0], axis="horizontal", unit="degrees"),
 "cv": n("CLIPVisionLoader", clip_name="dino_v3_L_naf_fp32.safetensors"),
 "cond": n("Pixal3DConditioning", clip_vision_model=["cv", 0], image=["crop", 0], camera_angle_x=["fov", 0]),
 "un": n("UNETLoader", unet_name="pixal3d_int8_convrot.safetensors", weight_dtype="default"),
 "sv": n("VAELoader", vae_name="trellis_2_shape_vae_bf16.safetensors"), "tv": n("VAELoader", vae_name="trellis_2_texture_vae_bf16.safetensors"),
 "c1": n("CFGOverride", model=["un", 0], cfg=1.0, start_percent=0.667, end_percent=1.0), "r1": n("RescaleCFG", model=["c1", 0], multiplier=0.7), "m1": n("ModelSamplingSD3", model=["r1", 0], shift=5.0),
 "c2": n("CFGOverride", model=["un", 0], cfg=1.0, start_percent=0.769, end_percent=1.0), "r2": n("RescaleCFG", model=["c2", 0], multiplier=0.5),
 "l1": n("EmptyTrellis2LatentStructure", batch_size=1),
 "k1": n("KSampler", model=["m1", 0], positive=["cond", 0], negative=["cond", 1], latent_image=["l1", 0], seed=SEED + 14, steps=12, cfg=7.5, sampler_name="euler", scheduler="normal", denoise=1.0),
 "vox": n("VaeDecodeStructureTrellis2", samples=["k1", 0], vae=["sv", 0], resolution="32"),
 "s2": n("Trellis2ShapeStage", positive=["cond", 0], negative=["cond", 1], voxel=["vox", 0]),
 "k2": n("KSampler", model=["r2", 0], positive=["s2", 0], negative=["s2", 1], latent_image=["s2", 2], seed=SEED, steps=20, cfg=7.5, sampler_name="euler", scheduler="normal", denoise=1.0),
 "s3": n("Trellis2UpsampleStage", positive=["s2", 0], negative=["s2", 1], shape_latent=["k2", 0], vae=["sv", 0], target_resolution=RES),
 "k3": n("KSampler", model=["r2", 0], positive=["s3", 0], negative=["s3", 1], latent_image=["s3", 2], seed=SEED, steps=12, cfg=7.5, sampler_name="euler", scheduler="simple", denoise=1.0),
 "s4": n("Trellis2TextureStage", positive=["s3", 0], negative=["s3", 1], shape_latent=["k3", 0]),
 "k4": n("KSampler", model=["un", 0], positive=["s4", 0], negative=["s4", 1], latent_image=["s4", 2], seed=SEED + 1, steps=12, cfg=1.0, sampler_name="euler", scheduler="normal", denoise=1.0),
 "ds": n("VaeDecodeShapeTrellis", samples=["k3", 0], vae=["sv", 0]),
 "dt": n("VaeDecodeTextureTrellis", samples=["k4", 0], vae=["tv", 0], shape_subdivides=["ds", 1]),
 "rm": {"class_type": "RemeshMesh", "inputs": {"mesh": ["ds", 0], "resolution": REM, "sign_mode": "solid", "sign_mode.fill": 20.0, "sign_mode.qef": False, "band": 1.0, "project_back": 0.0, "fix_poles": False, "smooth_iters": 2, "drop_small_components": 0.01, "precluster_max_verts": 20000000}},
 "dm": n("DecimateMesh", mesh=["rm", 0], target_face_count=FACES, placement_mode="midpoint"),
 "sn": n("MeshSmoothNormals", mesh=["dm", 0], crease_angle=180.0),
 "uv": n("UnwrapMesh", mesh=["sn", 0], segmenter="pec", resolution=TEX, padding=2, weld_distance=0.0002),
 "tx": n("BakeTextureFromVoxel", mesh=["uv", 0], voxel_colors=["dt", 0], texture_size=TEX, reference_mesh=["ds", 0]),
 "nm": n("BakeNormalMapFromMesh", low_poly=["uv", 0], high_poly=["rm", 0], resolution=TEX, cage_distance=0.05, ignore_backfaces=True),
 "ap": n("ApplyTextureToMesh", mesh=["uv", 0], base_color=["tx", 0], metallic=["tx", 1], roughness=["tx", 2], normal_map=["nm", 0]),
 "n2": n("MeshSmoothNormals", mesh=["ap", 0], crease_angle=180.0),
 "out": n("SaveGLB", mesh=["n2", 0], filename_prefix="3d/" + NAME)}

open("/content/ComfyUI/custom_nodes/keep.py", "w").write("""
import torch, os
class Any(str):
    def __ne__(self, o): return False
    def __eq__(self, o): return True
    __hash__ = str.__hash__
A = Any("*")
def cpu(x, seen=None):
    if torch.is_tensor(x): return x.detach().cpu()
    if isinstance(x, dict): return {k: cpu(v) for k, v in x.items()}
    if isinstance(x, (list, tuple)): return type(x)(cpu(v) for v in x)
    if hasattr(x, '__dict__'):
        for k, v in list(vars(x).items()): setattr(x, k, cpu(v))
    return x
class Keep:
    OUTPUT_NODE = True; RETURN_TYPES = (); FUNCTION = 'go'; CATEGORY = 'x'
    @classmethod
    def INPUT_TYPES(c): return {'required': {'v': (A, {}), 'name': ('STRING', {'default': ''})}}
    def go(self, v, name): torch.save(cpu(v), '/content/keep_' + name + '.pt'); return ()
class Take:
    RETURN_TYPES = (A,); FUNCTION = 'go'; CATEGORY = 'x'
    @classmethod
    def INPUT_TYPES(c): return {'required': {'name': ('STRING', {'default': ''})}}
    def go(self, name): return (torch.load('/content/keep_' + name + '.pt', weights_only=False),)
NODE_CLASS_MAPPINGS = {'Keep': Keep, 'Take': Take}
""")
def call(p, d=None):
    r = urllib.request.Request("http://127.0.0.1:8188" + p, json.dumps(d).encode() if d else None, {"Content-Type": "application/json"})
    try: return json.load(urllib.request.urlopen(r))
    except urllib.error.HTTPError as e: print(e.read().decode()[:3000]); raise SystemExit(1)
def restart():
    subprocess.run("pkill -9 -f 'main.py --port 8188'", shell=True); time.sleep(4)
    subprocess.Popen("cd /content/ComfyUI && nohup python main.py --port 8188 --disable-auto-launch --cache-none >> /content/comfy.log 2>&1 &", shell=True)
    for i in range(80):
        time.sleep(3)
        try: urllib.request.urlopen("http://127.0.0.1:8188/system_stats"); return
        except Exception: pass
    raise SystemExit("server not ready")
def sub(outs, takes):
    """graph with only what the outputs need; `takes` maps (node, slot) to a saved file"""
    G, todo = {}, []
    def fix(v):
        if isinstance(v, list) and len(v) == 2 and v[0] in g:
            if tuple(v) in takes:
                k = "take_" + takes[tuple(v)]; G[k] = n("Take", name=takes[tuple(v)]); return [k, 0]
            todo.append(v[0])
        return v
    for k, node in outs.items(): G[k] = {"class_type": node["class_type"], "inputs": {a: fix(b) for a, b in node["inputs"].items()}}
    while todo:
        k = todo.pop()
        if k not in G: G[k] = {"class_type": g[k]["class_type"], "inputs": {a: fix(b) for a, b in g[k]["inputs"].items()}}
    return G
def run(label, graph):
    restart(); t = time.time(); r = call("/prompt", {"prompt": graph}); pid = r["prompt_id"]
    if r.get("node_errors"): print("errors", json.dumps(r["node_errors"])[:2000])
    while True:
        time.sleep(4)
        try: h = call("/history/" + pid)
        except (urllib.error.URLError, ConnectionError): print(label, "SERVER DIED", round(time.time() - t), open("/content/comfy.log").read()[-700:]); raise SystemExit(1)
        if pid in h:
            s = h[pid]["status"]; print(label, s["status_str"], round(time.time() - t), "s", flush=True)
            if s["status_str"] != "success": print(json.dumps(s["messages"])[-1800:]); raise SystemExit(1)
            return
K = lambda src, name: n("Keep", v=src, name=NAME + "_" + name)
stages = E("STAGES", "123")
if "1" in stages: run("latents", sub({"a": K(["k3", 0], "shape"), "b": K(["k4", 0], "tex"), "prev": g["prev"]}, {}))
T = {("k3", 0): NAME + "_shape", ("k4", 0): NAME + "_tex"}
if "2" in stages: run("decode", sub({"a": K(["ds", 0], "mesh"), "b": K(["dt", 0], "vox")}, T))
T.update({("ds", 0): NAME + "_mesh", ("dt", 0): NAME + "_vox"})
if "3" in stages:
    run("remesh", sub({"a": K(["rm", 0], "hi"), "b": K(["uv", 0], "low")}, T)); T.update({("rm", 0): NAME + "_hi", ("uv", 0): NAME + "_low"})
    run("bake", sub({"out": g["out"]}, T))
print([(f, round(os.path.getsize(f) / 1e6, 1)) for f in glob.glob(f"/content/ComfyUI/output/3d/{NAME}*")])
