# P01 · Arcade Poker closed testing (#1140)

**13 December 2026 · D1 scope selected, D2–D4 pending.** This working assessment covers the Production package `pl.kcswh.arcadepoker`. Closed testing distributes the app to real people. Internal acceptance does not approve closed distribution, public release or any payment. Recheck the selected build and Console before uploading.

## What changed since the December 4 audit

- #1285 delivered optional Bronze, Silver and Gold Supporter Badges. The OWNER accepted the Internal shop for VC5. The former assumption that the product has no paid content is obsolete.
- #1484 and #1485 have final OWNER acceptance. Both [Polish](store-listing-pl.md) and [English](store-listing-en.md) listing drafts mention badges and target adults. Verify the actual Console copy, screenshots and offer against the chosen test build.
- [Terms a4](../../legal/terms.2026-12-10-a4.en.html) sections 1–2 and 7 describe free gameplay, virtual chips and optional one-time purchases. There is no contractual 18+ minimum in this version. The listing's intended audience and a contractual age restriction are different. Do not promise in-app age verification. Decide separately whether to introduce a binding minimum, with a new Terms version and acceptance review if needed.
- #1506 puts Privacy a11 on main. On December 13 the public Privacy pages ([PL](https://play.kcswh.pl/legal/privacy.pl.html), [EN](https://play.kcswh.pl/legal/privacy.en.html)) still served a10. Live Terms ([PL](https://play.kcswh.pl/legal/terms.pl.html), [EN](https://play.kcswh.pl/legal/terms.en.html)) served a4. Reconcile both languages with the bundle before Play Console submission. A WWW Production release requires separate OWNER approval. Do not publish WWW as a side effect of this audit.

## Assessment and decisions

### D1 · Countries

The OWNER selected all available countries and regions for closed testing because Reddit volunteers may live anywhere. This is a target, not a record of Console settings or a public release decision. Verify [closed track country targeting](https://support.google.com/googleplay/android-developer/answer/7550024?hl=en) independently of Production. Check regional ratings, simulated gambling restrictions and, if enabled, badge availability and prices before submission. The Polish analysis below cannot establish eligibility elsewhere. Record exclusions and bring any conflicts to the OWNER before distribution.

### D2 · Audience and content

Recommend recruiting only adults (18+) and selecting only adults in Play Console. Verify [target audience](https://support.google.com/googleplay/android-developer/answer/9867159?hl=en) and the [minor-access controls](https://support.google.com/googleplay/android-developer/answer/16302250?hl=en) shown for this app. A simulated card game does not by itself establish the real-money trigger. Check other applicable categories, including communication features. Record the actual restriction setting and test its effect on access.

[PEGI](https://pegi.info/what-do-the-labels-mean) indicates 18 for casino-style gambling simulation. This is an expectation only. Obtain the actual [IARC result](https://support.google.com/googleplay/android-developer/answer/9859655?hl=en) for each selected country. Revisit answers for simulated poker, online interaction and digital purchases after #1285. A user selects a specific cosmetic badge with no random reward. Update the questionnaire if any answer changed. Keep screenshots of the result, applicable purchase descriptors and age settings with identifiers removed.

### D3 · Badges, gameplay and payments

The working [Play classification](https://support.google.com/googleplay/android-developer/answer/9877032?hl=en) is simulated gambling. Players cannot redeem CH or Offline Chips for cash or material prizes. The badge price buys a specified appearance and does not buy chips, entries, odds, gameplay benefits or prizes. Keep real-money gambling links, promotion and gambling ads out of the app and listing. Reassess before any stake, prize, cash-out or chip-sale change.

Billing is undecided. For a gameplay-only test, use `productionBilling=false` to avoid real charges during public recruitment. This only changes the selected bundle. Preserve the existing backend, catalog and Internal configuration. Verify that the installed variant has no checkout and disclose the test scope. Do not remove app-wide paid-feature disclosures solely because one variant omits the shop.

To test the actual regional shop, the OWNER can select `productionBilling=true`. In that case use the existing [Google Play Billing](https://support.google.com/googleplay/android-developer/answer/10281818?hl=en) path, verify regional price, ownership and refund information, and warn that purchases can cost real money. Joining a test track does not confer [license tester status](https://developer.android.com/google/play/billing/test). Require no purchase and do not ask public testers to exercise checkout. Decide public launch configuration separately.

### D4 · Polish classification

The [consolidated Gambling Act, Dz.U. 2025 poz. 595](https://eli.gov.pl/eli/DU/2025/595/ogl) and [updated text, Article 2](https://eli.gov.pl/api/acts/DU/2025/595/text/U/D20250595Lj.pdf) were checked on December 13. Under paragraph 5a the poker definition depends on monetary or material prizes. The described gameplay has neither. Buying a fixed badge is separate from winning a hand.

Paragraphs 3–5 address a separate category, including certain commercial, chance-based machine games even without prizes. Consider the actual rules, randomness, continued play and commercial context of paid badges. Neither the lack of cash-out nor disabling checkout in one build resolves that separate classification by itself. This is a risk assessment, not a binding determination. Record the OWNER's disposition before external distribution. If applicability remains uncertain, seek a qualified assessment or consider the classification procedure under Article 2(6). Google ratings do not decide Polish law.

## Handoff

Record decisions D1–D4 and dated Console evidence in #1140. Follow the [closed testing checklist](closed-testing.md). Policy links reviewed December 13, 2026. No legal certification or Google approval is claimed.
