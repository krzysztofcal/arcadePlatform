import subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
def go(who):
    out = ""
    for stage in ("head2_src.py,head2b_src.py", "rigp2_src.py"):
        c = "".join(open("/content/" + f).read() + "\n" for f in stage.split(",")); f = f"/content/_all_{who}_{stage[:4]}.py"; open(f, "w").write(c)
        r = subprocess.run([sys.executable, f], capture_output=True, text=True, cwd="/content", env={**os.environ, "WHO": who, "OMP_NUM_THREADS": "1"}); out += "\n".join(l for l in r.stdout.splitlines() if "INFO" not in l and "Saved" not in l)[-2600:] + "\n" + "\n".join(l for l in r.stderr.splitlines() if "INFO" not in l and "0000 " not in l)[-1500:] + f"\nEXIT {who} {r.returncode}\n"
        if r.returncode: break
    return out
for o in ThreadPoolExecutor(1).map(go, os.environ["WHOS"].split(",")): print(o, flush=True)
