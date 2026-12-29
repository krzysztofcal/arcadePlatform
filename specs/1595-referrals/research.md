# Decisions
- Evidence at settlement instead of a later read of `poker_actions`. On 29 December 2026 Production held only 16 human actions, all from the same day, and settled hands from only three days. The old plan also needed database statistics rights that the server role does not have.
- The settled hand function already runs once per table and hand for missions and achievements. One indexed lookup per human player is the whole extra cost for players without an invitation.
- Slots are reserved at qualification. The earlier rule (reserve when paid) let one absent player block everybody else of that month and kept surplus pairs open.
- A receipt for any Terms version before the deadline qualifies. This follows the OWNER decision about later policy changes without a copy of the policy history.
- Web storage cannot carry an invitation through a Play installation. Manual entry of the code before signup covers that case.
