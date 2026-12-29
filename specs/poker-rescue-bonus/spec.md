# Rescue bonus

A signed-in player who cannot afford the base 100 CH buy-in can manually restore the online wallet to 100 CH from the Poker lobby. The button names the exact credit in English or Polish. No purchase, advertising, random draw, subscription, automatic claim, guest credit or offline transfer.

- 0, 15 and 99 CH receive 100, 85 and 1 CH respectively. Hide the offer at 100 CH and above. Never create an account to award it.
- Require an active account, current accepted profile terms, an unrestricted profile and an active wallet without a forced poker restriction. Exclude anonymous, banned, deleting and deleted accounts.
- Wait for seat release and settlement. Any live seat, unreleased stack, pending departure or active registration in an unfinished tournament suspends the offer, including at a zero stack. This deliberately delays claims at a live table even when its visible chips would leave the player below 100.
- One credit per four hours and at most three per UTC calendar day per account. Midnight resets the count only. Display the wait until both conditions pass.
- A change of wallet version, amount, UTC date or claim count invalidates the displayed offer. A rejected or ambiguous POST requires a fresh read before another claim. A successful response updates the same wallet on web and Android.
- This is a per-account aid capped at 300 newly issued CH per UTC day. It does not prevent multi-account abuse or coordinated losses. Review issuance and unusual play patterns before expanding eligibility.

[Implementation and verification](plan.md) · [Other rewards under consideration](reward-roadmap.md)
