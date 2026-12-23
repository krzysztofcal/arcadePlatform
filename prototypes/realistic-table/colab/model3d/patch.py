import re, subprocess, time, urllib.request, glob
for f in glob.glob("/content/ComfyUI/comfy_extras/mesh3d/**/*.py", recursive=True) + ["/content/ComfyUI/comfy_extras/nodes_mesh_postprocess.py"]:
    s = open(f).read()
    for m in re.finditer(r".*torch\.linalg\.\w+\(.*", s): print(f.split("comfy_extras/")[1], m.group(0).strip()[:160])
    n = s.replace("torch.linalg.solve(AtA, Atb)", "torch.linalg.solve(AtA.cpu(), Atb.cpu())")
    if n != s: open(f, "w").write(n); print("patched", f)
subprocess.run("pkill -9 -f 'main.py --port 8188'", shell=True); time.sleep(4)
subprocess.Popen("cd /content/ComfyUI && nohup python main.py --port 8188 --disable-auto-launch --cache-none > /content/comfy.log 2>&1 &", shell=True)
for i in range(60):
    time.sleep(3)
    try: urllib.request.urlopen("http://127.0.0.1:8188/system_stats"); print("ready"); break
    except Exception: pass
