# Runtime switches • #1324

**Status (2026-12-21):** v2 implemented (4-switch allowlist, shared 30 s cached reader, `profile-public` / `xp-leaderboard` / `play_sales` gates, `scripts/ops/feature-switch.mjs`, `.github/workflows/feature-switch.yml`). Operational runbook: [docs/runtime-feature-switches.md](runtime-feature-switches.md).

[Netlify Functions](https://docs.netlify.com/build/functions/environment-variables/) read deploy-time variables. Updating them requires another deploy. Keeping the status quo costs one Candidate and Publish per toggle. [Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/) offers runtime reads with eventual consistency by default. Personal entitlement and usage costs on this account are unverified. A separate store would need another access and audit path. Reuse the existing SQL connection and [Postgres privileges](https://www.postgresql.org/docs/current/sql-grant.html).

## Inventory and decision

Approximate textual references including comments in Netlify, shared and WS mjs at 9b6830e2.

| Variable | Count | Boundary |
|---|---:|---|
| CHIPS_ENABLED |40| financial fence |
| ACCOUNT_DELETION_ENABLED |30| deletion and shared WS lifecycle |
| ACCOUNT_DELETION_AVATAR_TRACKING_ENABLED |4| erasure completeness |
| UGC_SAFETY_ENABLED |4| keep reporting, blocking and moderation available |
| GOOGLE_PHOTO_IMPORT_ENABLED |2| defer until anonymous notice without database access, selection and withdrawal are separated |
| PUBLIC_PROFILES_ENABLED |2| visibility and privacy |
| WS_MINT_ENABLED |1| authentication |
| POKER_TABLE_PHOTO_ENABLED |2| pilot. Gate table delivery only. Keep the existing consent scope and environment ceiling |

The pilot adds one small migration, one cached reader and one endpoint check. A new endpoint needs a reviewed allowlist extension, eligibility tests and a deploy. No general remote configuration, new dependencies or WS propagation. Never use this for ledger, moderation or emergency revocation. Already issued URLs and in-flight requests keep their normal lifetime.

## Rollout

1. Separately approve Stage and then Production for the identical 20261217010000_runtime_switches.sql after checking environment identity, history and file digest. Install before WWW. The initial true row preserves the existing env decision. Missing rows, SQL failures and malformed values deny delivery.
2. On Stage check an eligible table with the existing ceilings enabled. Verify a fresh request after each change and after restoring the old value. Leave shared environments untouched until approved.
3. Only the OWNER may authorize an exact target, key, revision, value and ticket. In the approved target's guarded SQL session read the row, call private.set_feature_switch with those four parameters and verify the returned revision and history row in the same transaction. Roll back on mismatch. The API roles cannot change flags. Keep the approval receipt with the ticket since session_user can be a shared database role. Reverse with the new revision and another reason. No public admin endpoint.
4. To revert code, merge a reviewed forward revert and publish the resulting current main through the approved WWW Candidate and Publish workflows. This ignores DB overrides, so confirm the intended env behaviour first. Keep history.

The existing eligibility reads stay intact. One boolean per active function instance per 30 s at sustained traffic, with concurrent misses coalesced. At an estimated 100 bytes per read, about 288 kB/day per continuously warm instance through Postgres, excluding transport. Cold starts can approach one read per eligible request. No refresh timer. Cached on and off states can differ between instances for up to 30 s.
