# room.sh : builds and bakes the room with three lamps and seven chairs on the open Colab session p2
D=/mnt/HC_Volume_107462648/copilot-work/_offload/3d-duel-models; S=p2; cd $D/rig; U() { colab-agent upload -s $S $1 $2 2>&1 </dev/null | grep -i fail; }
U scene6_src.py /content/scene_src.py; U out6_src.py /content/out_src.py; U run_src.py /content/run_src.py
timeout 7000 colab-agent exec -s $S --timeout 0 --env SRC=scene_src.py --env MODE=bake ${ONLY:+--env ONLY=$ONLY} --env BS=${BS:-96} -f run_src.py 2>&1 </dev/null | grep -E "device|baked|glb|rror|line" | cut -c1-300
mkdir -p $D/${OUT:-room6}; for n in lm_room.png lm_table.png lm_lamp.png lm.json scene.glb; do colab-agent download -s $S /content/scene/$n $D/${OUT:-room6}/$n 2>&1 </dev/null | grep -i fail; done; ls -la $D/${OUT:-room6}; echo ROOM DONE
