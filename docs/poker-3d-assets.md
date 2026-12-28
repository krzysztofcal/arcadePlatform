# 3D poker table: where everything comes from

Rights record for the release of the 3D view (#1676). Licence texts were read at their source on 2026-12-28.
The recipes (scripts that made the models) stay in Draft PR #1673 and are not shipped.

## In the shipped files

| Part | Source | Terms |
|---|---|---|
| `scene.js` library | three.js 0.188 | MIT, notice at the top of the file |
| Faces, bodies, clothes | pictures of invented people made with the image tools of Gemini and Codex, turned into 3D shapes by Pixal3D / TRELLIS.2 | own output, tools below |
| Hands | base mesh of MakeHuman, palm relief from its skins02 pack; skin from own generated pictures | CC0 |
| Hair, Santa hats, beard, glasses, chips, most gifts, legs, chairs | drawn in our own code | own work |
| Cloth, leather, wood, parquet | Poly Haven: scuba_suede, brown_leather, sapele_veneer, herringbone_parquet | CC0 |
| Cake | Poly Haven, "Strawberry Chocolate Cake" by Kuutti Siitonen | CC0 |
| Playing cards | "English pattern playing cards deck" by Dmitry Fomin (Wikimedia Commons), number cards drawn here | CC0 |
| Halls and house mark | pictures of the live Arcade Poker rooms and its own mark | own work |
| Sounds of cards and chips | Kenney Casino Audio, text in `poker/table3d/assets/snd/` | CC0 |
| Movements of the hands (`motion.json`) | joint angles measured on four Mixkit films: 100443, 100426, 100444, 40495 | Mixkit Stock Video Free License: commercial use, no credit needed. The films are not in the repository or the game |

## Tools that made them (not shipped)

| Tool | Licence |
|---|---|
| Pixal3D | MIT (licence file on `master`; an earlier version of it was for research only) |
| TRELLIS.2, MoGe | MIT, Microsoft |
| BiRefNet | MIT |
| NAF, MediaPipe | Apache 2.0 |
| DINOv3 | Meta's own licence. It covers the model and its code, which we do not pass on, and does not forbid commercial use. |

## Open points for the OWNER

- **Mixkit:** neither the public licence page nor the User Terms say anything about measuring movement in a film. We ship numbers, not pictures of the film. If this is not good enough, the clips can be replaced by movements drawn by hand.
- **Likeness:** all nine players and the croupier are invented; nobody's name or photo was used to make them. A check by eye for a chance likeness to a well-known person is a decision of the OWNER.
