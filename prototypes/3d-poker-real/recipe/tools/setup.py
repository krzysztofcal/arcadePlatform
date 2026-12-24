import subprocess, os, time, json, urllib.request, concurrent.futures as cf
def sh(c):
    r = subprocess.run(c, shell=True, capture_output=True, text=True)
    if r.returncode: print("FAIL", c[:120], r.stderr[-1500:]); raise SystemExit(1)
    return r.stdout
os.chdir("/content")
if not os.path.isdir("ComfyUI"): sh("git clone -q --depth 1 https://github.com/comfyanonymous/ComfyUI")
sh("pip install -q -r ComfyUI/requirements.txt"); sh("pip install -q -U protobuf")
P = "https://huggingface.co/Comfy-Org/"
F = [("Pixal3D", "vae/trellis_2_texture_vae_bf16.safetensors"), ("Pixal3D", "vae/trellis_2_shape_vae_bf16.safetensors"),
     ("Pixal3D", "clip_vision/dino_v3_L_naf_fp32.safetensors"), ("MoGe", "geometry_estimation/moge_2_vitl_normal_fp16.safetensors"),
     ("BiRefNet", "background_removal/birefnet.safetensors"), ("Pixal3D", "diffusion_models/pixal3d_int8_convrot.safetensors"),
     ("TRELLIS.2", "diffusion_models/trellis_2_int8_convrot.safetensors")]
def get(x):
    d = "ComfyUI/models/" + x[1]; os.makedirs(os.path.dirname(d), exist_ok=True)
    if not os.path.exists(d + ".ok"): sh(f"curl -sfL --retry 3 -o {d} {P}{x[0]}/resolve/main/{x[1]}"); open(d + ".ok", "w").close()
    return x[1], round(os.path.getsize(d) / 1e9, 2)
with cf.ThreadPoolExecutor(3) as p:
    for r in p.map(get, F): print(r, flush=True)
subprocess.run("pkill -9 -f 'main.py --port 8188'", shell=True); time.sleep(3)
subprocess.Popen("cd ComfyUI && nohup python main.py --port 8188 --disable-auto-launch --cache-none > /content/comfy.log 2>&1 &", shell=True)
for i in range(60):
    time.sleep(5)
    try: info = json.load(urllib.request.urlopen("http://127.0.0.1:8188/object_info")); break
    except Exception: pass
else: print("NOT READY", open("/content/comfy.log").read()[-3000:]); raise SystemExit(1)
want = ["EmptyTrellis2LatentStructure","Trellis2ShapeStage","Trellis2UpsampleStage","Trellis2TextureStage","VaeDecodeStructureTrellis2","VaeDecodeShapeTrellis","VaeDecodeTextureTrellis","Pixal3DConditioning","Trellis2Conditioning","MoGeInference","MoGeGeometryToFOV","LoadMoGeModel","RemeshMesh","DecimateMesh","MeshSmoothNormals","UnwrapMesh","BakeTextureFromVoxel","BakeNormalMapFromMesh","BakeAmbientOcclusion","ApplyTextureToMesh","MeshToFile3D","Save3DAdvanced","SaveGLB","ImageCropToMask","RemoveBackground","LoadBackgroundRemovalModel","CFGOverride","RescaleCFG","CLIPVisionLoader"]
json.dump({k: {"in": info[k]["input"], "out": info[k]["output"], "names": info[k].get("output_name")} if k in info else None for k in want}, open("/content/info.json", "w"))
print("ready; missing:", [k for k in want if k not in info])
