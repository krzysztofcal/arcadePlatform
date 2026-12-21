# Kontrakt rozliczenia i ponowienia

Zakres [B1–B4](../plan.md). Zachować bieżące odpowiedzi WS, identyfikatory, schemat SQL i jedną ścieżkę rozstrzygania gry. Kontrakt opisuje warunki działania istniejących funkcji.

## Jak przygotować B na ewentualne C

1. **Dane wejściowe.** Na granicy rozdania rozpoznać stół, bieżącą wersję i rękę. Do ustalania wyniku użyć potwierdzonych uczestników, stosów, reguł i czasu decyzji. Przy odtworzeniu korzystać z oryginalnego rozdania. Nie losować ponownie, nie zastępować braków zerem, nie przekazywać kart do logów.
2. **Obliczenia.** Korzystać z `needsBlindRunout` w `ws-server/poker/shared/poker-action-reducer.mjs`, `placesForBusts` i `placesByChips` w `shared/poker-domain/tournament.mjs`. Obliczenie oczekiwanych eliminacji, miejsc i końca turnieju wydzielić z `recordTournamentSettledHand` tylko w zakresie wspólnym z kontrolą ponowień. Dane odczytuje wywołujący. Samo porównanie wyniku nie może pisać do bazy, pobierać czasu ani publikować zdarzeń.
3. **Zapis.** W `writeViaDb` jedna transakcja obejmuje wymaganą zmianę wersji, stan, audyt, miejsca i ewentualny wynik turnieju oraz trwałą odpowiedź ACT. Publikacja po potwierdzeniu. Odrębne operacje wypłaty, zamknięcia i usuwania konta pozostają ponawialne.
4. **Sprawdzenie.** Na stałych danych porównać wynik bez przerwy i po odtworzeniu. W obu przypadkach te same decyzje, kwoty, miejsca, podziały i liczba skutków. Porównanie pomija wyłącznie techniczny czas wykonania. Termin gracza, moment decyzji i limit są istotne. Test powtórzyć dla zmienionej wersji lub brakującego uczestnika, oczekując odmowy.

Dzięki temu późniejsze C mogłoby użyć tych samych reguł. B nie gwarantuje rekonstrukcji pełnej historii. Bez magazynu zdarzeń, podwójnego zapisu i dodatkowych kopii danych.

## Co można potwierdzić

| Przypadek | Dowód | Dopuszczalny skutek |
|---|---|---|
| Ruch ACT | Istniejące powiązanie żądania z graczem, stołem, rodzajem i skrótem treści | Ta sama treść pozwala zwrócić istniejącą odpowiedź. Konflikt odrzucić. Historyczna odpowiedź nie potwierdza bieżącego stanu. |
| Automatyczne rozliczenie | Wersja, `table_id`, `hand_id`, poprawny audyt i komplet skutków właściwych dla tej ręki | Jedno rozliczenie. Przy ponowieniu wyłącznie potwierdzenie zgodności. |
| Koniec turnieju | Decyzja WS pod blokadą terminu, potwierdzony stan i wynik | `FINISHING` pozwala na zweryfikowaną wypłatę. Dla `FINISHED` zachować wczesne `alreadyPaid` również po zamknięciu stołu. |
| Usunięcie | Stan terminalny tam, gdzie jest wymagany, dowody rozliczenia oraz ważna dzierżawa | Oczyścić tylko dopuszczalne dane zgodnie z [modelem](../data-model.md). Tożsamość usunąć na końcu. |

## Dowody wymagane w B4

| Operacja | Klucz w istniejącym rejestrze | Wynik po ponowieniu |
|---|---|---|
| Wpisowe | `tournament-entry:<entryId>` lub `tournament-entry:<tournamentId>:bot:<seatNo>` | Jeden wpis na opłacone miejsce |
| Zwrot | `tournament-refund:<entryId>` | Jeden dla zwróconego miejsca, zero dla aktywnego gracza po starcie |
| Nagroda | `tournament-prize:<tournamentId>:<participantId>` | Jeden dla każdej dodatniej nagrody, zero dla miejsca bez nagrody |
| Zamknięcie portfela | `account-delete:<requestId>:burn:v1` | Jeden BURN przy dodatnim saldzie albo `noBurn` i zero transakcji przy pustym portfelu |

Dla każdego klucza porównać odbiorcę, kwotę, identyfikator transakcji oraz zapisane strony obciążenia i uznania. Inna treść pod tym samym kluczem powoduje odmowę. Suma pozycji każdej transakcji wynosi 0. Dla pełnego Classic bez remisu sprawdzić 6 × 100 = 390 + 210 CH. Żetony w grze (6 × 1500) liczyć osobno. Po wypłacie oba konta escrow istnieją i mają po 0 CH. W przypadku anulowania przed utworzeniem stołu wymagane jest tylko konto turnieju.
