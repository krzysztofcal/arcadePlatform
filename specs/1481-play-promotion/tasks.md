# #1481 · Ordered work
## Setup and foundations
- [X] T001 Map trusted Internal acceptance and signed evidence from .github/workflows/android-release-aab.yml to docs/play-public-promotion.md.
- [X] T002 Define strict production-only inputs and provenance checks in scripts/ops/play-production-promote.mjs. Document receipt preservation before expiry.
## US1 · MVP rehearsal
- [X] T003 [US1] Build preparePromotion and phone summary in scripts/ops/play-production-promote.mjs with explicit reason codes and offline rehearsal.
- [X] T004 [US1] Prove preflight blocks incomplete or stale evidence in tests/play-production-promote.test.mjs.
## US2 · Future update
- [X] T005 [US2] Add .github/workflows/google-play-production-promote.yml with manual main-only dispatch, protected owner approval and no inherited credentials.
- [X] T006 [US2] Implement promoteExistingBundle and classifyPublication in scripts/ops/play-production-promote.mjs following contracts/promotion.md.
- [X] T007 [US2] Prove write bounds and recovery in tests/play-production-promote.test.mjs with synthetic responses including competing edits and ambiguous commits.
## Final checks
- [X] T008 Complete docs/play-public-promotion.md with first-launch boundary, required future operator configuration, approval and recovery. Run specs/1481-play-promotion/quickstart.md offline.
