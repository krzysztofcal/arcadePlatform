# Android • Offline copy

Package mobile/poker/offline-labels.js in mobile/poker/package-web.mjs on Modes and Offline only. Use existing language preference, controls and confirm dialog. Translate the balance when the game writes it. Keep the table isolated with a local script pinned by hash and SRI.

## Constitution Check
Keep WWW and generated bundles unchanged. No auth, new network access, storage writes, listener changes to game actions or new test suite. Check existing Offline tests, packaging, PL/EN and cancel in the reset dialog. Dialog titles come from poker/offline/browser-entry.mjs. Recheck labels if those strings change. Defer the full shared hand guide.
