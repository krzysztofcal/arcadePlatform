# Android M1 • Account and guest navigation (#1484)

In mobile/poker/package-web.mjs omit the two Account shortcuts that resolve back to Account. Keep language, legal links and deletion. In poker/poker.js let showLobbyView use the existing signed-out panels and focus their actions. Reconcile the current panel after authentication. Use mobile/poker/mobile.css for touch targets, type and spacing. Shorten Polish mobileNavProgression in js/i18n.js.

## Constitution Check
Reuse the current auth checks, hash navigation and actions. No access, API, WS, WWW or purchase changes. Check guest navigation, sign-in context, Back, footer and narrow labels in packaged assets. Keep real errors visible. Use existing channel/security checks only. No UI test suite.
