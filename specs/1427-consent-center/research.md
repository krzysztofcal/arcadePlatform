# Research: Unified consent onboarding and privacy center (#1427)

Phase 0 output of `$speckit-plan`.
- **R1–R6** carry the spec Assumptions A1–A6. They are recommended defaults pending OWNER confirmation through `$speckit-clarify`.
- **R7 onward** are technical decisions verified against current `main`.

## R1: Google photo on the Android consent screen (A1)
- **Decision:** the photo switch on the screen hands over to the existing Account photo flow (`account.html#googlePhotoPanel`). The flow is the "Confirm with Google" step, then the notice checkbox, then the import. The consent is stored only by a successful `import`/`upgrade-consent` in `netlify/functions/profile-google-photo.mjs`.
- **Rationale:** native sign-in (`mobile/poker/runtime.js`, `signInWithIdToken`) yields no `provider_token`, and `js/profile-google-photo.js` throws `google_proof_required` without one. Reusing the panel keeps the legal notice (g2/g4) and the import as the single path (constitution I).
- **Alternatives considered:**
  - A native Google AuthorizationClient access token: new native code and an OAuth scope review.
  - Photo only in Account: does not unify the flow the OWNER asked for.

## R2: When the screen and the photo question appear (A2)
- **Decision:**
  - The full screen appears on the lobby while crash consent is `unset`.
  - The photo-only question appears on the lobby after a Google sign-in when the photo is undecided and there is no marker.
- **Rationale:** it matches the existing T014 first-launch trigger and asks about the photo only when it can actually be used.
- **Note:** native Google sign-in finishes on `/account.html` (`mobile/poker/runtime.js` `callback` → `location.replace('/account.html')`). Every return to the lobby is a page load that re-runs `initConsentUi`, so no auth-change listener is needed. The question appears on the next lobby visit after sign-in, including in the same session.
- **Not eligible:** crash collection not eligible (`state.eligible !== true`) is treated like "crash decided", so the photo question can still appear.
- **Alternatives considered:** first launch only, which never asks players who sign in later.

## R3: Existing installations (A3)
- **Decision:** a decided crash consent means no full screen. Only the R2 photo question may appear.
- **Rationale:** a decision already made is not asked again, and there is no dark-pattern re-prompting.
- **Alternatives considered:** show the full screen once after the update, which re-asks decided items.

## R4: "Accept all" semantics (A4)
- **Decision:**
  - The button switches on the rows shown, then the normal save runs. For the photo, that means continuing to Account.
  - "Reject all" has the same style and size.
- **Rationale:** equal prominence of accept and reject, with no pre-ticking (GDPR consent and EDPB guidance on dark patterns).
- **Alternatives considered:** no "Accept all". It is valid but adds taps for players who want everything.

## R5: Website scope (A5)
- **Decision:** add the section to `account.html` on both surfaces. It is the same page, packaged into the APK by `mobile/poker/package-web.mjs`.
- **Rationale:** one place, and almost no extra cost because the page is shared.
- **Alternatives considered:** Android only, which leaves the website scattered.

## R6: Photo question marker (A6)
- **Decision:** `localStorage` key `arcade.photoOffer.v1:<userId>`, value `declined` or `deferred-to-account`. The marker is UX memory only, not consent.
- **Rationale:** the server has no "declined" photo state, and adding one needs a migration (a DB Stage Apply PR) for no legal gain. The Supabase session in the same storage already holds the user id, so hashing adds nothing.
- **Alternatives considered:** a server column, rejected for its migration cost.

## R7: Where the privacy section code lives
- **Decision:**
  - Extend `js/account-page.js`, which already reads `window.ProfileGooglePhoto` and listens to `profile:photo-status` (`renderAvatarGallery`).
  - Mount the crash row from `mobile/poker/diagnostics.js::mountAccountSetting`.
- **Rationale:** there is no new script file, so no CSP or SRI change and no extra page-loading convention (constitution I and IV).
- **Alternatives considered:** a new `js/privacy-center.js`, which adds a file and a script tag for about 80 lines.

## R8: Photo state for the section
- **Decision:** add a read-only `ProfileGooglePhoto.getStatus()` to `js/profile-google-photo.js` that returns `{ phase, status }`. `phase` is one of `loading|signedOut|error|ready`, derived from the existing `owner`, `resolvingOwner`, `generation` and `status`, plus two new module flags: `reading`, set at the start of `readStatus` and cleared at its end, and `readFailed`, set in the `readStatus` catch and cleared on success. The rules:
  - `generation === 0 || resolvingOwner || reading` → `loading`;
  - no owner → `signedOut`;
  - `readFailed` → `error` (even when the previous `status` is kept);
  - otherwise `ready`.
- **Rationale:** `status === null` alone covers loading, signed out and read error, so the row could not tell them apart.
- **Note:** the SRI hash for `js/profile-google-photo.js` in `account.html` must be updated.
- **Alternatives considered:** reading the DOM of the panel, which is fragile and couples the section to the panel layout.

## R9: Event timing
- **Decision:** the section listener on `profile:photo-status` defers its read with `setTimeout(…, 0)`.
- **Rationale:** `js/profile-google-photo.js::render` dispatches the event before it updates the panel visibility. Reordering the dispatch could affect the existing listener (`renderAvatarGallery`).
- **Alternatives considered:** move the dispatch to the end of `render()`. That is a behaviour change for an existing listener.

## R10: Photo status on the lobby (Android)
- **Decision:** a read-only GET of `window.ArcadeApi.url('/.netlify/functions/profile-google-photo')` with the Supabase bearer token and `credentials: 'omit'`, as in `profile-google-photo.js::request`. It has a 3 s timeout, runs only on the lobby, and fails closed (no photo row).
- **Rationale:** in the APK the origin is `https://localhost`, so a relative URL would hit the asset server. `/poker/offline/play.html` loads neither `api-url.js` nor Supabase.
- **Alternatives considered:** loading `js/profile-google-photo.js` on the lobby. That adds the whole panel client and its SRI, which is too much for one GET.

## R11: Close, Back and session keys
- **Decision:**
  - Close, Back and Escape call the existing `markPrompted()` (sessionStorage `mobilePokerDiagnosticsPrompted`), so the screen returns at the next cold start (T014 D2). The Privacy link does not call it (#1426).
  - The photo-only question uses its own session key, `mobilePokerPhotoOfferPrompted`.
- **Rationale:** this keeps the verified T014 behaviour, and a crash choice earlier in the same session does not suppress the photo question.

## R12: Save order and failure
- **Decision:** only when `crash` is in `items` (never in the photo-only question), the crash row saves first through `bridge.setConsent({ granted: true|false })`. On a reject or an unexpected state the save stops: an error shows, and no marker or navigation follows. Only after that come the photo marker and navigation.
- **Rationale:** fail closed (constitution III), with no partial flow.

## R13: Tests
- **Decision:** extend the existing consent UI test in `tests/mobile-poker-security.test.mjs`, and only for consent-store invariants:
  - Accept all, Reject all and Save call `setConsent` once with the correct value;
  - close and Back store nothing;
  - a save failure stops the flow;
  - a photo fetch failure omits the photo row.

  Also update `scripts/qa/android-diagnostics-qa.mjs` and `tests/android-diagnostics-qa.test.mjs` selectors. There is no new test file and no rendering, CSS or row-mapping test. Presentation is verified with emulator and Deploy Preview screenshots.
- **Rationale:** constitution V prohibits UI rendering and simple-glue tests and prefers extending existing files. Consent recording is privacy-critical logic.
