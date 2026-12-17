# #1290 · Landing integration
[Spec](spec.md) · [Sequence and gates](../p1-1290-handoff.md) · [Tasks](tasks.md)

## Design
1. Compare live kcswh.com and the target site's base directory before editing. In landing/index.html insert a labelled section after .play-hero, outside game controls, using existing typography, tile and play-button styles. Keep the hero first. Avoid duplicate links around the thumbnail.
2. Select a non-identifying still from the existing 1920×1080 silent Stage master documented in #1290. Check the adjacent provenance README, rights and frame contents. Export one local WebP to landing/assets/poker-gameplay.webp, 16:9, up to 960 px wide and 120 KiB. No new build step. If unsafe, pause the artwork task rather than substitute unrelated footage.
3. In landing/css/landing.css scope layout to the new section. Use two columns when space permits, stack on mobile, reserve image dimensions, lazy-load below fold, retain visible focus and minimum 44 px touch targets. One line per selector.
4. Use [link and asset contract](contracts/links.md). No JS or changes to landing/js/landing-game.js. No CSP widening. Confirm exact destination response, keyboard navigation and YouTube handoff. No promise of signed-out playback.

## Constitution and handoff
Static HTML/CSS only, no new dependencies, permissions, analytics, DB, WS, AAB or Play listing. Manual checks [here](quickstart.md). Revert the isolated section, styles and still together if needed. No site activation or production publication. A poker-site preview is insufficient evidence for the landing site.

Review [Netlify Deploy Previews](https://docs.netlify.com/deploy/deploy-types/deploy-previews/). Site build availability, destination behavior, playback eligibility and thumbnail suitability remain unverified until checked.
