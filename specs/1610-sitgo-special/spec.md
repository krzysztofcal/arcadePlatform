# #1610 Classic and Special

## P1 Choose a global event
The lobby and Hub show the same six-seat offers on web and Android. Classic costs 100 CH every ten minutes. Special starts at :05, :25 and :45 UTC by default. Registration for the next edition of each cycle opens upon publication and closes at its start. The server draws the Special price once before publication. Maintenance pauses and capacity limits still apply. No tier gate. Each offer shows its pool, prizes per table, registration count, countdown and shortfall. Joining the room is optional. A user must withdraw before switching. Concurrent devices cannot create two pending entries.

## P1 Protect the published price
One server draw for each Special edition, persisted before publication. Silver 500 (50%), Gold 1000 (30%), Platinum 2500 (15%), High Roller 5000 (5%). The split is 65/35. Additional tables inherit that draw. An old request cannot register for another time or cycle. Entry, refund, payout and escrow follow #797. No charge on replay or navigation.

## Acceptance
Verify the published edition through reload, time zones, parallel tables, failed funding, ties and schedule changes. Clients without a selector can only buy Classic. Release switches are independent under the global stop switch.

Stage migration `supabase/migrations/20261218000622_poker_special_cycle.sql` requires separate OWNER GO and OWNER dispatch of DB Stage Apply PR against the approved SHA and file hash. Keep Special off until separately approved.
