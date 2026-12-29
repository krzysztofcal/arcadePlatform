# #1595 · Tasks
- [x] T001 Migration `20261229120000_poker_referrals.sql` with manifest entry, private grants and everything off.
- [x] T002 Hands stored at settlement in `private.poker_record_settled_hand`.
- [x] T003 [US1] Summary, code, share and copy in Account and the poker lobby, PL and EN.
- [x] T004 [US2] One-use ticket, address match, binding of a new account, `/invite` route, Android link and manual code.
- [x] T005 [US3] First-hand qualification, monthly slots, paired awards and holds in `netlify/functions/_shared/poker-referrals.mjs`.
- [x] T006 [US4] Totals and receipts with read markers in the lobby notices.
- [x] T007 Runtime switch `poker_referrals` with runbook row.
- [x] T008 Independent review of the revised design.
- [ ] T009 Confirm `20261229120000_poker_referrals.sql`, apply `20261229140000_poker_referral_reward.sql` on Stage and verify grants stay off. Stage apply, deployments, switch, grants and funded test each need their own OWNER GO.
- [ ] T010 Merge, Production migration and release. Activation as in [quickstart](quickstart.md).

## Rollout state on 29 December 2026
- `20261229120000_poker_referrals.sql` is applied on Stage and on Production (Production version `20261229032744`).
- WS and WWW are live at `7c0fb442` with invitations and awards off. The one-hand award (#1702) and the 7 days (#1703) are in main and not released yet.
- Stage switch `poker_referrals` is on, `grants` is false. A new account joined through a link and its settled hands were stored.
- `20261229130000_poker_rescue.sql` and `20261229140000_poker_referral_reward.sql` must be applied together on Stage, then on Production before any award.
