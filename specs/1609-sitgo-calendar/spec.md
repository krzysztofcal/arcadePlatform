# #1609 Themed Sit & Go

## P1 Publish a common calendar
An administrator schedules up to four series in private settings. A series has a unique key, name, local start, IANA time zone, optional inclusive last date, recurrence (once, daily, weekly), registration minutes, entry, payout percentages and a theme. Each edition has one UTC start, local display time, six seats per table and immutable terms. Stopping a series cancels unstarted editions with refunds. Games already running keep their rules.

## P1 Choose and qualify
Lobby and Hub show date, price, prizes, terms and reason if unavailable. Both priced actions and waiting-room behavior follow #797. No tier requirement. Champions Cup requires a confirmed first place in the 30 days before registration opens, including shared first. Costs and a possible qualification rule are visible before entry. The server verifies eligibility on every registration.

## P2 Recognize the event
Christmas, Midnight, High Roller and Champions colors and artwork carry across the card, waiting room, live table and ceremony. Preserve safe areas and reduced motion.

Stage migration `supabase/migrations/20261218002152_poker_event_calendar.sql` depends on #1610. Separate OWNER GO and OWNER dispatch of DB Stage Apply PR are required for the exact SHA and migration hash. Deployment, activation and CH testing require their own approvals.
