# Play Support (supporter badges) Production runbook (#1285 T028)

This runbook covers the Production side of Google Play Billing for supporter badges. Every step that changes Production keeps a separate OWNER GO. Agents prepare commands and verify read-only; they never set credentials, apply SQL, publish or activate.

Exact OWNER commands for steps 2–5: [Play Support Production setup and deployment](play-support-production-setup.md).

Code and evidence: T025 Production DB equivalent (#1471), T026 backend and scheduled recovery (#1473), T027 Android gate (#1472), the Stage acceptance record in [`specs/1285-play-support/tasks.md`](../specs/1285-play-support/tasks.md) (T020A, T025–T029).

## Order and gates

| Step | Who | Gate |
|---|---|---|
| 1. Merge in order: #1471 (T025, already merged), then #1473 (T026), then #1472 (T027) | OWNER | PR review. #1473 also carries the OWNER's recorded acceptance of its post-review fixes; check it before merging. Merging does not publish Production. |
| 2. Apply the Production DB equivalent | OWNER | Exact-file GO. Procedure: [`operations.md` → Production apply (Play Support / Billing schema)](operations.md#production-apply-play-support--billing-schema), including its STOP rule. |
| 3. One-time Production configuration (T029) | OWNER | Separate GO. See below. |
| 4. WWW Production release with the T026 code | OWNER | [WWW Production release](www-production-release.md). Sales stay off. |
| 5. Verify with sales off | OWNER performs the checks; the agent only reads logs and read-only queries | See "Verification with sales off". |
| 6. Data safety, legal and listing (T017) | OWNER | A separate GO for each Play Console write or publication: [Google Play Production policy writes](google-play-production-policy.md) (Data safety), Terms/Privacy versions, listing. |
| 7. Production AAB with Billing | OWNER approves signing and publication | `android-release-aab.yml` with `productionBilling: true`; existing signing and Play publication approvals. |
| 8. Sales activation | OWNER | Separate activation GO (T020C/T021); see "Activation and stopping sales". |

Applying step 2 activates one thing immediately: WS account deletion starts calling `private.play_support_delete_account`. The apply STOP rule requires the OWNER to confirm first that the running WS service connects as `postgres`, the only role allowed to execute it; otherwise nothing is applied.

## One-time Production configuration (T029)

### Google Cloud and Play Console
- **RTDN topic, push subscription and push identity for the Production app.** Use the OWNER-only root SSH gcloud route from #1466 with the same JSON readback checks as the Stage window (exact subscription, topic and complete push configuration; OFF only from a verified state). The push endpoint is the published Production origin: `https://play.kcswh.pl/.netlify/functions/play-support-rtdn`, with the audience equal to the endpoint.
- **Play Console → Arcade Poker (`pl.kcswh.arcadepoker`) → Monetize with Play → Monetization setup → Real-time developer notifications:** enabled, the Production topic, and notification content **subscriptions, voided purchases and all one-time products** (the Stage RTDN-02 lesson). After step 4 the OWNER sends one test notification (a Play Console action); the agent reads the 204 in the Netlify request log.
- **Publisher credential (H-1):** a dedicated service account with app-scoped access to Arcade Poker only, limited to what verification and acknowledgement need. If the ACK permission is bundled with refund capability, record the OWNER disposition.
- **Catalog:** `supporter_bronze`, `supporter_silver` and `supporter_gold` at PLN 9.99 / 19.99 / 29.99, purchase option `buy`, checked read-only before activation.

### Netlify Production context only
The OWNER sets these in the **Production** deploy context; never in Deploy Preview or branch contexts. Billing secrets use Functions scope only, which needs a Netlify plan with scopes; otherwise an explicit recorded Production exception is required (see the setup procedure, step C). Netlify functions read them at deploy time, so a change takes effect only with the next Production deploy (step 4 or the WWW release procedure). Agents may confirm that a name exists, never its value.

| Name | Content |
|---|---|
| `PLAY_SUPPORT_DB_URL` | Production writer connection for `play_support_writer` (direct `db.otbqfijerkieoxwpxjnm.supabase.co:5432` or the eu-west-3 pooler on 6543). The role is created NOLOGIN by T025; enabling login with a password is part of this GO. |
| `PLAY_SUPPORT_DB_CA` | The Supabase CA certificate (PEM). |
| `PLAY_SUPPORT_PUBLISHER_CREDENTIALS` | The Publisher service account JSON. |
| `PLAY_SUPPORT_TOKEN_KEYRING` | Persistent, versioned keyring (T020D): JSON with `activeVersion` and canonical Base64 32-byte keys. Rotation only adds a higher version and keeps earlier versions while any envelope uses them. Never regenerate per deploy. |
| `PLAY_SUPPORT_CAPABILITY_SIGNING_KEY` | Launch-permit signing key (same format rule as Stage). |
| `PLAY_SUPPORT_PUSH_SUBSCRIPTION`, `PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT` | The Production subscription and push identity from above. |
| `SUPABASE_URL` | Existing shared application value; must already be `https://otbqfijerkieoxwpxjnm.supabase.co`. Validated, never changed by the Billing setup. |
| Upstash Redis URL and token | The Production XP V3 Redis used for the recovery heartbeat, run lock and per-account limits. |
| `PLAY_SUPPORT_PRODUCTION_SALES_ENABLED` | **Unset** until step 8. |

Without the complete, valid configuration every Production Play Support path stays dark: HTTP paths return 503 without side effects and the scheduled recovery is a quiet no-op.

## Verification with sales off (after steps 2–4)
- **Scheduled recovery (agent reads logs):** within 10 minutes the Netlify function log shows `play_support_recovery_ok` every 5 minutes with `"heartbeatRefreshed":true`, and no `play_support_recovery_failed`. A run with `heartbeatRefreshed:false` means checkout stays closed; investigate before continuing.
- **Checkout stays off (OWNER):** in the Production app with Billing (or a signed-in `intent` `{"action":"status"}` request), the shop shows purchases unavailable / the reply is 403 `{"outcome":"SALES_DISABLED"}`. This check makes no database writes and no Google calls.
- **RTDN (OWNER sends, agent reads):** the Play Console test notification reaches `play-support-rtdn` with HTTP 204.
- **Database (read-only queries):** the writer role logs in only as configured; `private.play_support_*` tables exist and are empty; no support flags.

## Activation and stopping sales (OWNER only, each with its own GO)
- **Activate (step 8):** the OWNER sets `PLAY_SUPPORT_PRODUCTION_SALES_ENABLED=1` in the Production context and then runs a Production deploy through the [WWW Production release](www-production-release.md); the flag has no effect before that deploy. Checkout is then offered only while the incident pause allows it and the recovery heartbeat is fresh. Confirm that the live Production deploy was built after the flag change, then the OWNER's status check (`{"checkout":"AVAILABLE"}`).
- **Stop new sales:** the OWNER unsets the flag (or sets `0`) and runs a Production deploy through the same release procedure. Sales are stopped only once the OWNER has confirmed that the live Production deploy was built after the flag change (its deploy time in Netlify is later than the change, and the Production context shows the flag unset or `0`). A 403 `SALES_DISABLED` from the status check is only an additional signal, because a stale heartbeat or the incident pause gives the same reply; until the deploy is confirmed, treat checkout as open. Recovery, verify, restore and RTDN keep working for existing purchases; never remove the Billing schema, receipts or recovery.
- **Emergency stop without a deploy (#1475):** the OWNER sets the Production Redis key `kcswh:prod:play-support:sales-stop`; checkout refuses on the next request while verify, restore, RTDN and recovery keep processing existing purchases. Command and its conditions: [setup → Emergency sales stop](play-support-production-setup.md#emergency-sales-stop-after-1475).
- **Recovery outage:** if the scheduler stops, the heartbeat expires within about 11 minutes and checkout closes on its own without a deploy. Investigate the scheduled function log before re-enabling anything.
