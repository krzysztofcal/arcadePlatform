# two.sh <who,who> : process one or two people at the same time on the open Colab session p2, then prepare the web files
D=/mnt/HC_Volume_107462648/copilot-work/_offload/3d-duel-models; S=p2; cd $D/rig; exec 9>$D/p2.lock; flock 9; U() { colab-agent upload -s $S $1 $2 2>&1 </dev/null | grep -i fail; }; G() { colab-agent download -s $S $1 $2 2>&1 </dev/null | grep -i fail; }
for f in person_src.py head2_src.py head2b_src.py rigp2_src.py crew.json run2.py; do U $f /content/$f; done
for W in ${1//,/ }; do for k in head body; do U ../crew/${W}_$k.glb /content/${W}_$k.glb; U ../crew/c_${W}_$k.png /content/${W}_$k.png; done; done
timeout 3000 colab-agent exec -s $S --timeout 0 --env WHOS=$1 -f run2.py 2>&1 </dev/null | grep -vE "WARN|Deprec" | cut -c1-300
for W in ${1//,/ }; do for n in see_front see_left see_right tex; do G /content/dbg/${W}_$n.jpg $D/dbg/${W}_$n.jpg; done; rm -rf ../out/$W; mkdir -p ../out/$W; for n in man.bin man.gltf man_body_mr.jpg man_head_mr.jpg ${W}_bcol.jpg ${W}_bnor.jpg ${W}_col.jpg ${W}_nor.jpg; do G /content/w_$W/man_out/$n ../out/$W/$n; done; bash assets2.sh $W; echo "READY $W"; done
