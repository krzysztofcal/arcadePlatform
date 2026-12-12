# #1491 • Android Progress

Use poker/index.html #pokerProgressionContent, its balance, bar and roadmap. On Android only, render the next locked tier and separate available buy-ins in poker/poker.js renderProgression. Keep a native disclosure for all other thresholds. Use js/i18n.js for EN/PL and poker/poker.css for the mobile layout and local chip artwork.

## Constitution Check
Use only existing balance, tiers, remaining, progressPercent and availableBuyIns. Keep access, guest panel, identity checks, high-water mark, game, WS and WWW behavior unchanged. No new requests or storage. Clear stale values on errors and account switches. Verify zero, typical, disabled and maximum tiers, refresh, long amounts, language and narrow/landscape views in packaged assets. Run existing checks only. No UI suite or release actions.
