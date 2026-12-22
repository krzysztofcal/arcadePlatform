# Feature Specification: Facebook photo as avatar, stage 2 (#1646)

**Issue**: #1646 · **Date**: 2026-12-22 · **Builds on**: #1140 UGC phase D / #1277 (Google photo), `specs/1646-facebook-login/`

## Summary
After signing in with Facebook on WWW, a player is offered once to use their Facebook profile photo as their avatar.
It reuses the Google photo pipeline: explicit consent, one server-side import into the private bucket, short-lived
links, withdrawal that deletes our copy.

## OWNER decisions
- D1 Offer the photo after the first Facebook sign-in, as with Google (2026-12-22). Never replace a photo or avatar
  without the player's explicit choice.
- D2 Operator details in Terms/Privacy stay as they are (2026-12-22).

## Facts behind the design
- The photo URL that Supabase stores for Facebook is a 50×50 thumbnail with an expiry. It is not usable as an avatar.
- After the OAuth return the Supabase session holds a Facebook access token (`provider_token`). With it the server can
  read `id` and a larger `picture` from the Graph API. No App Secret is needed on our side.
- Existing defect: the Google photo code treats every `provider_token` as Google's. After a Facebook or GitHub sign-in
  on an account that also has Google linked, that token can be sent to our function and on to Google.

## User stories
1. **P1** Signing in with Facebook for the first time, I see one dialog with the consent text and two choices: use my
   photo, or no thanks. Accepting makes it my avatar. Declining, closing or Escape changes nothing, and I am not asked again.
2. **P1** I can later choose or withdraw the photo in Account, in the same panel as the Google photo.
3. **P1** A Facebook or GitHub token is never sent to Google, and a Google token is never sent to Facebook.

## Functional requirements
- FR-001 `POST import` accepts optional `provider: "facebook"` with `providerToken`. Without `provider` the behaviour
  is exactly today's Google import. `idToken` with Facebook is refused.
- FR-002 Proof: Graph `me?fields=id,picture.width(512).height(512){url,is_silhouette}` with the token in the
  `Authorization` header, never in the URL. `id` must equal the account's server-side Facebook identity (`auth.identities`). App-scoped IDs
  make a token of another app fail this check. Client URLs, `user_metadata` and e-mail are never trusted.
- FR-003 A silhouette (no real photo) gives `facebook_photo_unavailable`; the avatar stays.
- FR-004 Download only over https from `platform-lookaside.fbsbx.com` or `*.fbcdn.net`, at most 2 redirects, each
  target checked against the same list, same size and time limits, no credentials sent.
- FR-005 Consent has its own notice version `2026-12-22-f1`, scope `web-leaderboard-poker-signed-in`. The version also
  tells the source of the stored photo, so the consent table does not change. Table photos accept both `g4` and `f1`.
- FR-006 One stored copy per account, whichever provider it came from. A second import needs a withdrawal first.
- FR-007 Runtime switch `facebook_photo`, seeded **off**. Environment ceiling: `googlePhotoEnabled`. Off means no offer
  and `404` for a Facebook import. Withdrawal, select and display of existing copies never depend on the switch.
- FR-008 Authenticated status adds `photoProvider` (`google`, `facebook` or null) and
  `facebook: { linked, importEnabled, noticeVersion }`. Existing fields keep their meaning (installed apps read them).
  The anonymous notice does not change and does not read the database.
- FR-009 Tokens are classified before use: Facebook (`EAA…`), GitHub (`gh?_…`), otherwise Google. The client attaches a
  token only to its own provider's request, and the server refuses a Facebook or GitHub token as Google proof before any network call.
- FR-010 A photo choice saved before sign-in covers Google only. It never imports a Facebook photo.
- FR-011 The offer appears only on WWW, never in the APK, after Terms are accepted, never over another open dialog,
  only when no photo decision exists yet for the account, and only with a fresh Facebook token.
- FR-012 Tokens, photo URLs and provider errors are never logged, stored or shown.

## Accepted limits
- The answer to the offer is remembered per account in the browser, not on the server. A new device may ask once more.
- An account with both Google and Facebook linked is offered the Facebook photo after a Facebook sign-in. At other
  times the panel offers Google.

## Success criteria
- SC-001 Stage: accept, see the photo in Account, leaderboard and at a poker table, withdraw, and the copy is deleted.
- SC-002 Google photo behaviour and its tests are unchanged, apart from FR-009.
- SC-003 With the switch off, the site behaves as today.

## Before Production
Privacy a15 naming the Facebook photo live · switch migration applied on Production · testing notes in the Meta app
settings updated (they now say the picture is not shown to other players) · OWNER GO for the switch.

## Out of scope
Facebook in the APK, two stored photos at once, automatic refresh of the photo, Facebook name import.
