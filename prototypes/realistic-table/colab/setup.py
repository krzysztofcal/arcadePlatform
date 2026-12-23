import subprocess, os, shutil, concurrent.futures as cf
def sh(c):
    r = subprocess.run(c, shell=True, capture_output=True, text=True)
    if r.returncode: print("FAIL", c[:120], r.stderr[-1500:]); raise SystemExit(1)
    return r.stdout
os.chdir("/content")
if not os.path.isdir("ComfyUI"):
    sh("git clone -q --depth 1 https://github.com/comfyanonymous/ComfyUI")
    sh("git clone -q --depth 1 https://github.com/city96/ComfyUI-GGUF ComfyUI/custom_nodes/ComfyUI-GGUF")
sh("pip install -q -r ComfyUI/requirements.txt -r ComfyUI/custom_nodes/ComfyUI-GGUF/requirements.txt")
sh("pip install -q -U protobuf")
H = "https://huggingface.co/"
R = H + "Comfy-Org/Wan_2.2_ComfyUI_Repackaged/resolve/main/split_files/"
Q = H + "QuantStack/Wan2.2-I2V-A14B-GGUF/resolve/main/"
F = [(Q + "HighNoise/Wan2.2-I2V-A14B-HighNoise-Q4_K_S.gguf", "unet/high.gguf"),
     (Q + "LowNoise/Wan2.2-I2V-A14B-LowNoise-Q4_K_S.gguf", "unet/low.gguf"),
     (H + "city96/umt5-xxl-encoder-gguf/resolve/main/umt5-xxl-encoder-Q4_K_M.gguf", "text_encoders/umt5.gguf"),
     (R + "vae/wan_2.1_vae.safetensors", "vae/wan_vae.safetensors"),
     (R + "loras/wan2.2_i2v_lightx2v_4steps_lora_v1_high_noise.safetensors", "loras/high.safetensors"),
     (R + "loras/wan2.2_i2v_lightx2v_4steps_lora_v1_low_noise.safetensors", "loras/low.safetensors")]
def get(x):
    d = "ComfyUI/models/" + x[1]; os.makedirs(os.path.dirname(d), exist_ok=True)
    if not os.path.exists(d + ".ok"):
        sh(f"curl -sfL --retry 3 -o {d} '{x[0]}'"); open(d + ".ok", "w").close()
    return x[1], round(os.path.getsize(d) / 1e9, 2)
with cf.ThreadPoolExecutor(3) as p:
    for r in p.map(get, F): print(r, flush=True)
subprocess.Popen("cd ComfyUI && nohup python main.py --port 8188 --disable-auto-launch > /content/comfy.log 2>&1 &", shell=True)
import time, urllib.request
for i in range(60):
    time.sleep(5)
    try: urllib.request.urlopen("http://127.0.0.1:8188/system_stats"); print("comfy ready"); break
    except Exception: pass
else: print("NOT READY"); print(open("/content/comfy.log").read()[-3000:])
