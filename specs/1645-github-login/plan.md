# Implementation Plan: Sign in with GitHub (#1645)

## Files
- `js/auth/supabaseClient.js`: `isGithubEnabled`, `signInWithGithub` (reuse helpers of the Google browser path:
  `getAuthRedirectTo`, `pickEnv`, settings fetch; refactor the shared settings fetch/URL validation into one small
  helper only if it removes duplication without changing Google behaviour); export both.
- `mobile/poker/runtime.js` `openOAuth`: allow `provider` ∈ {google, github}; unchanged other checks.
- `account.html`, `js/account-page.js`, CSS (one line per selector): button + visibility + click handler mirroring
  `googleSignIn`; i18n keys in `js/i18n.js` (PL/EN).
- CSP inline hashes if any inline script/style changes (`node scripts/check-csp-inline-hashes.mjs`).
- Android packaging copies the changed web files as today (`mobile/poker/package-web.mjs`); no native changes.
- Privacy Policy: draft text for a new version via the `arcade-legal-docs` skill in a separate PR (OWNER approval).

## Tests (fundamental)
- Auth wrapper: provider disabled → `github_unavailable` without leaving the page; enabled → validated authorize URL
  with `provider=github` and the exact `redirect_to`; tampered URL → `github_failed`; Google path unchanged.
- `openOAuth` accepts github, rejects other providers and mismatched redirect.
- App API contract unaffected.

## Verification
Stage Deploy Preview with smoke account B is not possible for GitHub (needs a GitHub login) → agent verifies the
redirect chain to `github.com/login/oauth/authorize` and the button states; the OWNER completes one real GitHub
sign-in on Preview and in the Stage APK.

## Rollout
PR → Codex review ≤3 rounds → merge → WWW release (Codex train) → Privacy Policy version → Production provider
credentials + enable (OWNER GO).
