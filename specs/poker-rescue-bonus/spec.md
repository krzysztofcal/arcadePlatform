# Rescue bonus

The visible online Poker lobby automatically tops up an eligible signed-in player's wallet to the base buy-in of 100 CH. The player sees the amount added and the confirmed balance in English or Polish. There is no claim button, purchase, advertising, random draw, subscription, guest credit or offline transfer. Daily, welcome and mission rewards keep their existing behavior.

- 0, 15 and 99 CH receive 100, 85 and 1 CH respectively. Hide the offer at 100 CH and above. Never create an account to award it.
- Require an active account, current accepted profile terms, an unrestricted profile and an active wallet without a forced poker restriction. Exclude anonymous, banned, deleting and deleted accounts.
- Wait for seat release and settlement. Any live seat, unreleased stack, pending departure or active registration in an unfinished tournament suspends the offer, including at a zero stack. This deliberately delays claims at a live table even when its visible chips would leave the player below 100.
- One credit per four hours and at most three per UTC calendar day per account. Midnight resets the count only. Display the wait until both conditions pass.
- A change of wallet version, amount, UTC date or claim count invalidates the quote. A rejected or ambiguous POST requires a fresh read before another claim. A successful response updates the same wallet on web and Android.
- Check on entry, foreground refresh, insufficient funds and timer expiry. When a seat or tournament is pending, check again after 5, 15 and 40 additional seconds while visible. Then wait for a normal lobby refresh. A player outside the lobby receives no scheduled credits.
- This is a per-account aid capped at 300 newly issued CH per UTC day. It does not prevent multi-account abuse or coordinated losses. Review issuance and unusual play patterns before expanding eligibility.

[Implementation and verification](plan.md) · [Other rewards under consideration](reward-roadmap.md)
