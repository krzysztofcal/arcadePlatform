# #1595 · Invite a new player
17 December 2026 · Product decisions 4.1–4.7

## User stories and acceptance
1. **US1 · P1 · Share.** An eligible signed-in adult can copy or share a personal link in Account and the poker lobby on web and Android. A recipient can play on the web today. The public Play link only appears after launch. No automatic messages to contacts.
2. **US2 · P1 · Join.** A new player follows a valid link before creating an account and completes email verification or Google sign-in. Returning to the app preserves the invitation. Existing accounts, self-referrals and late attempts to replace an invitation cannot earn a second bonus. Failed referral handling never prevents normal sign-in.
3. **US3 · P1 · Qualify.** A new player who completes ten eligible online hands gets 500 CH in addition to the Welcome Bonus and the inviter earns 1,000 CH. A human playing against bots qualifies equally. At nine hands neither is credited. Reopening the app or replaying a hand cannot duplicate credit.
4. **US4 · P2 · See progress.** Show only aggregate invited, rewarded and earned CH counts plus the monthly counter. The existing bell announces a confirmed reward once. No invited player names, emails, exact activity or social graph.

## Requirements
- FR1. A distinct settled online hand requires a real action by the invited player, independent of stakes, opponent and result. Exclude spectators, unplayed blinds, bot-only actions, disconnected auto-actions and offline play. Count eligible online tournament hands when supported. No incentive to buy, win or wager a minimum amount.
- FR2. Keep the proposed 14 days from account creation as a planning assumption. A hand settled exactly at the deadline is outside the window. Verification and eligibility must be complete within it. Show the deadline before signup.
- FR3. Five rewarded referrals per inviter per calendar month. Proposed interpretation for review before activation: count at qualification in UTC. The first five eligible pairs take the slots, no carryover or partial payments. Explain that both awards depend on remaining slots, including to the recipient. Reaching the cap stops further offers for that month.
- FR4. No grants for deleted or restricted accounts before award. Keep balances unchanged on partial failure. Separate state from Welcome Bonus and existing missions. Disable new admissions independently from stopping payments.
- FR5. Default off. Keep unpaid access and normal play unchanged. No friend relationship, public identity disclosure, cash redemption, email or push. No automatic install attribution promise.

## Success and limits
Across web and Android the same account has one attribution and one balance. Five successful pairs produce exactly 5,000 CH for one inviter and 2,500 CH for five invited players before unrelated bonuses. Concurrent sixth qualification, retries and account deletion must respect the cap and ledger consistency. Policy, promotion, privacy and abuse review precede activation.

## Stage dependency
Only supabase/migrations/20261217170000_poker_referrals.sql is planned for Stage. Resolve the timestamp on the latest migration history. Shared Stage apply is a separate OWNER dispatch and approval step for the exact PR head, file and SHA-256. The general night authorization allows preparation and testing. It cannot supply an unknown future hash or replace the protected stage-db-apply approval. No activation or CH grants.
