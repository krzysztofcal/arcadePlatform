# Arcade Poker · Google Play listing

**29 December 2026 · [#1140](https://github.com/krzysztofcal/arcadePlatform/issues/1140) · [Android roadmap](https://github.com/krzysztofcal/arcadePlatform/issues/1138)**

Use this package to review the listing for `pl.kcswh.arcadepoker`. The English and Polish drafts are ready to compare with Play Console. **Hold submission.** The current test builds differ. Compare the December captures with the intended release and complete the Console checks before submitting.

| Material | Status |
| --- | --- |
| [English copy](store-listing-en.md) and [Polish copy](store-listing-pl.md) | Three fields per locale. Counts include line breaks. [Play limits](https://support.google.com/googleplay/android-developer/answer/9859152?hl=en) are 30, 80 and 4,000 characters. |
| [Emerald Palace](assets/feature-graphic-proposal-2.png) | Owner-approved feature graphic. Verified 1024 × 500, RGB PNG with no alpha. Keep [proposal 1](assets/feature-graphic-proposal-1.png) for comparison only. |
| Store icon | Compare the actual 512 × 512, 32-bit PNG in Console with the approved branding. The Android launcher vector alone cannot verify the listing. |
| [December screenshots and localized alt text](screenshots.md) | Eight phone and four tablet captures replace the November review set. All show the English UI. Check seasonal artwork and each locale in Console. |
| [Screenshot replacement](../google-play-production-screenshots.md) | Protected API workflow for existing Polish and US English galleries. Owner setup and approval required. |
| [Closed test](closed-testing.md) | Serving builds, signed bundle checks, tester evidence, retest steps and application criteria. |
| [P01](p01-policy-legal.md) and [Data safety](data-safety-2026-12-24-auth0.csv) | Review Console answers against all distributed builds. The [November audit](policy-compliance-verification.md), [P04](p04-account-data-readiness.md) and earlier CSVs are historical. |

## Check the copy against the game

- [Guest play](../../poker/poker.js#L3602) uses temporary chips at a [private table with bots](../../ws-server/poker/table/table-manager.mjs#L869). Multiplayer and server-hosted Single Player use an account and CH.
- [Poker Offline](../../poker/offline/offline-game.mjs#L28) starts with 5,000 local chips. The wallet refills to 5,000 below 100. Buying in again is a separate action.
- [Onboarding](../../js/profile-onboarding.js#L223) attempts the one-time welcome credit automatically after Terms acceptance. If still eligible, a player can recover it from the [lobby](../../poker/poker.js#L2562) or [profile](../../js/account-page.js#L1569). Avoid promises about the amount or availability.
- [Supporter Badges](../../mobile/poker/support-billing.js) are optional cosmetic purchases in both test builds. Recheck billing scope and regional prices for the public build. Verify the [deletion link](https://play.kcswh.pl/account.html#account-deletion), in-app path and retention wording before release.

## Decisions still required

Confirm the actual audience and minor restrictions, IARC results, ads declaration, contact details, account access for reviewers and the Poland assessment in P01. Keep Algeria, Iran, South Korea, Libya, Qatar, Syria and Yemen excluded on every track. Check Internal invitations separately. Do not appeal without a Korean GRAC rating. Follow the [market restrictions](../google-play-production-internal.md#excluded-markets).

Keep #1140 open. Google decides production access. The OWNER approves the exact public build and rollout separately.
