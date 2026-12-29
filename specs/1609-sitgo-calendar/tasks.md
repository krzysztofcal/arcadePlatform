# Tasks
- [x] T001 Validate the private calendar and resolve recurring dates.
- [x] T002 Freeze terms and enforce eligibility, withdrawal, funding and cancellation.
- [x] T003 Apply localized labels and themes in lobby, Hub, waiting room, table and results.
- [x] T004 Run local transaction tests, calendar and browser checks.
- [ ] T005 After separate GO verify integration across devices, Android audio, restart, CH and escrow.

Stage migration `supabase/migrations/20261218002152_poker_event_calendar.sql` depends on #1610. Separate OWNER GO and OWNER dispatch of DB Stage Apply PR are required for the exact SHA and migration hash. Deployment, activation and CH testing require their own approvals.
