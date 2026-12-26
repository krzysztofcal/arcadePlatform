# person.sh <who> <session> <create?>
W=$1; S=$2; P=$(echo $W | cut -c1); cd /tmp/xmas/man/job; [ "$3" = new ] && colab-agent new -s $S 2>&1 | tail -1; U() { colab-agent upload -s $S $1 $2 2>&1 | grep -i fail; }
U person_src.py /content/person_src.py; U rigp_src.py /content/rigp_src.py; U ${P}head.png /content/${P}head.png; U ${P}body.png /content/${P}body.png; [ "$3" = new ] && for n in head body; do U ../$P$n.glb /content/$P$n.glb; done
R() { timeout 900 colab-agent exec -s $S --timeout 0 --env WHO=$W --env SRC=$1 -f run_src.py 2>&1 | grep -vE "INFO|WARN|Deprec|ERROR (Dr|Me)" | tail -16 | cut -c1-260; }
R person_src.py; R rigp_src.py; mkdir -p ../out4/$W; colab-agent exec -s $S --timeout 60 -f lsman.py 2>/dev/null | tr ' ' '\n' | grep -E "\.(jpg|png|bin|gltf)$" | while read n; do colab-agent download -s $S /content/man_out/$n ../out4/$W/$n 2>&1 </dev/null | grep -i fail; done
[ "$3" = new ] && colab-agent stop -s $S | tail -1; ls -la ../out4/$W; echo DONE
