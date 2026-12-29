# First web visit · #1277

OWNER requested Android-style choices on WWW after #1427. Keep Terms independent. Offer separate, initially off choices with equally prominent reject, save and accept actions. An explicit bulk action applies only to the two displayed purposes. Preserve analytics-only Klaro on the landing site and for cookie management. Never turn a pre-existing analytics decision into photo permission.

- In `js/klaro-config.js` defer the initial notice on eligible game portal pages. In `js/consent-services.js::syncFromKlaro` load `js/web-consent.js::showWebConsent` and use the [Klaro manager](https://klaro.org/docs/api/js_api) for analytics only. Keep landing copies identical. Use the existing dialog pattern and scoped `css/portal.css` styles.
- Only a signed-out guest with a known anonymous photo notice may save the existing device-local choice. Reuse `js/i18n.js` notice strings and `js/profile-google-photo.js::applyPendingConsent` for one-time consumption. The server remains authoritative. Never import in the dialog or send photo choices through Klaro. Account remains the change and withdrawal surface.
- [EDPB granular choices](https://www.edpb.europa.eu/system/files/2026-04/edpb-summary-consent_en.pdf) guide the separate options. Before public rollout, reconcile the EN/PL privacy wording (Account or Android screen) with the new web entry point through the approved legal process. No edits to immutable pages.
- Update 2026-12-29 (OWNER): each choice shows one short summary; the complete, unchanged notice opens in place under "Full text". Notice versions, defaults, storage and the three equal actions stay the same.

## Constitution check
WWW only. Existing authentication and notice API, no new data flows to third parties, billing, WS, database or APK logic. Fail closed on unavailable status, unknown scope or storage failure. Check the existing static HTML, account and photo behaviour tests, CSP guard and manual browser scenarios on local fixtures and exact Preview. No Production action.
