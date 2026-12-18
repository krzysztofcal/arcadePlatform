# Plan and constitution check

Reuse the private settings row and the existing per-kind edition key, ledger, scheduler and client. Keep one slot lock per timestamp plus a per-player transaction lock. Existing clients retain next for Classic. The events array adds kind, label and immutable terms. Explicit registration uses kind, slotAt and entryCh. Old schemas default to Classic only. UI uses public labels and the caller’s own balance.

Special is off on migration. Limit Special to four tables per edition. Worst case after withdrawals is 5 × 5,000 × 4 = 100,000 CH gross bot funding. Weighted mean entry is 1,175 CH and five bots average 5,875 CH per table before prizes. Check the locked bankroll per table before funding. Cancel and refund when short. Avoid promises of profitability. Keep disabled until OWNER review of actual reserves and funded tests.

Local Node and PGlite checks cover invariants. Test UI in isolated browsers. Stage apply, WS, funded testing and activation remain separate gates. No new dependency or public settings endpoint.

Stage migration `supabase/migrations/20261218000622_poker_special_cycle.sql` requires separate OWNER GO and OWNER dispatch of DB Stage Apply PR against the approved SHA and file hash. Keep Special off until separately approved.
