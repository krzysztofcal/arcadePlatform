# P01: Policy and legal early gate (#1140)

**Status:** working audit, 2026-12-04. **PARKED by OWNER 2026-12-05:** the OWNER intends to ship Supporter Badges (#1285) before public release, so rows 2, 3 and 6 and decision D3 must be redone with paid badges in scope before submission. This is not legal advice and not a Google decision. It does not authorize any Play Console, pricing or Production change. The OWNER decides; a lawyer can confirm.
**Scope:** Arcade Poker Production (`pl.kcswh.arcadepoker`). Current state: Play Internal only (`1.0.3`, vc 4). Production, open and closed tracks have no release.
**Sources were read on 2026-12-04.** Short quotes are given below; the links are the authority.

## Summary

| # | Topic | Finding | Status |
|---|---|---|---|
| 1 | Google classification | **Simulated gambling (social casino)**. This is not real-money gambling under Google's definitions. | Confirmed by sources |
| 2 | Age rating (IARC) | PEGI rates "simulation of gambling" **PEGI 18**. Expect 18 in Europe. The questionnaire result decides. | Questionnaire OPEN |
| 3 | Target audience | 18+ only, outside Families. Consider "Restrict Minor Access". | OWNER decision |
| 4 | Polish law | Poker is a "gra w karty" under the gambling act **only if played for money or material prizes**. CH have no value, so the act should not apply. | Reasoned; legal confirmation optional |
| 5 | EU / territories | Gambling law is national, so each country is a separate check. Proposal: **Poland only** for v1. | OWNER decision |
| 6 | Monetization | v1 is free with no paid content (#1285 FR-010). CH can never be bought. Supporter badges come later and need a questionnaire update and a new review. | Confirmed by repo |
| 7 | Ads | No ads. Google prohibits gambling ads in apps that contain simulated gambling. | Keep |
| 8 | Terms vs listing | The listing says 18+, but Terms `2026-11-26-a3` contain no age requirement. | GAP: next legal version |

## 1. Google Play classification

[Real-Money Gambling, Games, and Contests](https://support.google.com/googleplay/android-developer/answer/9877032):
- Real-money gambling means letting users "wager, stake, or participate using real money" to "obtain a prize of real world monetary value". It also covers apps that "accept or manage wagers, in-app currencies, winnings ... to gamble for, or obtain a physical or monetary prize".
- Simulated gambling is named as such: "social casino apps; apps with virtual slot machines". Its consequence is in the ads rules (section 7). A listed violation is "A simulated casino game that promotes or directs users to real money casinos".

Arcade Poker:
- CH and Offline Chips cannot be bought, cashed out, transferred or exchanged for anything of value (Terms: "They have no monetary value, cannot be exchanged for money and do not provide cash prizes").
- There are no links or ads to real-money casinos.
- So the app is **simulated gambling**, not real-money gambling.

Rule to keep: no feature may give real-world value to CH, results or rankings (prizes, codes, merchandise, crypto), and nothing may point to real-money gambling.

## 2. Age rating (IARC)

- [Content ratings](https://support.google.com/googleplay/android-developer/answer/9859655): ratings come from the questionnaire and vary by territory. "Misrepresentation of your app's content may result in its removal or suspension." The questionnaire must be redone when content changes.
- [PEGI](https://pegi.info/what-do-the-labels-mean) (read 2026-12-04):
  - "If a game contains themes that prominently reference gambling, it gets a PEGI 12."
  - "Simulation of gambling, like games of chance that are normally carried out in casinos or gambling halls, will be classified with a PEGI 18."
  - Paid random items: "Video games with paid random items that are submitted to PEGI since June 2026, will be PEGI 16 or PEGI 18 (for social casino games)." This does not apply to us: there are no paid random items.
- Poker with chips is casino-style simulated gambling. **Expected: PEGI 18 in Europe.** Answer the questionnaire truthfully, including simulated gambling, and accept the result.
- **Not verified:** other territories (ESRB, USK, ClassInd, Australia). Australia is reported to require at least R 18+ for simulated gambling since 2024, but classification.gov.au could not be read. This is another reason to limit territories (row 5).

## 3. Target audience

[Target audience and content](https://support.google.com/googleplay/android-developer/answer/9867159):
- If any target age group includes children, the Families requirements apply.
- For apps "only suitable or designed for an adult audience", "Restrict Minor Access" is available.

Proposal:
- Target age group **18+ only**.
- Do not join Designed for Families.
- Enable Restrict Minor Access if Play Console offers it for this app. It uses Google's age signals, so check its effect on reviewers and testers before enabling.

## 4. Polish law (gambling act)

Source: Ustawa z dnia 19 listopada 2009 r. o grach hazardowych, consolidated text [Dz.U. 2023 poz. 227](https://api.sejm.gov.pl/eli/acts/DU/2023/227/text.html). A newer consolidated text, Dz.U. 2025 poz. 595, exists. Its PDF was not parsed here, so art. 2 must be re-checked against it before submission.

| Provision | Text | Arcade Poker |
|---|---|---|
| art. 1 ust. 2 | "Grami hazardowymi są gry losowe, zakłady wzajemne, gry w karty, gry na automatach." | |
| art. 2 ust. 5a | "Grami w karty są gry black jack, poker i baccarat, **jeżeli są rozgrywane o nagrody pieniężne lub rzeczowe**." | No monetary or material prizes, so it is outside this definition |
| art. 2 ust. 1 | Games of chance "o wygrane pieniężne lub rzeczowe" | No prizes |
| art. 2 ust. 5 | Slot-machine games "organizowane w celach komercyjnych", **even without a prize**, if random | Not slot-style. The repo has no slot, wheel, scratch or loot mechanic (checked 2026-12-04). |
| art. 2 ust. 6 | On request, the Minister of Finance decides by decision whether a game is gambling | Optional route to legal certainty |

Risks to keep in mind:
- **Never** add slot-style, wheel or loot mechanics. Under ust. 5 they would be covered even without prizes once the app is commercial, and paid badges would make it commercial.
- Never give CH value: no transfer between players and no prizes. Otherwise a CH win could be argued to be a "wygrana rzeczowa".

## 5. EU and territories

European Commission ([online gambling](https://single-market-economy.ec.europa.eu/sectors/online-gambling_en)): "There is no sector-specific EU legislation in the field of gambling services. EU countries are autonomous in the way they organise their gambling services".

Proposal:
- v1 in **Poland only**. The Polish analysis is above and the store texts exist in PL and EN.
- Add other countries later, after a per-country check. In some countries social casino rules or loot-box rules go further than Poland's.
- Exclude Australia unless its rating is verified.

## 6. Monetization

- v1 baseline: free, with no paid in-app purchases (#1285 FR-010).
- CH are never sold. Selling chips would turn the app into a paid-currency social casino, with a different rating and higher legal risk. Keep it that way.
- Supporter badges (#1285): three non-random, permanent cosmetic items with no gameplay effect and no CH, XP or prizes. They must go through Play Billing; the [Payments policy](https://support.google.com/googleplay/android-developer/answer/9858738) requires it for in-app digital items.
- When badges ship:
  - update the IARC questionnaire (in-game purchases);
  - add Purchase history to Data safety;
  - update Terms and Privacy;
  - get a separate OWNER GO.

## 7. Ads and marketing

- The app shows no ads. Google's gambling-ads rules require, among other things, that the "App must not provide simulated gambling content". So gambling ads are out for us permanently.
- Store texts already state 18+, no real money, no prizes, and that social play does not imply real-money success. Keep them, and add no "win", "jackpot" or cash claims.

## OWNER decisions (D1–D4)

1. **Territories:** Poland only for v1 (recommended), or Poland plus a named list of countries.
2. **Target audience:** 18+ only and outside Families (recommended). Decide whether to turn on Restrict Minor Access.
3. **Monetization at public launch:** free, no paid content, CH never sold (recommended, matches #1285 FR-010).
4. **Legal certainty:** accept this analysis, or ask a lawyer or the Minister of Finance (art. 2 ust. 6) before launch.

## OWNER inputs needed (screenshots from Play Console)

- App content → **Content rating**: is the questionnaire done, and what ratings were given?
- App content → **Target audience and content**: current age groups.
- **Countries/regions** of the Production track: current selection.

## Follow-ups

- Next legal version: add an 18+ requirement to Terms (row 8). The Privacy nit from P04 can ride along.
- Before submission: re-check art. 2 against Dz.U. 2025 poz. 595, and re-read the Google policies, which change often.
