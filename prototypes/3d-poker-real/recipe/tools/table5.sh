cd /tmp/xmas/man/job; colab-agent new -s t5 2>&1 | tail -1; U() { colab-agent upload -s t5 $1 $2 2>&1 | grep -i fail; }; U scene3_src.py /content/scene_src.py; U out5_src.py /content/out_src.py
timeout 5000 colab-agent exec -s t5 --timeout 0 --env SRC=scene_src.py --env MODE=bake --env BS=160 -f run_src.py 2>&1 | grep -E "baked|glb|rror:" | cut -c1-300
mkdir -p ../out5; for n in lm_table.png lm.json scene.glb; do colab-agent download -s t5 /content/scene/$n ../out5/$n 2>&1 | grep -i fail; done; colab-agent stop -s t5 | tail -1; ls -la ../out5; echo DONE
