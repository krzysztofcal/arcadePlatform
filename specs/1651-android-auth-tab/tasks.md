# Zadania #1651

## Przygotowanie

- [x] T001 Spisać granice i kanały w specs/1651-android-auth-tab/plan.md i contracts/auth-tab.md.

## US1 — Wynik

- [ ] T002 [P] [US1] Odtworzyć problem i podwójną próbę w tests/mobile-poker-security.test.mjs oraz tests/account-auth.contract.test.mjs.
- [ ] T003 [US1] Dodać odbiór wyniku oraz kontrolę kanału w mobile/poker/PokerAuthTabPlugin.java i configure-android.mjs.
- [ ] T004 [US1] Powiązać cykl próby z klientem w mobile/poker/runtime.js i js/auth/supabaseClient.js.

## US2 — Wybór i błędy

- [ ] T005 [P] [US2] Sprawdzić anulowanie, brak obsługi i ponowienie w tests/mobile-poker-security.test.mjs.
- [ ] T006 [US2] Dodać wybór Chrome i komunikaty w mobile/poker/runtime.js, js/account-page.js i js/i18n.js.

## US3 — Zgodność i odbiór

- [ ] T007 [US3] Zweryfikować granice dostawców i kanałów w tests/mobile-poker-{security,channel}.test.mjs oraz tests/account-auth.contract.test.mjs.
- [ ] T008 Uruchomić regresje i lokalne sprawdzenie interfejsu AndroidX według quickstart.md.
- [ ] T009 Po odrębnym GO wykonać odbiór na urządzeniu według quickstart.md.

T002 i T005 mogą powstać równolegle po T001. T003–T004 poprzedzają T006. T007–T008 zamykają lokalny zakres. Wynik niezależnego review zapisujemy przy PR.
