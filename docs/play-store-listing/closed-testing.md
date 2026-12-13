# Closed testing · Arcade Poker (#1140)

## 1. Scope and 2. Console evidence

Resolve [P01](p01-policy-legal.md) before distribution. On 2026-12-13 Google Play Reporting listed only Internal 1.0.9 (VC10) as serving. The alpha, beta and Production release detail calls returned errors. Drafts, uploads and review status remain unknown. Check these rows in Play Console and record dated, redacted results in #1140.

- Dashboard and publishing overview: account type, production access requirement, setup tasks, pending changes and outstanding review. Do not submit unrelated changes.
- App content: IARC, target age, minor access, ads, app access for reviewers, current privacy URL, working account deletion and [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en). Closed testing needs this form. Compare the live declaration with the December 11 Billing evidence, including photos, diagnostics and purchases. The older P04 audit predates that evidence. Resolve the [live a10 versus bundled a11 gap](p01-policy-legal.md) before submission through a separately approved WWW release.
- Closed track: confirm exact track and countries. Verify listing, new screenshots, support contact and test build scope. Check App Bundle Explorer for all uploaded version codes. VC11 is only a candidate.

## 3. Tester group

Proposed Google Group name: Arcade Poker Android Testers. Proposed address: `arcade-poker-android-testers@googlegroups.com` (availability unverified). Use an OWNER-controlled account. [Create the group](https://support.google.com/groups/answer/2464926?hl=en) for access only. Allow eligible testers to request membership. Limit approvals, membership lists, addresses, posting and conversation access to owners/managers. Test with a non-manager account. Do not ask for addresses in Reddit comments. Keep the cohort enrolled through the production access decision. Clean up group access only afterwards or if the test is cancelled. Always honor individual withdrawals.

Group description: “Grupa umożliwia dostęp do zamkniętych testów Arcade Poker na Androidzie dla osób pełnoletnich. Dołącz z konta używanego w Google Play. Administratorzy widzą adres konta w celu zarządzania dostępem. Nie publikuj danych prywatnych. Uwagi prześlij przez Google Play.”

Select Google Groups on the [closed track](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en), enter the verified group address, save and set the feedback contact (proposed `contact@kcswh.pl`). Copy the real group and Play opt-in URLs. Membership alone does not enroll a tester.

## 4. Bundle and availability

Use the approved main commit (`sourceSha`), unused `versionCode`, `versionName` and explicit `productionBilling` choice in [Android Production AAB](../../.github/workflows/android-release-aab.yml). Obtain protected signing approval. Check package, version, SHA-256, signer, variant, policy version and receipt. Preserve the previous working build and a stop plan. Do not reuse the [Internal-only uploader](../google-play-production-internal.md) for a closed track.

Before submitting, stop if the live Polish or English Privacy or Terms content differs from the intended bundle. Verify the Console URLs after publication and record both language versions. With explicit approval for that artifact, submit only the intended closed release in Play Console. Wait for availability. Verify group approval → opt-in → installation → version in Account on an eligible Android account outside Internal. Existing Internal participants must leave Internal before joining closed testing. Verify the feedback path. If access fails, hold recruitment and fix eligibility or distribution first.

## 5. Reddit draft · hold until verified

Check each community's promotion and testing rules. Use the approved countries, actual Billing notice and both verified links. Replace all brackets before posting. No review swaps or incentives.

**Szukam pełnoletnich testerów Arcade Poker na Androida — Texas Hold’em online i offline**

Tworzę Arcade Poker i szukam osób w [kraje], które przez najbliższe dwa tygodnie sprawdzą grę w kilku krótkich sesjach. Gramy wirtualnymi żetonami, bez nagród pieniężnych i rzeczowych. Do testów nie trzeba nic kupować. [Informacja o dostępności zakupów.]

1. Poproś o dostęp do grupy [link do grupy] z konta używanego w Google Play.
2. Po zatwierdzeniu dołącz do testu [link Google Play] i zainstaluj grę.
3. Wypróbuj grę offline, powrót do aplikacji i czytelność stołu. Co było niejasne? Co nie zadziałało?

Uwagi możesz przesłać prywatnie przez Google Play. Przy błędzie przyda się model telefonu, wersja Androida i krótki opis kroków. Nie podawaj adresu e-mail w komentarzach. Dziękuję!

## 6. Feedback and 7. Access

Aim for 25–30 volunteers as a buffer. For [affected personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) created after November 13, 2023, at least 12 testers must remain opted in continuously for the preceding 14 days at application. Track eligibility in Play Console. Record build, date, actual use, feedback themes, fixes and retest outcomes without public identifiers. Apply for access only when eligible using real evidence. Public rollout requires a separate OWNER decision.
