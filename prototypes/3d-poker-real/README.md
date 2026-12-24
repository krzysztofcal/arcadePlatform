# Arcade Poker 3D: heads-up duel (prototype, do not merge)

A playable heads-up hand against one photorealistic opponent, rendered live in the browser with a free camera.
The rules, legal actions, hand ranking and the bot come from the real poker engine (`ws-server/poker`), the same way as offline poker. Play chips exist only in memory: no account, no CH, no network.

- `src/duel.js`: game (real engine), `src/hud.js`: buttons, `src/director.js`: turns game events into movement, `src/person.js`: skeleton, arm IK, face, `src/props.js`: bending cards and chips. `duel.check.mjs` plays 2,000 hands.
- `src/`: page code. Build: `THREE_DIR=<three package> node prototypes/3d-poker-real/build.mjs` (three.js 0.188.0, MIT).
- `recipe/`: Blender scripts used on Google Colab: `man_src.py` joins the head and body models and projects the reference photos, `rig3_src.py` adds the skeleton, blink and seated pose, `scene_src.py` builds the table and room and `out_src.py` bakes the light.
- The player is an invented, computer generated person. The 3D shapes come from Pixal3D / TRELLIS.2 (MIT) through ComfyUI.
- Table and room materials: Poly Haven (CC0): scuba_suede, brown_leather, sapele_veneer, herringbone_parquet.
- Only the lamp above the table is computed live; all other light is baked into textures.
- Playing cards: court cards from the CC0 "English pattern playing cards deck" by Dmitry Fomin (Wikimedia Commons); number cards drawn here.
- The opponent's face and gaze never depend on hidden cards; those stay inside `duel.js` until the showdown.
- Sounds: `src/sound.js`. Cards and chips are the cues of the real game (Kenney Casino Audio, CC0, licence in `assets/snd/`); knock, card flex, cloth and room tone are generated.
