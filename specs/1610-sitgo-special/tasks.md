# Implementation
- [x] T001 Persist Special settings and schedule one immutable edition.
- [x] T002 Serialize registrations, enforce quotes and budget, settle every kind.
- [x] T003 Render the offers and shortfall in lobby and Hub.
- [x] T004 Run local domain, transaction and UI checks.
- [ ] T005 Verify integrated rollout after separate approvals.

Stage migration `supabase/migrations/20261218000622_poker_special_cycle.sql` requires separate OWNER GO and OWNER dispatch of DB Stage Apply PR against the approved SHA and file hash. Keep Special off until separately approved.
