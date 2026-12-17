# Closed testing · Arcade Poker (#1140)

**17 December 2026.** Use this checklist with the [P01 evidence and decisions](p01-policy-legal.md). Keep #1140 open. Existing Alpha distribution, a wider tester invitation and a public rollout are separate decisions.

## 1. Release snapshot

| Evidence | Result |
| --- | --- |
| Google Play Reporting | Alpha served 1.0.18 (19). Internal served 1.0.9 (10). No serving release was reported for Beta or Production. |
| [Android run 50050582943](https://github.com/krzysztofcal/arcadePlatform/actions/runs/50050582943) | Signed 1.0.19 (20), Production Billing, uploaded to Alpha. Last successful lifecycle read showed IN_REVIEW. The audit's later detail read returned HTTP 403. Recheck before naming the available version. |
| [WWW and WS](https://github.com/krzysztofcal/arcadePlatform/releases/tag/release-20261217-18) | Both at 3f4bf1e1. P01 confirms the signed VC20 legal text and live documents. |

Only PUBLISHED plus a serving-track check and an eligible install establish tester availability. Do not retry the upload on a read error. If Play shows APPROVED_NOT_PUBLISHED, check managed publishing with the OWNER.

## 2. One evidence handoff

The OWNER can provide a single set of cropped Console screenshots and the original Data safety CSV. An authorized reviewer can compare the evidence, draft corrections and record results. Avoid credentials, purchase tokens, order numbers, tester addresses and private review links in tickets. Leave Console edits and invitations out of this audit.

| Console view | Evidence needed and decision |
| --- | --- |
| Policy status and Publishing overview | Check the simulated gambling notice, outstanding tasks and pending changes. Capture any accepted targeting change. Separate unrelated edits. |
| Countries and regions | Verify DZ, IR, KR, LY, QA, SY and YE excluded across all tracks as described in D1. Capture Production and each open/closed list, inheritance and Internal eligibility controls. If any mismatch remains, prepare the targeting correction for OWNER approval and submission through Publishing overview. Confirm the outcome. No appeal without Korean GRAC. |
| App content → Content ratings | Capture questionnaire summary, date, actual regional ratings and descriptors. Compare with D2, including simulation, paid digital goods, interaction, daily missions and streaks. Save differences for review before changing responses. |
| Target audience and content | Capture 18+ selection and minor-access setting. Check actual availability to minors with an appropriate test method. No recruitment of minors. |
| App content → Data safety | Export the current declaration. Compare it to the December 15 filing using the command below. Resolve every changed, missing or additional answer against D3. A matching file still needs a check against actual processing. |
| App access, store listing and account deletion | Verify reviewer access and instructions privately, ads answer, PL/EN text and screenshots, privacy URL, deletion URL, support and contact details. Test navigation to Account → Danger zone without deleting an account. |
| Monetization and closed testing | Confirm badge prices and availability per eligible market, merchant information, current Alpha release, actual tester list or group and opt-in link. Check whether a personal-account production access requirement applies. |

From the repository root, the reviewer can run the offline comparison on the original export. It compares machine IDs and distinguishes empty from false. Use the [policy procedure](../google-play-production-policy.md) for any separately approved correction.

```sh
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

For future builds obtain explicit OWNER approval for the exact release. Use [Android Release](../../.github/workflows/android-release-aab.yml) with current main `sourceSha`, unused `versionCode`, chosen `versionName`, `productionBilling=true`, `track=alpha` and the verified current Alpha `previousVersionCode`. Verify legal documents, package, signer and receipt. Confirm ALPHA, prior code, artifact and hashes before the OWNER approves the [testing-track upload](../google-play-production-internal.md#closed-testing-alpha) in `google-play-production-internal`. Keep earlier evidence. Do not resubmit VC20 or assume the workflow changes country targeting.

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

Aim for 25–30 volunteers as a buffer. For [affected personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) created after November 13, 2023, at least 12 testers must remain opted in continuously for the preceding 14 days at application. Track eligibility in Play Console. Record build, date, actual use, feedback themes, fixes and retest outcomes without public identifiers. Apply for access only when eligible using real evidence. Public rollout requires a separate OWNER decision.
