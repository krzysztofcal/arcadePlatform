# Kiedy WS może uznać rozdanie za zamknięte

**Decyzja OWNERa — wariant B z przygotowaniem pod C, 21 grudnia 2026.** [Zgłoszenie #1623](https://github.com/krzysztofcal/arcadePlatform/issues/1623) · [Plan wykonania](plan.md) · [Badana wersja main po #1632](https://github.com/krzysztofcal/arcadePlatform/tree/b49ba40b113397d1cd9cb6b7a88584b97d01542c).

**Wybrano B.** Najpierw zabezpieczyć zapis eliminacji przy każdym zakończeniu rozdania turniejowego. Potem korzystać z tych samych warunków przy wznowieniu gry i z jednego opisu pól przy usuwaniu danych. Wystarczą istniejące transakcje, wersje stanu i kolejka WS. Nie przewiduję migracji, zmiany zasad, nagród, klienta ani formatu komunikatów.

## Skąd brały się kolejne usterki

W [#797](../797-sit-and-go/spec.md) przy ciemnych 300/600 mała ciemna za ostatnie 150 nie mogła wykonać ruchu. Po naprawie tej ścieżki dopiero zamknięcie stołu ujawniło odwołania do gracza w wyniku. Usuwanie konta słusznie zatrzymało się na nieznanej strukturze. Oba przypadki mają już poprawki i testy. W #1616 starsza funkcja obsługi timeoutu próbowała rozpocząć następne rozdanie przed przyznaniem puli. Aktywny silnik WS ma własną ścieżkę rozliczenia.

Wspólna przyczyna to różne kryteria sukcesu w kolejnych modułach. Prawidłowa suma żetonów w silniku nie dowodzi zapisu miejsca w turnieju. Sam wpis audytowy nie dowodzi wypłaty CH. Status zamkniętego stołu nie dowodzi, że można usunąć dane gracza.

## Co sprawdziłem na main

| Granica | Jak działa dziś | Co pozostaje do udowodnienia |
|---|---|---|
| Ruch i restart | `ws-server/poker/shared/poker-action-reducer.mjs` udostępnia `needsBlindRunout` i `runOutBlinds`. Korzystają z nich silnik, odtworzenie i menedżer stołu. | Stare i nowe zapisy prowadzą do tej samej decyzji po przejściu przez prawdziwy zapis i odczyt. |
| Zapis | `ws-server/poker/persistence/persisted-state-writer.mjs` w `writeViaDb` sprawdza wersję i wywołuje `maybeWriteSettlementAudit`. Nowy wpis `HAND_SETTLED` uruchamia zapis eliminacji. | Przy zwykłym ruchu wyjątek JS może zostać przechwycony. Powtórzenie przy równym stanie ma osobny blok obsługi błędów. Konflikt unikalności omija zapis eliminacji. |
| Wynik i wypłata | `netlify/functions/_shared/poker-tournaments.mjs` ustala miejsca w `recordTournamentSettledHand`, a `payoutTournament` rozlicza utrwalony wynik osobno. `markTournamentTableClosed` kopiuje poprzedni stan i zeruje wybrane pola. | Brak zawodnika w audycie nie może zamienić jego stosu w domyślne zero. Brak potwierdzenia nie może dopuścić następnej ręki ani wcześniejszej wypłaty. |
| Usunięcie | `ws-server/poker/runtime/account-deletion.mjs` łączy listę `PRIVACY_MAPS`, specjalne reguły dla `showdown`, kontrolę salda, porównanie wersji i treści oraz ponowny odczyt. | Trzeba wykryć także obcy identyfikator schowany w usuwanej wartości mapy lub całym obiekcie miejsca. Samo szukanie UUID po usunięciu obiektu tego nie wykryje. |

### Próba awarii zapisu

W odizolowanym PostgreSQL 17 bez TCP sprawdziłem działanie `createPersistedStateWriter.writeMutation`, silnika WS i sterownika postgres.js. Lokalna baza zawierała minimalne tabele stanu, audytu, żądań i pomocnicze. Funkcję zapisu eliminacji zastąpiłem kontrolowanym wywołaniem, które zapisuje znacznik, zwraca `null` albo rzuca błąd. Bez połączeń z usługami i księgą CH. Powtórzenie z ustawieniem WS `prepare: false` i odczytem przez drugie połączenie dało te same wyniki we wszystkich 12 próbach. Próba pokazuje zachowanie transakcji po błędzie. Częstość takich zdarzeń u graczy pozostaje nieznana.

Początek każdej próby to wersja 398, bez audytu. Dla ACT gracz z 450 po małej ciemnej 300 dopłaca ostatnie 150 i odpada. Dla timeoutu silnik liczy FOLD. W kolumnach podano wersję po ponownym odczycie. Znacznik oznacza wyłącznie potwierdzenie wykonania funkcji, także przy rozdaniu bez eliminacji.

| Zachowanie funkcji | All-in na ciemnej | ACT z trwałym żądaniem | Timeout |
|---|---|---|---|
| Potwierdzony zapis | 399, audyt i znacznik | 399, audyt, znacznik i odpowiedź | 399, audyt i znacznik |
| Wyjątek JS przed zapisem | 398, wycofanie | **399, audyt i odpowiedź bez znacznika** | **399, audyt bez znacznika** |
| Błąd SQL | 398, wycofanie | 398, wycofanie | 398, wycofanie |
| Zwrot `null` | **399, sam audyt** | **399, audyt i odpowiedź bez znacznika** | **399, sam audyt** |

W pięciu z 12 wymuszonych scenariuszy zatwierdzono zapis bez potwierdzenia eliminacji. Dla ACT ponowienie identycznego żądania zwróciło `durable_replay` również przy brakującym znaczniku. Realny `recordTournamentSettledHand` może zwrócić `null` przy braku turnieju w stanie `RUNNING`. Nie wykazano utraty środków na Stage ani Production. Próba nie odtwarzała awarii z danymi użytkownika.

**Dlaczego istniejące testy tego nie wykluczają.** Przeszło 12 wybranych testów ciemnych i audytu. `table-manager.behavior.test.mjs` sprawdza wycofanie przy ciemnych z podstawionym SQL. Test turniejowy w `tests/account-deletion.e2e.test.mjs` używa prawdziwego wyniku silnika, lecz wpisuje stan bezpośrednio, zaczyna od `FINISHED` i wywołuje audyt osobno. `tests/_setup/poker-tournament-fixture.mjs` domyślnie zastępuje księgę przez `ledger_log`. Każdy z tych testów ma wartość. Brakuje jednej próby przechodzącej przez wszystkie trzy granice.

## Warianty

| Wariant | Wykrywa zmianę formatu | Chroni podczas awarii | Zgodność i koszt |
|---|---|---|---|
| A. Dodać scenariusz całościowy, naprawiać każdy przypadek lokalnie | Tylko pola występujące w scenariuszu | Zależy od miejsca wywołania. Nowe wejście może znów ominąć obowiązkowy zapis. | Najmniejszy koszt początkowy, nadal kilka wykładni tego samego wyniku. |
| **B. Wspólne reguły w obecnych modułach i testy na granicach** | Test sprawdza kształt i znaczenie pól, łącznie z zawartością usuwanych obiektów. | Jedna decyzja o zatwierdzeniu wyniku, jawne odtworzenie po konflikcie i blokada niepewnej operacji. | Etapami. Bez zmiany zapisu na dysku. Wymaga utrzymywania opisu pól razem z kodem. |
| C. Nowy wersjonowany format z oddzielnym dziennikiem zdarzeń i odtwarzaniem projekcji | Wymaga jawnego formatu każdego zdarzenia. | Pozwala odtwarzać historię, nadal trzeba zagwarantować wspólną transakcję i ochronę danych. | Migracja, podwójny odczyt i dodatkowe kopie danych graczy. Rozważyć dopiero przy osobnym wymaganiu odtwarzania całej historii. |

**Decyzja o granicy B.** Przygotować powtarzalne obliczenia bez dodatkowego zapisu. Kryterium odbioru to identyczny wynik z tych samych danych, opisany w [kontrakcie](contracts/settlement.md). Odraczamy przechowywanie historii zdarzeń. Wymagałoby to osobnego sprawdzenia wszystkich ścieżek zapisu, migracji i zasad retencji.
