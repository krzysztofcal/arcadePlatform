# Invitation and reward protocol

## Web and app
Use a dedicated /invite landing path on the trusted web origin, with a fragment containing only an opaque invitation code. Ensure path routing works on refresh. Android handles that exact HTTPS path separately from auth. Stage must never consume Production codes. Reject nested URLs, extra parameters, duplicates, malformed encoding, tokens and arbitrary destinations. If Android cannot route the link, the web page remains usable.

Use /.netlify/functions/poker-referrals with no-store responses. GET with verified access returns enabled, own invite URL if eligible, invited, rewarded, earnedCh, monthUsed, monthLimit, monthResetAt and own confirmed reward notice IDs. POST intent before signup exchanges a code for a random short-lived ticket and disclosed terms. POST prepare commits the intended verified address before account creation, rotates the ticket and stores only a ticket-salted digest for comparison. An invited Google signup needs the intended Google address in advance. Missing or mismatched input skips the reward and leaves normal authentication available. POST bind requires a verified session and that ticket, never a caller-provided identity. Require server evidence linking that signup to the pre-account intent. For deferred email confirmation require the original device, matching signup identity locally, server-side ticket possession and verified account chronology. For native Google bind on first authenticated return in the initiating flow. If identity or flow continuity is uncertain decline the referral and preserve login.

Consume under a lock, reject older accounts, expired tickets, revoked codes, self links and conflicting bindings. A repeated same binding returns its prior outcome. Avoid disclosing whether a third party exists. Limit anonymous intent creation and authenticated attempts via existing rate limiting. Store only opaque temporary state, clear on terminal result and redact telemetry. Do not trust request timestamps, claimed hand counts, amounts or recipients.

## Hands and awards
1. At settlement `private.poker_record_settled_hand` already checks that the player acted in this hand as a human and has an active chips account. For an open invitation before its deadline it stores the hand once, up to ten. The block has its own exception handler and waits at most 200 ms for a lock, so it can never fail or delay a settlement. Bots, folds and tournaments count like for missions.
2. The worker picks inviters with ten stored hands, a reserved award or a deadline passed more than twenty minutes ago. One transaction per inviter takes the account lifecycle locks shared with deletion, then the pair rows.
3. It first removes restricted accounts, then gives out slots in order of qualification, then pays. A player who still has to accept new Terms keeps the slot and does not stop the others.
4. Both awards use `postTransaction` with `PROMO_BONUS`, the GENESIS offset and the keys `referral:v1:<pair>:inviter` (+1,000 CH) and `referral:v1:<pair>:invitee` (+500 CH) in the same transaction as the paid state. Any error rolls back everything. An existing key without a paid state puts the pair on hold. Nothing repairs balances automatically.
5. Logs hold only totals: `referral_sweep`, `referral_reconciliation_required`, `referral_sweep_failed`.

## Capacity and receipts
Live tickets and open pairs share twenty places per inviter. A ticket does not reserve one of the five monthly awards. GET returns up to 20 newest unread receipts. POST ack accepts up to 20 receipt ids of the caller.
