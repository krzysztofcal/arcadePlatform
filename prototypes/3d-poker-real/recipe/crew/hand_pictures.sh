cd $(dirname $0)
one() { cat > $1.txt <<P
Use your image generation tool to create ONE square image: a 3D scanning reference photo of a single RIGHT human hand with the wrist and a short piece of bare forearm, seen exactly from above onto the back of the hand. $2
Pose: the hand is flat and relaxed, palm down, fingers straight and pointing up in the picture, all four fingers clearly separated from each other by small gaps, the thumb spread out to the left at about 40 degrees. Forearm enters from the bottom edge middle. Exactly five fingers with correct anatomy, natural proportions, visible knuckles, skin folds over the joints, fine skin texture with pores, veins and tendons slightly visible, real fingernails. No jewellery, no sleeve, no watch.
The hand fills about 85 percent of the picture height. Completely even soft light without shadows or highlights, plain flat mid grey background, long lens, photographic realism, sharp everywhere, no text.
Save the result as $PWD/$1.png and do nothing else.
P
timeout 290 codex exec --skip-git-repo-check -s workspace-write -c model_reasoning_effort=low -C $PWD - < $1.txt > $1.log 2>&1; ls -la $1.png; }
one h_man "Hand of a man about 45 with fair, slightly weathered skin, short clean nails." &
one h_lady "Hand of a woman about 30 with fair smooth skin, slender fingers, medium length natural nails with glossy dark red nail polish." &
wait
one h_dark "Hand of a man about 25 with dark brown skin, the nails lighter, short and clean." &
one h_old "Hand of a woman about 68 with fair thin wrinkled skin, visible veins, a few age spots, short neat nails with clear polish." &
wait; echo GEN DONE
