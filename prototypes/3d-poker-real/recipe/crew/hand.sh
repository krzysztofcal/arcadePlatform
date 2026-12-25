# hand.sh <name> <size in m> : one hand on the open Colab session p2
D=/mnt/HC_Volume_107462648/copilot-work/_offload/3d-duel-models; S=p2; W=$1; cd $D/rig; U() { colab-agent upload -s $S $1 $2 2>&1 </dev/null | grep -i fail; }; G() { colab-agent download -s $S $1 $2 2>&1 </dev/null | grep -i fail; }
U hand_src.py /content/hand_src.py; U ../hands/$W.glb /content/$W.glb; U ../hands/$W.png /content/$W.png
cat > /tmp/xmas/hrun.py <<'P'
import subprocess, sys, os
r = subprocess.run([sys.executable, "/content/hand_src.py"], capture_output=True, text=True, cwd="/content"); print("\n".join(l for l in r.stdout.splitlines() if "INFO" not in l)[-3000:], "\n".join(l for l in r.stderr.splitlines() if "INFO" not in l and "0000 " not in l)[-1500:], "EXIT", r.returncode)
P
timeout 1500 colab-agent exec -s $S --timeout 0 --env WHO=$W --env SIZE=$2 -f /tmp/xmas/hrun.py 2>&1 </dev/null | grep -vE "WARN|Deprec" | cut -c1-600
mkdir -p ../hands/out_$W; for n in hand handtex lm_render render; do G /content/dbg/${W}_$n.jpg ../hands/out_$W/dbg_$n.jpg; done; for n in hand.gltf hand.bin hand.json ${W}_col.jpg ${W}_nor.jpg; do G /content/hand_$W/$n ../hands/out_$W/$n; done; ls ../hands/out_$W | tr '\n' ' '
