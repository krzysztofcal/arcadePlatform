import subprocess, sys, os
subprocess.run("pip show bpy >/dev/null 2>&1 || (pip install -q bpy==5.2.6 --extra-index-url https://download.blender.org/pypi/; apt-get install -y -qq libxi6 libxxf86vm1 libxfixes3 libxrender1 libgl1 libegl1 libsm6 libxkbcommon0) >/dev/null 2>&1", shell=True)
r = subprocess.run([sys.executable, "/content/" + os.environ["SRC"]], capture_output=True, text=True)
print("\n".join(l for l in r.stdout.splitlines() if "INFO" not in l and "Saved" not in l)[-1800:], r.stderr[-1800:]); raise SystemExit(r.returncode)
