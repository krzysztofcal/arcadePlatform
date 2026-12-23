import subprocess, numpy as np, os, gc
subprocess.run("pkill -9 -f 'main.py --port 8188'", shell=True)
for f, w, h in (("real11", 640, 848), ("fox7", 832, 464)):
    src = f"/content/{f}.mp4"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    v = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
    ref = v[:8].astype(np.float32).mean(0); out = []; before = []; after = []
    for x in v:
        x = x.astype(np.float32)
        y = np.empty_like(x); keep = np.ones((h, w), bool)
        for it in range(4):
            c = [np.polyfit(x[..., k][keep][::7], ref[..., k][keep][::7], 1) for k in range(3)]
            y = np.stack([x[..., k] * c[k][0] + c[k][1] for k in range(3)], -1)
            e = np.abs(y - ref).mean(-1); keep = e < np.percentile(e, 60)
        out.append(np.clip(y, 0, 255).round().astype(np.uint8)); s = keep
        before.append(np.abs((x - ref)[s].mean(0)).max()); after.append(np.abs((y - ref)[s].mean(0)).max())
    print(f, "max shift before", round(max(before), 1), "at frame", int(np.argmax(before)), "after", round(max(after), 2))
    p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", "16", "-i", "-", "-c:v", "libx264", "-crf", "15", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", f"/content/{f}_flat.mp4"], stdin=subprocess.PIPE)
    p.communicate(b"".join(o.tobytes() for o in out))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"/content/{f}_flat.mp4", "-vf", "select='between(n,48,72)*not(mod(n,3))',scale=480:-1,tile=5x2", "-frames:v", "1", f"/content/{f}_flat.jpg"])
