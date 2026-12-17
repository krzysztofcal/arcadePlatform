# #1290 · Arcade Poker on KCSWH
17 December 2026 · Product decisions 1.1–1.3 · English landing only

## User stories and acceptance
1. **US1 · P1 · Watch.** An adult visitor recognizes Arcade Poker on the home page and can watch genuine gameplay. Given a fresh visit, the film stays unloaded until the visitor chooses “Watch gameplay”. The thumbnail and label have a single accessible destination. If YouTube requests sign-in, its checks remain intact.
2. **US2 · P1 · Play.** A visitor can choose “Play now” independently of the film. Even if YouTube is unavailable, the button opens the web poker lobby with its existing eligibility and account checks.

## Requirements
- FR1. Add one distinctive section between the demo and the introduction. Preserve the existing game, navigation, consent controls and small-screen layout.
- FR2. Proposed copy “Arcade Poker” / “Play poker with virtual chips. No cash prizes.” / “Gameplay recorded on an Android test build.” Use one approved frame, no player identifiers, autoplay, external thumbnail request, embedded player or implied public Android availability.
- FR3. OWNER requests no standalone 18+ badge in the section. Keep adult audience, adult-only Terms, video restriction and Play controls unchanged. No youth targeting. Confirm suitability of the exact promotion and copy before publication under #1140 D4. If a disclosure is needed, return the copy for approval.
- FR4. No change to Play listing video, gameplay, visitor tracking or hosting.

## Success and limits
At 360, 768 and 1440 CSS pixels both actions remain reachable by keyboard and touch, no horizontal overflow, no third-party video request before activation. Broken art leaves readable actions. Success means a reviewed preview or a documented preview blocker, never an implied live change.
