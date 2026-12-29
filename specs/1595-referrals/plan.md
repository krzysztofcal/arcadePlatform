# #1595 · Implementation plan
[Spec](spec.md) · [Data model](data-model.md) · [Protocol](contracts/referrals.md) · [Tasks](tasks.md) · [Checks and rollout](quickstart.md)

Revised 29 December 2026 after the merge with main. The first design rebuilt hands from `poker_actions` every ten minutes. Production deletes human actions after a short time, so that evidence could disappear before it was read. Hands are now stored at settlement.

## Constitution check

WS keeps sole authority over play. No client hand counts, new endpoints or polling. Keep the existing invitation switch, grants gate, amount, limits, lifecycle locks and paired transaction. Test eligibility and ledger behavior locally. Verify presentation on Stage.

## Design
1. `supabase/migrations/20261229120000_poker_referrals.sql` adds the private tables, `private.referral_record_hand`, one protected block in `private.poker_record_settled_hand` (the version of `20261221120000` plus that block) and the switch row `poker_referrals`. WS settlement stays unchanged.
2. `netlify/functions/poker-referrals.mjs` and `_shared/poker-referrals.mjs` serve the summary, tickets, binding and read markers. Invitations follow the runtime switch `poker_referrals` (default off).
3. `netlify/functions/poker-referrals-scheduled.mjs` runs every ten minutes on Production only. It handles at most ten inviters with something to do, each in its own transaction.
4. Awards need `private.referral_settings.grants`. This is not a runtime switch, because switches must never control CH amounts. It changes only through a separate forward migration with OWNER GO.
5. Browser: `js/referrals.js`, `account.html`, `poker/index.html`, `poker/poker.js`, texts in `js/i18n.js`. Android: `mobile/poker/PokerInvitePlugin.java`, `configure-android.mjs`, `runtime.js`. No Play redirect before public availability.

## Limits
- Hands are stored only when the WS calls the settled hand function, which it does while missions or achievements are on. Turning both off would also stop counting invited hands.
- Only Google and email accounts can use an invitation. Facebook accounts have no confirmed address to match. Another sign-in method continues without the invitation and says so.
- A verified account does not prove a different person. The limit of five awards a month and twenty open places bounds the loss at 7,500 CH per inviter and month.
- The first qualifying hand makes a pair eligible for the next scheduled check. Backlog, missing Terms, pauses or retries can delay payment.
- With the switch off, a page load costs one short request and at most one small query for a signed-in player.

## First-hand payout

- `firstHand` feeds both `dueInviters` and `evaluatePending` in `netlify/functions/_shared/poker-referrals.mjs`. For tracking pairs use the earliest recorded hand, including any pending pairs with prior evidence. Preserve reserved months and all terminal states. No manual backfill. Keep the existing bounded settlement buffer for compatibility with the earlier worker.
- Apply `supabase/migrations/20261229140000_poker_referral_reward.sql` after the original migration through a separate OWNER-approved Stage apply. PostgreSQL must [commit the enum addition](https://www.postgresql.org/docs/17/sql-altertype.html) before the first payment. `grant` uses the full replay type `POKER_REFERRAL_REWARD` in `netlify/functions/_shared/chips-ledger.mjs`. The [deferred trigger](https://www.postgresql.org/docs/17/sql-createtrigger.html) still requires a campaign receipt for every new promotional campaign transaction. Keep the same two referral keys and the existing reconciliation hold.
- The [scheduled function](https://docs.netlify.com/build/functions/scheduled-functions/) retains its ten-minute interval. No additional queries per sweep. More players can qualify earlier. Check suspicious signup clusters and coordinated play before enabling grants.
