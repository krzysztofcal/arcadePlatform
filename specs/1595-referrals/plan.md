# #1595 · Implementation plan
[Spec](spec.md) · [Data model](data-model.md) · [Protocol](contracts/referrals.md) · [Tasks](tasks.md) · [Checks and rollout](quickstart.md)

Revised 29 December 2026 after the merge with main. The first design rebuilt hands from `poker_actions` every ten minutes. Production deletes human actions after a short time, so that evidence could disappear before it was read. Hands are now stored at settlement.

## Design
1. `supabase/migrations/20261229120000_poker_referrals.sql` adds the private tables, `private.referral_record_hand`, one protected block in `private.poker_record_settled_hand` (the version of `20261221120000` plus that block) and the switch row `poker_referrals`. No WS code changes and no WS deploy.
2. `netlify/functions/poker-referrals.mjs` and `_shared/poker-referrals.mjs` serve the summary, tickets, binding and read markers. Invitations follow the runtime switch `poker_referrals` (default off).
3. `netlify/functions/poker-referrals-scheduled.mjs` runs every ten minutes on Production only. It handles at most ten inviters with something to do, each in its own transaction.
4. Awards need `private.referral_settings.grants`. This is not a runtime switch, because switches must never control CH amounts. It changes only through a separate forward migration with OWNER GO.
5. Browser: `js/referrals.js`, `account.html`, `poker/index.html`, `poker/poker.js`, texts in `js/i18n.js`. Android: `mobile/poker/PokerInvitePlugin.java`, `configure-android.mjs`, `runtime.js`. No Play redirect before public availability.

## Limits
- Hands are stored only when the WS calls the settled hand function, which it does while missions or achievements are on. Turning both off would also stop counting invited hands.
- Only Google and email accounts can use an invitation. Facebook accounts have no confirmed address to match. Another sign-in method continues without the invitation and says so.
- A verified account does not prove a different person. The limit of five awards a month and twenty open places bounds the loss at 7,500 CH per inviter and month. With one required hand this limit is the main protection against own second accounts.
- An award arrives up to ten minutes after the first hand, or up to one hour after a missing Terms acceptance or a pause.
- With the switch off, a page load costs one short request and at most one small query for a signed-in player.
