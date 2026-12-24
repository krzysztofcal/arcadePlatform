# Arcade Poker 3D: realism sample (prototype, do not merge)

One photorealistic player at a part of the poker table, rendered live in the browser with a free camera.

- `src/`: page code. Build: `THREE_DIR=<three package> node prototypes/3d-poker-real/build.mjs` (three.js 0.188.0, MIT).
- `recipe/`: Blender scripts used on Google Colab: `man_src.py` joins the head and body models and projects the reference photos, `rig3_src.py` adds the skeleton, blink and seated pose, `scene_src.py` builds the table and room and `out_src.py` bakes the light.
- The player is an invented, computer generated person. The 3D shapes come from Pixal3D / TRELLIS.2 (MIT) through ComfyUI.
- Table and room materials: Poly Haven (CC0): scuba_suede, brown_leather, sapele_veneer, herringbone_parquet.
- Only the lamp above the table is computed live; all other light is baked into textures.
