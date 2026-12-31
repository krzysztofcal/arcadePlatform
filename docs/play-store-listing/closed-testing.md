# Closed testing · Arcade Poker

**29 December 2026 · [#1140](https://github.com/krzysztofcal/arcadePlatform/issues/1140) · Keep the access request on hold.** The latest Console capture showed 12 testers enrolled for 13 of the required 14 days. The request button was disabled. Wait for the dashboard to confirm continuous enrollment and enable the request. Record the actual eligibility date. [Google also assesses engagement and feedback](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en).

## 1. Release snapshot

On 29 December, Play Reporting listed the following serving releases for `pl.kcswh.arcadepoker`. The release details confirmed PUBLISHED for both. The track filters showed no serving release for open testing or Production. Separate detail reads for those two tracks were unavailable. Verify the installed version on an eligible device before recording a tester result.

| Serving track | Source and signed bundle | English and Polish documents | What to test |
| --- | --- | --- | --- |
| [Alpha 1.0.33 (34)](https://github.com/krzysztofcal/arcadePlatform/actions/runs/52207416442) | [2733dabd](https://github.com/krzysztofcal/arcadePlatform/commit/2733dabd96b78886b178628167f2f1f4714c4e7d) | Terms a5, Privacy a16 | Guest play, big blind decision after calls, reconnect and offline play |
| [Internal 1.0.35 (36)](https://github.com/krzysztofcal/arcadePlatform/actions/runs/52360226096) | [9b502c57](https://github.com/krzysztofcal/arcadePlatform/commit/9b502c57b802bbab5a074a1df5aa1a74f478928e) | Terms a5, Privacy a17 | Also check the one-time photo offer and [manual reconnect retry](https://github.com/krzysztofcal/arcadePlatform/pull/1694) |

The signed AAB bytes matched the SHA-256 values in their workflow receipts. Both bundles enable Supporter Billing. Each bundle's legal HTML inside the `<main>` element matched its own source commit. The lobby, sidebar model and onboarding scripts also matched the corresponding revision.

- Alpha 34 · `eddfb6d1db532a38363fea22e795b5cb7ff38134e5483bcaead7e9ea0e2e0927`
- Internal 36 · `1939583c9f85aeec89605e5aa37c1fa589be771a3239adcfaf1dafa5c3026f7f`

For each future upload, verify PUBLISHED, the serving track and an eligible install separately. Never retry an upload on a read error. If Play shows APPROVED_NOT_PUBLISHED, check managed publishing with the OWNER.

### Closed-test evidence

The owner recruited volunteers through Reddit. One volunteer reported playing online. Their app version and account mode are unknown. The private Test feedback page showed no entries in the 29 December capture. Keep tester contact details and draft answers private. Record developer checks separately.

- **Android Analytics.** Reviewed 15–27 December and preliminary 28 December in Europe/Warsaw, filtered to the Android stream and grouped by app version. [Guest starts, joins and action submissions](../poker-analytics.md) were observed. A version can be shared by tracks. The events cannot identify the opted-in cohort, count completed hands or show that the same people performed each step.
- **Reconnect.** The 28 December sample for 1.0.33 had one reporting session with a socket error and five failed retries. An interruption before the first table snapshot reproduced that pattern in a local simulation. The cause and outcome on the device remain unknown. No data for 1.0.35 appeared in that read. Retest each installed build separately.
- **Stability.** The 14-day Crashlytics top issues and top versions reports had no rows. The [daily app summary](../poker-analytics.md) for 28 December returned two reported Android sessions and zero error events across versions. Android vitals lacked fresh daily tester rates for crashes and ANRs. Reporting is optional. These aggregates cannot establish a crash-free rate for Alpha or Internal.

## 2. One evidence handoff

The OWNER can provide a single set of cropped Console screenshots and the original Data safety CSV. An authorized reviewer can compare the evidence, draft corrections and record results. Avoid credentials, purchase tokens, order numbers, tester addresses and private review links in tickets. Leave Console edits and invitations out of this audit.

| Console view | Evidence needed and decision |
| --- | --- |
| Policy status and Publishing overview | Check the simulated gambling notice, outstanding tasks and pending changes. Capture any accepted targeting change. Separate unrelated edits. |
| Countries and regions | Verify DZ, IR, KR, LY, QA, SY and YE excluded across all tracks as described in D1. Capture Production and each open/closed list, inheritance and Internal eligibility controls. If any mismatch remains, prepare the targeting correction for OWNER approval and submission through Publishing overview. Confirm the outcome. No appeal without Korean GRAC. |
| App content → Content ratings | Capture questionnaire summary, date, actual regional ratings and descriptors. Compare with D2, including simulation, paid digital goods, interaction, daily missions and streaks. Save differences for review before changing responses. |
| Target audience and content | Capture 18+ selection and minor-access setting. Check actual availability to minors with an appropriate test method. No recruitment of minors. |
| App content → Data safety | Compare the export with the [24 December baseline](data-safety-2026-12-24-auth0.csv) before the [referral update](data-safety-2026-12-31-referrals.csv) or with the proposed file after submission. Resolve every changed, missing or additional answer against D3. A matching file still needs a check against actual processing. |
| App access, store listing and account deletion | Verify reviewer access and instructions privately, ads answer, PL/EN text and screenshots, privacy URL, deletion URL, support and contact details. Test navigation to Account → Danger zone without deleting an account. |
| Monetization and closed testing | Confirm badge prices and availability per eligible market, merchant information, current Alpha release, actual tester list or group and opt-in link. Verify the continuous opt-in counter and the application button. |

From the repository root, the reviewer can run the offline comparison on the original export. It compares machine IDs and distinguishes empty from false. Use the [policy procedure](../google-play-production-policy.md) for any separately approved correction.

```sh
# Before submitting the referral update
python3 scripts/ops/play-data-safety.py --compare-base /path/to/console-export.csv

# After submitting it, with a new export
python3 scripts/ops/play-data-safety.py --compare /path/to/console-export.csv
```

Record date, track, version, evidence, discrepancy, responsible person and next action in [#1140](https://github.com/krzysztofcal/arcadePlatform/issues/1140). Keep the evidence private where appropriate. Resolve D4 for Poland before promoting the test there.

## 3. Tester group

Check the existing tester configuration first. Reuse an approved list or group. If a new group is needed, the proposed name is Arcade Poker Android Testers. Proposed address: `arcade-poker-android-testers@googlegroups.com` (availability unverified). Use an OWNER-controlled account. [Create the group](https://support.google.com/groups/answer/2464926?hl=en) for access only. Allow eligible testers to request membership. Limit approvals, membership lists, addresses, posting and conversation access to owners/managers. Test with a non-manager account. Do not ask for addresses in Reddit comments. Keep the cohort enrolled through the production access decision. Clean up group access only afterwards or if the test is cancelled. Always honor individual withdrawals.

Group description (EN): “Closed Android test for Arcade Poker, ages 18+. Request access with your Google Play account. Managers can see your email to manage access. Please send feedback privately via Google Play.”

Group description (PL): “Grupa umożliwia dostęp do zamkniętych testów Arcade Poker na Androidzie dla osób pełnoletnich. Dołącz z konta używanego w Google Play. Administratorzy widzą adres konta w celu zarządzania dostępem. Nie publikuj danych prywatnych. Uwagi prześlij przez Google Play.”

For a group-based test, select Google Groups on the [closed track](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en), enter the verified group address, save and set the feedback contact (proposed `contact@kcswh.pl`). Copy the real group and Play opt-in URLs. Membership alone does not enroll a tester.

## 4. Installation and future releases

Verify access approval → Play opt-in → installation → Account version → feedback on an eligible Android account outside Internal. Existing Internal participants must leave Internal before joining closed testing. Use the actual tester links. Confirm guest/offline access, table and profile screens, visible prices and the privacy controls. No checkout is required. [Test-track membership does not make someone a license tester](https://developer.android.com/google/play/billing/test). Hold recruitment if access or policy checks fail.

For future builds obtain explicit OWNER approval for the exact release. Use [Android Release](../../.github/workflows/android-release-aab.yml) with current main `sourceSha`, unused `versionCode`, chosen `versionName`, `productionBilling=true`, `track=alpha` and the verified current Alpha `previousVersionCode`. Verify legal documents, package, signer and receipt. Confirm ALPHA, prior code, artifact and hashes before the OWNER approves the [testing-track upload](../google-play-production-internal.md#closed-testing-alpha) in `google-play-production-internal`. Keep earlier evidence. Never reuse an uploaded version code. Check country targeting separately.

## 5. Reddit draft · hold until verified

Check each community's promotion and testing rules. Use the approved countries, actual Billing notice and both verified links. Replace all brackets before posting. No review swaps or incentives.

**Android testers wanted (18+) — Arcade Poker, online and offline Texas Hold’em**

I’m looking for players across eligible Google Play regions to try a few short sessions over two weeks. You play with virtual chips. There are no cash or physical prizes. No purchase is required. Optional cosmetic Supporter Badges cost real money through Google Play where available. Please skip checkout during this test.

1. Request access through [group link] with your Google Play account.
2. Once approved, opt in at [Play link] and install the app.
3. Try offline play and returning to a table after switching apps. Were the cards and buttons easy to read? What felt confusing?

Please send feedback privately through Google Play. For bugs, include your phone model, Android version and steps to reproduce. Please keep email addresses out of the comments. Thanks!

**Szukam pełnoletnich testerów Arcade Poker na Androida — Texas Hold’em online i offline**

Tworzę Arcade Poker i szukam osób ze wszystkich regionów objętych testem w Google Play, które przez najbliższe dwa tygodnie sprawdzą grę w kilku krótkich sesjach. Gramy wirtualnymi żetonami, bez nagród pieniężnych i rzeczowych. Do testów nie trzeba nic kupować. Opcjonalne odznaki wspierających są płatne przez Google Play tam, gdzie są dostępne. W trakcie testu pomiń zakupy.

1. Poproś o dostęp do grupy [link do grupy] z konta używanego w Google Play.
2. Po zatwierdzeniu dołącz do testu [link Google Play] i zainstaluj grę.
3. Wypróbuj grę offline, powrót do aplikacji i czytelność stołu. Co było niejasne? Co nie zadziałało?

Uwagi możesz przesłać prywatnie przez Google Play. Przy błędzie przyda się model telefonu, wersja Androida i krótki opis kroków. Nie podawaj adresu e-mail w komentarzach. Dziękuję!

## 6. Feedback and production access

Work with current eligible adults first. Keep wider recruitment on hold until the [policy checks](p01-policy-legal.md) are complete. Ask for feedback privately, without requesting purchases, identifiers or account deletion.

1. Confirm the closed-track opt-in link and feedback channel. Verify the installed version in Profile on an account outside Internal.
2. Start a guest game against bots. Complete a hand and describe anything unexpected. In a separate practice hand, briefly interrupt connectivity when safe, reconnect and check seat, cards and controls. Record whether the next legal move worked. A timed-out turn is possible.
3. Try one hand of Poker Offline without a connection. Confirm the local balance remains separate. Record the build, date, mode, expected result, actual result and one improvement suggestion. For each issue record the change, retest build and outcome.
4. Before requesting access, compare the live questions with [Google's application guide](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en). Report recruitment, usage versus expectations, feedback collection, the adult audience, the game's distinctive features, changes and evidence of readiness. Do not infer the difficulty of recruitment or an install forecast from telemetry.
5. The OWNER decides whether to apply and records Google's answer separately. Production access, release approval and public rollout are separate steps. Keep #1140 open through the final public installation check.

## 7. Before a public release

[PR #1668](https://github.com/krzysztofcal/arcadePlatform/pull/1668) superseded the earlier request to test GitHub sign-in in the APK. GitHub sign-in is [web only](../../js/auth/supabaseClient.js#L302). Confirm the Android account screen omits GitHub and test the sign-in methods available on that build. For the selected release confirm signing and recovery, rollback options, guest and account flows, offline play, bonuses, notifications, resume, back navigation, safe areas, rotation and a small screen. Check the deletion path without submitting a deletion request. Keep login credentials out of evidence.
