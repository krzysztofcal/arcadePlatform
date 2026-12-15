# Christmas 2026 Easter Egg Bonus Campaign (`xmas-2026-egg`)

This runbook documents the OWNER/admin setup for the hidden Christmas easter egg campaign on **Stage first**, then **Production**.
The campaign row is **not** created by application code or database migrations; it is created and activated manually via Admin.

## Campaign Specification

| Field | Value |
| --- | --- |
| `code` | `xmas-2026-egg` |
| `title` | `Christmas Easter Egg` |
| `description` | `Catch the flying Christmas Santa sleigh reward (+500 CH, once per account).` |
| `campaignType` (`campaign_type`) | `easter_egg` |
| `amount` | `500` |
| `claimPolicy` (`claim_policy`) | `once` |
| `eligibilityType` (`eligibility_type`) | `all_accounts` |
| `eligibilityConfig` (`eligibility_config`) | `{}` |
| `startsAt` (`starts_at`) | Current timestamp (`now`, e.g. `2026-12-15T16:00:00Z`) |
| `endsAt` (`ends_at`) | `2027-01-07T00:00:00+01:00` (`2027-01-06T23:00:00.000Z`, end of `2027-01-06` Europe/Warsaw) |
| `maxTotalClaims` (`max_total_claims`) | `null` (leave empty in Admin UI) |

Behavior summary:
- `GET /.netlify/functions/bonus-campaigns` excludes `campaign_type = 'easter_egg'`, so the campaign never appears in public bonus lists.
- `POST /.netlify/functions/bonus-campaigns` with `{ "code": "xmas-2026-egg" }` grants `+500 CH` (`PROMO_BONUS`) once per non-anonymous account (`bonus:xmas-2026-egg:<userId>` idempotency key).
- Anonymous/guest accounts receive `guest_not_eligible`.
- The flying Santa sleigh appears across non-game topbar pages and the Poker lobby (excluding game pages, `/poker/table-v2.html`, and `/poker/offline/play.html`) until `2027-01-06T23:59:59+01:00` (or with `?xmas=1`; add `?sleigh=now` to launch a flight after 2 seconds for QA) and claims on a single tap/click.

---

## Step 1 — Stage Setup and Verification (First)

### Option A: Stage Admin UI

1. Sign in as an allowlisted admin on the Stage site (`https://<stage-or-deploy-preview>/admin.html`) and open the **Bonus Campaigns** tab.
2. Fill the campaign form with:
   - **Code**: `xmas-2026-egg`
   - **Title**: `Christmas Easter Egg`
   - **Description**: `Catch the flying Christmas Santa sleigh reward (+500 CH, once per account).`
   - **Campaign type**: `easter_egg`
   - **Amount**: `500`
   - **Starts at**: current local date/time (now)
   - **Ends at**: `2027-01-07 00:00` (if your browser timezone is `Europe/Warsaw`, CET UTC+1; otherwise the local equivalent of `2027-01-06T23:00:00Z`)
   - **Eligibility**: `all_accounts`
   - **Claim policy**: `once`
   - **Max total claims**: *(leave empty)*
   - **Eligibility config**: `{}`
3. Submit to create the campaign in `draft` status.
4. Locate `xmas-2026-egg` in the campaigns table and click **Activate** (`status -> active`).

### Option B: Stage Admin API (`admin-bonus-campaigns`)

1. Create the `draft` campaign (`POST /.netlify/functions/admin-bonus-campaigns` with admin Bearer token):

```json
{
  "action": "create",
  "campaign": {
    "code": "xmas-2026-egg",
    "title": "Christmas Easter Egg",
    "description": "Catch the flying Christmas Santa sleigh reward (+500 CH, once per account).",
    "campaignType": "easter_egg",
    "amount": 500,
    "startsAt": "2026-12-15T16:00:00Z",
    "endsAt": "2027-01-07T00:00:00+01:00",
    "eligibilityType": "all_accounts",
    "eligibilityConfig": {},
    "claimPolicy": "once",
    "maxTotalClaims": null
  }
}
```

2. Activate the returned `campaign.id` (`POST /.netlify/functions/admin-bonus-campaigns`):

```json
{
  "action": "set_status",
  "campaignId": "<campaign-uuid-from-create-response>",
  "status": "active"
}
```

### Stage Verification Checklist

1. Confirm `GET /.netlify/functions/bonus-campaigns` (as a signed-in test user) does **not** include `xmas-2026-egg` in `items`, and the Account/Home bonus cards do not list it.
2. Open `/index.html?xmas=1&sleigh=now` (and verify `/poker/index.html?xmas=1&sleigh=now` and `/account.html?xmas=1&sleigh=now`) as a signed-in non-anonymous Stage user; confirm the flying Santa sleigh button appears after ~2 seconds (or a corner static sleigh with `prefers-reduced-motion: reduce`), and does not appear on game pages or `/poker/table-v2.html`.
3. Click the sleigh once while flying:
   - Confirm exactly one `POST /.netlify/functions/bonus-campaigns` (`{"code":"xmas-2026-egg"}`) fires even on rapid double-tap.
   - Confirm the burst, flying chips into the topbar balance, `+500` count-up/refresh, and festive dialog (`"You caught Santa! +500 CH"` / `"Złapałeś Mikołaja! +500 CH"`).
4. After clearing local storage on a later flight for the same account, click the sleigh again and confirm `"Santa already visited you"` / `"Mikołaj już Cię odwiedził 🎅"` toast appears without granting extra chips (while preserving local memory skips the network call).
5. Verify a guest/anonymous or signed-out session receives the sign-in toast linking to `/account.html`, and direct anonymous calls to the endpoint receive `guest_not_eligible`.

---

## Step 2 — Production Setup (After Stage Verification + OWNER GO)

Only after Stage verification passes and WWW Production (`play.kcswh.pl`) includes this change:

1. Sign in as an allowlisted admin on `https://play.kcswh.pl/admin.html` and open **Bonus Campaigns** (or call `POST https://play.kcswh.pl/.netlify/functions/admin-bonus-campaigns` with a Production admin Bearer token).
2. Create the `draft` campaign with the exact same specification:
   - `code`: `"xmas-2026-egg"`
   - `title`: `"Christmas Easter Egg"`
   - `description`: `"Catch the flying Christmas Santa sleigh reward (+500 CH, once per account)."`
   - `campaignType`: `"easter_egg"`
   - `amount`: `500`
   - `startsAt`: current timestamp (`now`)
   - `endsAt`: `"2027-01-07T00:00:00+01:00"` (`2027-01-06T23:00:00.000Z`)
   - `eligibilityType`: `"all_accounts"`
   - `eligibilityConfig`: `{}`
   - `claimPolicy`: `"once"`
   - `maxTotalClaims`: `null`
3. Activate the draft (`set_status` -> `"active"`).
4. Smoke-verify once with a signed-in test account (or confirm in Admin list that `status = active` and `endsAt = 2027-01-06T23:00:00.000Z`).

To disable early if needed, use Admin **Pause** (`paused`) or **End** (`ended`); the client hides the snowflake silently when the campaign is missing or inactive.
