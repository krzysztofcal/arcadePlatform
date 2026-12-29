# Private data model
All tables are in schema `private` with RLS on. Only the server role has access.

- `referral_settings`: one row, `grants` (default false).
- `referral_codes`: one random code per inviter. `revoked` stops it.
- `referral_intents`: hash of a one-use ticket, salted digest of the intended address, valid for 7 days after opening the link (OWNER, 29 December 2026; the column default of 24 hours is not used). At most 35,000 rows. The address itself is never stored.
- `referral_pairs`: one row per invited account with inviter, trusted creation and verification times, deadline (creation + 336 hours), state, UTC month, slot 1–5 and the two ledger transaction ids.
- `referral_hands`: the existing settlement buffer can hold up to ten distinct hand keys while tracking. Only the earliest eligible settlement counts. The sweep clears the buffer once tracking ends.

## States
`tracking` → `qualified` → `paid`. Other ends: `capped` (five places of that month are taken), `expired` (deadline passed), `disqualified` (restricted, blocked or deleted account). `held` means that a ledger key exists without a paid state. A person must check it.

A pair takes its slot when it qualifies, not when it is paid. `unique (inviter, month_utc, slot)` makes a sixth award impossible. A disqualified pair gives the slot back. A paid pair keeps it after account deletion.

Qualification time is the latest of the first eligible hand, the binding, the verified address and the first accepted Terms. It must be before the deadline and decides the month. A later Terms version never removes a qualification (OWNER, 17 December). The award then waits until both players accepted the current version.
