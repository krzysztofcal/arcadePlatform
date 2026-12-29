# Implementation and constitution check

Reuse #1610 scheduling, public offers and player lock. No public admin endpoint. Add a validated private JSON calendar to existing settings. PostgreSQL resolves local dates with AT TIME ZONE. Skip nonexistent wall times and choose the standard-time occurrence during a fall-back overlap. Build only the next edition per series. The existing unique kind, timestamp and table index prevent duplicates. Store series metadata in the immutable rules snapshot. Use confirmed results only and keep account identifiers private.

Each edition allows up to four tables and a maximum 5,000 CH entry. Worst case gross bot commitment is 100,000 CH per edition, 400,000 across four simultaneous themed editions before regular games and older running games. The runtime checks available reserves per table. Enable only one event first and observe balances. All examples start disabled. No new framework, client wallet writes or external artwork.

Stage migration `supabase/migrations/20261218002152_poker_event_calendar.sql` depends on #1610. Separate OWNER GO and OWNER dispatch of DB Stage Apply PR are required for the exact SHA and migration hash. Deployment, activation and CH testing require their own approvals.
