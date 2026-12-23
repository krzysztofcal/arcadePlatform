import json, os, time, urllib.request, glob, subprocess, shutil
W, H, N = int(os.environ.get("W", 832)), int(os.environ.get("H", 480)), int(os.environ.get("N", 81))
SEED, NAME, P = int(os.environ.get("SEED", 7)), os.environ.get("NAME", "clip"), open("/content/prompt.txt").read()
NEG = "distorted face, changing face, cartoon, plastic skin, blurry, low quality, deformed hands, extra fingers, extra limbs, fused fingers, morphing cards, floating objects, text, subtitles, watermark, camera cut, extra people"
n = lambda t, **i: {"class_type": t, "inputs": i}
g = {"1": n("UnetLoaderGGUF", unet_name="high.gguf"), "2": n("UnetLoaderGGUF", unet_name="low.gguf"),
 "3": n("CLIPLoaderGGUF", clip_name="umt5.gguf", type="wan"), "4": n("VAELoader", vae_name="wan_vae.safetensors"),
 "5": n("LoraLoaderModelOnly", model=["1", 0], lora_name="high.safetensors", strength_model=1.0),
 "6": n("LoraLoaderModelOnly", model=["2", 0], lora_name="low.safetensors", strength_model=1.0),
 "7": n("ModelSamplingSD3", model=["5", 0], shift=5.0), "8": n("ModelSamplingSD3", model=["6", 0], shift=5.0),
 "9": n("CLIPTextEncode", clip=["3", 0], text=P), "10": n("CLIPTextEncode", clip=["3", 0], text=NEG),
 "11": n("LoadImage", image="start.png"),
 "12": n("WanImageToVideo", positive=["9", 0], negative=["10", 0], vae=["4", 0], start_image=["11", 0], width=W, height=H, length=N, batch_size=1),
 "13": n("KSamplerAdvanced", model=["7", 0], positive=["12", 0], negative=["12", 1], latent_image=["12", 2], add_noise="enable", noise_seed=SEED, steps=4, cfg=1.0, sampler_name="euler", scheduler="simple", start_at_step=0, end_at_step=2, return_with_leftover_noise="enable"),
 "14": n("KSamplerAdvanced", model=["8", 0], positive=["12", 0], negative=["12", 1], latent_image=["13", 0], add_noise="disable", noise_seed=0, steps=4, cfg=1.0, sampler_name="euler", scheduler="simple", start_at_step=2, end_at_step=4, return_with_leftover_noise="disable"),
 "15": n("VAEDecodeTiled", samples=["14", 0], vae=["4", 0], tile_size=512, overlap=64, temporal_size=64, temporal_overlap=8),
 "16": n("CreateVideo", images=["15", 0], fps=16.0), "17": n("SaveVideo", video=["16", 0], filename_prefix=NAME, format="mp4", codec="h264")}
A = {k: g[k] for k in ("1", "3", "4", "5", "7", "9", "10", "11", "12", "13")}
A["18"] = n("SaveLatent", samples=["13", 0], filename_prefix=NAME + "_lat")
B = {k: g[k] for k in ("2", "3", "4", "6", "8", "9", "10", "11", "12", "14", "15", "16", "17")}
B["19"] = n("LoadLatent", latent=NAME + ".latent"); B["14"]["inputs"]["latent_image"] = ["19", 0]
def restart():
    subprocess.run("pkill -9 -f 'main.py --port 8188'", shell=True); time.sleep(4)
    subprocess.Popen("cd /content/ComfyUI && nohup python main.py --port 8188 --disable-auto-launch >> /content/comfy.log 2>&1 &", shell=True)
    for i in range(80):
        time.sleep(3)
        try: urllib.request.urlopen("http://127.0.0.1:8188/system_stats"); return
        except Exception: pass
    raise SystemExit("server not ready")
def call(p, d=None):
    r = urllib.request.Request("http://127.0.0.1:8188" + p, json.dumps(d).encode() if d else None, {"Content-Type": "application/json"})
    try: return json.load(urllib.request.urlopen(r))
    except urllib.error.HTTPError as e: print(e.read().decode()[:2500]); raise SystemExit(1)
def run(graph):
    t = time.time(); pid = call("/prompt", {"prompt": graph})["prompt_id"]
    while True:
        time.sleep(5); h = call("/history/" + pid)
        if pid in h:
            x = h[pid]["status"]; print(x["status_str"], round(time.time() - t), "s", flush=True)
            if x["status_str"] != "success": print(json.dumps(x["messages"])[-2000:]); raise SystemExit(1)
            return
restart(); run(A)
lat = sorted(glob.glob(f"/content/ComfyUI/output/{NAME}_lat*.latent"))[-1]
shutil.copy(lat, f"/content/ComfyUI/input/{NAME}.latent")
restart(); run(B)
print(glob.glob(f"/content/ComfyUI/output/{NAME}*.mp4"))
