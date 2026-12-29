# Feature Specification: Facebook photo as avatar, direct login and Auth0 (#1646)

**Issue**: #1646 · **Date**: 2026-12-22 · **Builds on**: #1140 UGC phase D / #1277 (Google photo), `specs/1646-facebook-login/`

## Summary
After signing in with Facebook on WWW or via Auth0 on Android, a player is offered once to use their Facebook profile photo as their avatar.
It reuses the Google photo pipeline: explicit consent, one server-side import into the private bucket, short-lived
links, withdrawal that deletes our copy.

## OWNER decisions
- D1 Offer the photo after the first Facebook sign-in, as with Google (2026-12-22). Never replace a photo or avatar
  without the player's explicit choice.
- D2 Operator details in Terms/Privacy stay as they are (2026-12-22).

## Account choice on sign-in (2026-12-27)

With `photo_signin_offer` enabled, FR-018 through FR-021 supersede only
the automatic prompt rules in FR-011, FR-013 and FR-017 and the device-only
assumption below. The switch defaults off. Existing apps retain their UI.

- FR-018 On the first eligible successful Google or Facebook sign-in, offer
  that provider's picture once on Account, on the web and Android. Wait for
  Terms and other dialogs. A restored session, focus change, cancelled login,
  password sign-in or GitHub login must not open the new prompt.
- FR-019 Use a short localized explanation and expandable full notice. State
  who can see the photo and where, private storage and withdrawal. Keep the
  g2 scope narrower than g4 and f1. One explicit confirmation starts one
  import with immediate progress. No extra checkbox. Dismissal, including
  Escape, Back or closing, keeps the current avatar.
- FR-020 Remember that the player answered on this account for this provider.
  On the next device, no further automatic prompt or silent retry after a
  recorded answer. Preserve manual retry and withdrawal in Profile. Legacy
  Facebook answers can only be carried over from a device that has them.
  An unsuccessful save can leave the question open on another device.
- FR-021 A valid pending Google grant for this notice and scope can trigger
  the first import without a second prompt. Honor a pending refusal. Never
  apply either to Facebook. Existing consent, withdrawal, stored or pending
  copies and a manually changed avatar take precedence. Check again before
  downloading and after the network round trip.
- SC-005 Verify both providers using synthetic sign-ins and isolated database
  fixtures. Check a fresh Google account across Preview and APK Stage after
  activation. Keep Auth0 disabled on Stage. Do not reset a real player's choice.

## Auth0 extension for #1672

The following replaces the direct-token requirement in FR-001, FR-002 and
FR-011 for Auth0 only. The original direct login contract remains available.

- FR-013 A player with one valid Production custom Facebook identity can choose
  the Facebook photo in Account on WWW and APK. Offer it after Terms, once per
  account per device without covering another dialog. An earlier refusal keeps
  manual import available. A Google photo, pending deletion or previous consent
  suppresses the initial prompt. Sign-in or a Google preference alone never grants
  Facebook photo consent.
- FR-014 Authenticated status adds facebook.auth0Linked. The import uses
  provider facebook and source auth0 with explicit f1 consent and scope. No
  provider token, user-supplied ID or picture URL. Read exactly one
  custom:auth0-facebook identity for the verified user. Require the configured
  issuer, equal sub and provider_id and a numeric app-scoped ID after facebook|.
  Check the binding again when attaching. Never fall back to another provider.
- FR-015 The server requests the 512 px picture from Meta. Refuse missing
  images, silhouettes and bad responses without changing the existing avatar.
  Apply FR-004 through FR-007 and FR-012 to both paths. Keep sign-in independent
  of photo availability, including when the switch is off.
- FR-016 After declining or withdrawing consent, an eligible player can reopen
  the Facebook photo dialog in Profile → Avatar and photo on WWW and APK.
  Present the same f1 notice and one explicit “Use my photo” action as in
  the initial offer. No additional checkbox is needed. Opening, cancelling
  or closing the dialog cannot import the photo. Keep the one-time limit
  for automatic offers.
- FR-017 The Google profile photo action opens the same dialog on demand,
  with the applicable Google notice. One confirmation imports the photo or
  updates the older stored copy's consent. No separate checkbox or automatic
  Google prompt. Keep the two providers' decisions independent.
- SC-004 Verify these choices with the same account on Preview and the matching
  APK. No Production or Play operation is part of this acceptance test.

## Original direct Facebook login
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
- SC-001 Once activated on Production, accept, see the photo in Account, leaderboard and at a poker table, withdraw, and the copy is deleted.
- SC-002 Google photo behaviour and its tests are unchanged, apart from FR-009.
- SC-003 With the switch off, the site behaves as today.

## Original WWW release prerequisites
Privacy a15 naming the Facebook photo live · switch migration applied on Production · testing notes in the Meta app
settings aligned with signed-in visibility · OWNER GO for the switch.

## Out of scope
Two stored photos at once, automatic refresh of the photo, Facebook name import.
