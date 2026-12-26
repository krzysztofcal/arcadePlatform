# Arcade Poker 3D: table for six (prototype, do not merge)

You and five photorealistic bots at one table, with a croupier, rendered live in the browser with a free camera.
Rules, legal actions, side pots, hand ranking and the bots come from the real poker engine (`ws-server/poker`), the same way as offline poker. Play chips exist only in memory: no account, no CH, no network.

- `src/table.js`: game (real engine), `src/hud6.js`: buttons and name plates, `src/director.js`: turns game events into movement, `src/person.js`: skeleton, arm IK, face, `src/hand.js`: detailed hands whose fingers find the felt, chips or a card by themselves, `src/crew.js`: who sits where, `src/props.js`: bending cards and chips. `table.check.mjs` plays 2,000 hands.
- Build: `THREE_DIR=<three package> node prototypes/3d-poker-real/build.mjs` (three.js 0.188.0, MIT).
- `?test=6` shows the same table without a game and measures the frame rate of a phone.
- `?proba=1` shows two movements again and again: the croupier deals, Marek pushes chips; a button changes between the recorded and the old movement. `?ruch=stary` plays the whole game with the old movements.
- Recorded movement (`src/motion.json`, played by `src/film.js`): wrist path, turn and joint angles measured on two short films of real hands (Mixkit 100443 chip push, 100426 dealing; Mixkit Stock Video Free License). `recipe/motion/`: `fine.py` finds the hands (MediaPipe, Apache 2.0), `push.py` and `deal.py` fit our own hand model to every frame (frames too blurred for the tracker were marked by hand), `export.py` writes the clip. The films are not in the repository.
- All people are invented and computer generated. The 3D shapes come from Pixal3D / TRELLIS.2 (MIT) through ComfyUI.
- `recipe/crew/`: how a person is made on a free Colab machine. `two.sh <name>` runs everything: `head2_src.py` fits the photo to the scan with 478 face landmarks (MediaPipe, Apache 2.0) and makes a light head with one clean face texture, `head2b_src.py` joins the head with the neck of the body, `rigp2_src.py` adds skeleton, blink, mouth and the seated pose. `scene6_src.py` and `out6_src.py` build the room and bake its light.
- Hands (`recipe/crew/hand2.py`, four invented hands: man, woman, older woman, dark skin): the anatomy, five fingers and skin weights are the MakeHuman base mesh (CC0), the skin and nails come from our own generated photos (`hand_pictures.sh`), palm lines and relief from the mindfront skin in the MakeHuman skins02 pack (CC0). `src/hand.js` moves every finger by the angles of its joints, inside the range of a real hand; a finger that cannot reach stays relaxed. Chips and cards move only while a hand holds them, or slide on after a push.
- Table and room materials: Poly Haven (CC0): scuba_suede, brown_leather, sapele_veneer, herringbone_parquet.
- One light is computed live; it stands for the three lamps. Walls and floor take all their light from a baked picture. Shadows are refreshed often while hands move and rarely while everybody sits still.
- Two modes: `Eko` (default, straight to the screen, no extra passes) and `HD` (depth of field, grain). 60 pictures a second only while you turn the camera, 30 in the game, 20 while the table waits for you. People outside the picture are not drawn and are moved less often. `FIT` in `crew.js` corrects body and head sizes.
- Playing cards: court cards from the CC0 "English pattern playing cards deck" by Dmitry Fomin (Wikimedia Commons); number cards drawn here.
- Faces and gaze never depend on hidden cards; those stay inside `table.js` until the showdown.
- Sounds: `src/sound.js`. Cards and chips are the cues of the real game (Kenney Casino Audio, CC0, licence in `assets/snd/`); knock, card flex, cloth and room tone are generated.
