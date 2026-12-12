# Android Profile sound and daily reward

In mobile/poker/audio.js mount the existing native setting next to #accountTitle on Profile. In js/account-page.js use renderBonusCampaigns and handleWelcomeBonusClaim to present the eligible poker_daily reward under the public profile link with server amount, streak and a short success message. Reuse mobile/poker/mobile.css, the existing yellow chips and js/i18n.js.

## Constitution Check
Keep native sound ownership, table and lobby controls, eligibility, claims, refreshes and WWW behavior. No new API, storage, permissions, gameplay or release action. Classic scripts, CSP, klog and one-line CSS. Run existing fundamental checks. Inspect packaged PL/EN with simulated native audio and bonus services, including pending, errors, mixed rewards, sign-out and narrow screens. No UI test suite or real claims.
