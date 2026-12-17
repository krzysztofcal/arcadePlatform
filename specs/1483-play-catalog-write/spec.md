# #1483 · Controlled Play catalog changes
17 December 2026 · Product decisions 2.1–2.3

## User stories and acceptance
1. **US1 · P1 · Understand the offer.** The owner sees the exact product, package, translated text, market availability and gross price changes before deciding. A missing price, unknown extra option or incomplete territory list blocks the operation with a reason.
2. **US2 · P1 · Authorize one change.** The owner can approve one draft creation, one price/availability update or one activation. A changed baseline invalidates approval. A lost response produces a verification result without repeating the change.

## Requirements
- FR1. Preserve Bronze, Silver and Gold at Polish reference prices PLN 9.99, 19.99 and 29.99. Changing a reference requires a separate reviewed policy update. Never convert suggested translation text to a live listing implicitly.
- FR2. Support reviewed one-time cosmetics using a specific approved product and purchase option. No subscriptions, CH, deletion, automatic merchandising or sales switch. No new product is approved here.
- FR3. Keep test and live catalogs separate. Live changes require an exact owner decision every time. Show how to abort before writing, how to verify afterwards and what needs manual Console inspection.
- FR4. Availability of the app, purchase option and in-game sale are three separate decisions. Never expand distribution into restricted territories.

## Success and limits
Every accepted example shows a single understandable change. All rejected examples make zero writes. Every simulated write ends with a matching readback or a visible unresolved status. Deliver code and offline evidence only. A real purchase or catalog change is outside this handoff.
