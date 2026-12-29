# P01 · Arcade Poker policy audit for closed testing

**28 December 2026 · [#1140](https://github.com/krzysztofcal/arcadePlatform/issues/1140) · `pl.kcswh.arcadepoker`**

**Keep the existing Alpha under review. Hold wider recruitment and public rollout.** The app already has a closed test. The next step is to verify the current declarations, country restrictions and tester access. A new build or a repeat Data safety submission would not establish any of these facts. See the [evidence checklist](closed-testing.md).

| Decision | Established | Still to verify |
| --- | --- | --- |
| D1 · Markets | Google restricted seven markets for simulated gambling. | Actual coverage on each track, sync settings and review outcome. |
| D2 · Age and rating | OWNER chose adults only. Terms a5 requires 18+. | Play audience, minor access, submitted IARC answers and regional results. |
| D3 · Money and data | OWNER chose real Play Billing for optional cosmetic badges. The supplied export matches the filed answers, including Purchase history. | Live Console export, regional offers, listings and reviewer access. |
| D4 · Polish classification | No cash or physical prizes were identified. | Qualified assessment of the remaining classification and promotion risks. |

## Release evidence

See the [28 December signed bundle comparison](closed-testing.md) for Alpha 34 and Internal 36. Both include Terms a5. Alpha contains Privacy a16 and Internal contains a17. Review both when preparing the Console answers.

### Historical check on 17 December

- The [signed Alpha 1.0.19 build](https://github.com/krzysztofcal/arcadePlatform/actions/runs/50050582943) uses commit [3f4bf1e1](https://github.com/krzysztofcal/arcadePlatform/commit/3f4bf1e14e92e9b6ce13a0d1bcac9316c7b3fd15), version code 20, with Production Billing. Verified the signed AAB hash `630599110d8fdc428d37b9906b416e48fe85d224b5869a7ed642c3870690b9d9` and packaged billing script. This was the upload checked on 17 December. [Serving status](closed-testing.md) is a separate check.
- Compared the complete HTML `<main>` section across the stable and dated pages in source, the signed AAB and live WWW for each language. All six copies matched for each document. The wrappers differ. At that time the live [Terms PL](https://play.kcswh.pl/legal/terms.pl.html) and [EN](https://play.kcswh.pl/legal/terms.en.html) matched [a5 PL](../../legal/terms.2026-12-15-a5.pl.html) and [EN](../../legal/terms.2026-12-15-a5.en.html). Live [Privacy PL](https://play.kcswh.pl/legal/privacy.pl.html) and [EN](https://play.kcswh.pl/legal/privacy.en.html) matched [a12 PL](../../legal/privacy.2026-12-14-a12.pl.html) and [EN](../../legal/privacy.2026-12-14-a12.en.html).
- Production policy readback confirmed [Terms activation](https://github.com/krzysztofcal/arcadePlatform/issues/1140#issuecomment-7749333041) at `2026-12-15-a5`, active. The [web deletion page](https://play.kcswh.pl/account.html#account-deletion) showed guest instructions in both languages in Chromium. No deletion was requested. Verify the URL entered in Play and the installed in-app path against [Google's deletion rules](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en).

## D1 · Markets

The [December 14 Google notice recorded in #1140](https://github.com/krzysztofcal/arcadePlatform/issues/1140#issuecomment-7707150395) confirms simulated gambling and loss of availability in **Algeria (DZ), Iran (IR), South Korea (KR), Libya (LY), Qatar (QA), Syria (SY) and Yemen (YE)**. It leaves status elsewhere unchanged. This supersedes the earlier worldwide recruitment plan. Do not appeal without a Korean GRAC rating.

Apply the [seven-country exclusion](../google-play-production-internal.md#excluded-markets) across all tracks. In Production, open and every closed track, inspect actual countries, including any inherited list. [Google's targeting guide](https://support.google.com/googleplay/android-developer/answer/7550024?hl=en) says Internal has no country selector. Document that exception, restrict Internal invitations and eligibility to permitted regions and check with Play support if enforcement is uncertain. An invite list cannot prove geographic enforcement. Never use Internal to bypass a restriction. Product availability and app distribution are independent.

## D2 · Answers to check in App content

Use the current [IARC questionnaire](https://support.google.com/googleplay/android-developer/answer/9859655?hl=en). Record the real prompts and answers. The following describes the product, not the wording of a particular form.

| Topic | Evidence to use |
| --- | --- |
| Gambling simulation | Yes. Players actively play Texas Hold'em and stake virtual chips. Include online, server bots and offline play. CH and Offline Chips cannot be cashed out. No monetary or physical prizes. |
| Purchases of digital goods | **Yes** where asked about real-money purchases. Bronze, Silver and Gold are specific optional one-time cosmetic purchases via Google Play. No paid random items, paid chips, entries, odds or gameplay advantage. Check the actual offers for time limits or bundles. |
| Interaction and content | Multiplayer, visible profiles, optional Google and Facebook photos, badges, reactions and virtual gifts. Describe [reporting](../../netlify/functions/ugc-report.mjs), [blocking](../../netlify/functions/user-blocks.mjs) and moderation. Answer separate questions on chat, user content and interaction according to their exact scope. |
| Rewards for returning | Daily missions expire. The [bonus calculation](../../netlify/functions/_shared/bonus-campaigns.mjs) restarts the streak at day one after a missed claim. Disclose expiring opportunities and streak reset wherever asked. Free CH rewards are separate from paid badges. |

[PEGI guidance](https://pegi.info/index.php/what-do-the-labels-mean) points to PEGI 18 for casino gambling simulation and distinguishes purchases, paid random items and return incentives. Save the actual ratings and descriptors by territory. If answers differ, prepare a corrected questionnaire for OWNER approval. Do not invent a certificate or apply the European estimate globally.

Check [target audience](https://support.google.com/googleplay/android-developer/answer/9867159?hl=en) for 18+ only and record the actual [minor-access controls](https://support.google.com/googleplay/android-developer/answer/16302250?hl=en). Review communication features as well as gambling. The Terms are a self-declaration. Accounts can precede acceptance and offline play requires no sign-in. Test restrictions independently and avoid claims of verified age.

## D3 · Purchases, privacy and store representations

The [Android shop](../../mobile/poker/support-billing.js) uses [Play Billing](https://support.google.com/googleplay/android-developer/answer/10281818?hl=en). Verify prices before confirmation, ownership restoration, pending transactions and revocation disclosures. Check merchant and trader details with the OWNER. Keep paid products isolated from CH, stake eligibility, payouts and prizes. Reassess [Google's gambling policy](https://support.google.com/googleplay/android-developer/answer/9877032?hl=en) before any change to these boundaries. Avoid real-money gambling links, promotion or gambling ads.

### Data safety reconciliation

[Google requires Data safety for closed tests](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en). Compare the whole package across distributed versions. The [December 11 submission](https://github.com/krzysztofcal/arcadePlatform/actions/runs/48777326545) was followed by the [December 15 submission](https://github.com/krzysztofcal/arcadePlatform/actions/runs/49512327660). Its successful operation used the [analytics CSV](data-safety-2026-12-15-analytics.csv), SHA-256 `0473ca4262b0ec3c0cff693ba434fa69161ae87703ecc775f12a68a66550f007`. Generator validation passed. The [24 December update](https://github.com/krzysztofcal/arcadePlatform/actions/runs/51688278508) supersedes both. The supplied export matches the [Auth0 CSV](data-safety-2026-12-24-auth0.csv) by machine IDs, including the selected-data removal URL. The older billing proposal and P04 are historical. The submission receipt cannot establish what Play currently displays.

| Flow | Checks against the 24 December file, Alpha Privacy a16 and Internal Privacy a17 |
| --- | --- |
| Financial info → Purchase history | **Collected and shared**, optional, non-ephemeral. Collection purposes are app functionality, fraud prevention/security and analytics. Sharing purpose is app functionality only. The CSV selects both collection and sharing flags. Do not drop either when comparing exports. |
| Purchase verification and visibility | [Verification](../../netlify/functions/_shared/play-support-verify.mjs) and [recovery](../../netlify/functions/play-support-recovery.mjs) involve account binding, product, token, order reference where available, entitlement and refund/revocation status. Highest badge is visible by default. The player can change or hide it. Other players see the displayed badge, not order details. Play handles card and bank details. Arcade does not collect those under this design. |
| Retention | Deletion ends access and removes account linkage. Limited records may remain for fraud, disputes or legal duties. Follow the [retention review](../play-support-t017-review.md) and the policy packaged with each build. Verify actual cleanup before promising erasure of transaction evidence. |
| Identity and photos | Check name, email, user IDs and optional photo collection. The CSV marks photos collected for functionality. Check Google and Facebook separately. Internal adds a one-time question after eligible sign-ins. Verify the [photo consent](../../netlify/functions/_shared/profile-google-photo.mjs) for profile, leaderboard and signed-in table display against Google's user-initiated transfer or prominent consent exception. Reassess sharing if the exception fails. |
| Telemetry and gameplay | Check approximate location, device IDs, interactions, other activity, crash logs and diagnostics. Analytics is opt-in and may include automatic purchase events. Crash reporting has separate consent. Core gameplay still processes actions. Recheck processor roles and consent defaults against the [analytics review](../google-play-production-policy.md). |
| Local features | [Lobby notices](../../poker/poker.js) derive from existing game data. Read markers and preferences use local storage. Offline game state is separate from CH. Neither fact excludes optional telemetry from the package review. |

The [PL](store-listing-pl.md) and [EN](store-listing-en.md) drafts disclose 18+, virtual play and optional one-time badges. Verify published text, screenshots, support contact, privacy and deletion links, ads declaration and reviewer instructions against the installed build. Check whether each market actually offers the advertised products using the [catalog review](../play-catalog.md). Do not promise universal availability or free badges.

## D4 · Poland

Under [Article 2(5a) of the Polish Gambling Act](https://eli.gov.pl/api/acts/DU/2025/595/text/U/D20250595Lj.pdf), monetary or material prizes matter to the card-game definition. A purchased cosmetic badge is independent of winning a hand. Also assess Article 2(3)–(5) concerning machine games, including online equivalents, continued play, randomness and commercial purpose even without prizes. Consider the actual chip and reward loops alongside badge sales. Ask Polish counsel to address classification and Article 29 promotion before expanding recruitment. If uncertain, consider the decision procedure under Article 2(6). Record the disposition in #1140. This assessment gives no legal clearance for Poland or any other market.
