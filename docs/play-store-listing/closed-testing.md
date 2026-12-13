# Closed testing · Arcade Poker (#1140)

## 1. Scope and 2. Console evidence

Resolve [P01](p01-policy-legal.md) before distribution. On 2026-12-13 Google Play Reporting listed only Internal 1.0.9 (VC10) as serving. The alpha, beta and Production release detail calls returned errors. Drafts, uploads and review status remain unknown. Check these rows in Play Console and record dated, redacted results in #1140.

- Dashboard and publishing overview: account type, production access requirement, setup tasks, pending changes and outstanding review. Do not submit unrelated changes.
- App content: IARC, target age, minor access, ads, app access for reviewers, current privacy URL, working account deletion and [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en). Closed testing needs this form. Compare the live declaration with the December 11 Billing evidence, including photos, diagnostics and purchases. The older P04 audit predates that evidence. Resolve the [live a10 versus bundled a11 gap](p01-policy-legal.md) before submission through a separately approved WWW release.
- Closed track: target all available countries and regions per D1. Confirm the actual selection and record exceptions before distribution. Verify listing, new screenshots, support contact and test build scope. Check App Bundle Explorer for all uploaded version codes. VC11 is only a candidate.

## 3. Tester group

Proposed Google Group name: Arcade Poker Android Testers. Proposed address: `arcade-poker-android-testers@googlegroups.com` (availability unverified). Use an OWNER-controlled account. [Create the group](https://support.google.com/groups/answer/2464926?hl=en) for access only. Allow eligible testers to request membership. Limit approvals, membership lists, addresses, posting and conversation access to owners/managers. Test with a non-manager account. Do not ask for addresses in Reddit comments. Keep the cohort enrolled through the production access decision. Clean up group access only afterwards or if the test is cancelled. Always honor individual withdrawals.

Group description (EN): “Closed Android test for Arcade Poker, ages 18+. Request access with your Google Play account. Managers can see your email to manage access. Please send feedback privately via Google Play.”

Group description (PL): “Grupa umożliwia dostęp do zamkniętych testów Arcade Poker na Androidzie dla osób pełnoletnich. Dołącz z konta używanego w Google Play. Administratorzy widzą adres konta w celu zarządzania dostępem. Nie publikuj danych prywatnych. Uwagi prześlij przez Google Play.”

Select Google Groups on the [closed track](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en), enter the verified group address, save and set the feedback contact (proposed `contact@kcswh.pl`). Copy the real group and Play opt-in URLs. Membership alone does not enroll a tester.

## 4. Bundle and availability

Use the approved main commit (`sourceSha`), unused `versionCode`, `versionName` and explicit `productionBilling` choice in [Android Production AAB](../../.github/workflows/android-release-aab.yml). Obtain protected signing approval. Check package, version, SHA-256, signer, variant, policy version and receipt. Preserve the previous working build and a stop plan. Do not reuse the [Internal-only uploader](../google-play-production-internal.md) for a closed track.

Before submitting, stop if the live Polish or English Privacy or Terms content differs from the intended bundle. Verify the Console URLs after publication and record both language versions. With explicit approval for that artifact, submit only the intended closed release in Play Console. Wait for availability. Verify group approval → opt-in → installation → version in Account on an eligible Android account outside Internal. Existing Internal participants must leave Internal before joining closed testing. Verify the feedback path. If access fails, hold recruitment and fix eligibility or distribution first.

## 5. Reddit draft · hold until verified

Check each community's promotion and testing rules. Use the approved countries, actual Billing notice and both verified links. Replace all brackets before posting. No review swaps or incentives.

**Android testers wanted (18+) — Arcade Poker, online and offline Texas Hold’em**

I’m looking for players across eligible Google Play regions to try a few short sessions over two weeks. You play with virtual chips. There are no cash or physical prizes. No purchase is required. [Billing notice for this build.]

1. Request access through [group link] with your Google Play account.
2. Once approved, opt in at [Play link] and install the app.
3. Try offline play and returning to a table after switching apps. Were the cards and buttons easy to read? What felt confusing?

Please send feedback privately through Google Play. For bugs, include your phone model, Android version and steps to reproduce. Please keep email addresses out of the comments. Thanks!

**Szukam pełnoletnich testerów Arcade Poker na Androida — Texas Hold’em online i offline**

Tworzę Arcade Poker i szukam osób ze wszystkich regionów objętych testem w Google Play, które przez najbliższe dwa tygodnie sprawdzą grę w kilku krótkich sesjach. Gramy wirtualnymi żetonami, bez nagród pieniężnych i rzeczowych. Do testów nie trzeba nic kupować. [Informacja o dostępności zakupów.]

1. Poproś o dostęp do grupy [link do grupy] z konta używanego w Google Play.
2. Po zatwierdzeniu dołącz do testu [link Google Play] i zainstaluj grę.
3. Wypróbuj grę offline, powrót do aplikacji i czytelność stołu. Co było niejasne? Co nie zadziałało?

Uwagi możesz przesłać prywatnie przez Google Play. Przy błędzie przyda się model telefonu, wersja Androida i krótki opis kroków. Nie podawaj adresu e-mail w komentarzach. Dziękuję!

## 6. Feedback and 7. Access

Aim for 25–30 volunteers as a buffer. For [affected personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) created after November 13, 2023, at least 12 testers must remain opted in continuously for the preceding 14 days at application. Track eligibility in Play Console. Record build, date, actual use, feedback themes, fixes and retest outcomes without public identifiers. Apply for access only when eligible using real evidence. Public rollout requires a separate OWNER decision.
