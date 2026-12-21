# #1623 · Kiedy WS może uznać rozdanie za zamknięte

**Propozycja do decyzji OWNERa, 21 grudnia 2026.** [Zgłoszenie #1623](https://github.com/krzysztofcal/arcadePlatform/issues/1623) · [Plan wykonania](../plans/2026-12-21-1623-poker-table.md) · [Badana wersja main po #1632](https://github.com/krzysztofcal/arcadePlatform/tree/b49ba40b113397d1cd9cb6b7a88584b97d01542c).

**Rekomendacja B.** Najpierw zabezpieczyć zapis eliminacji przy każdym zakończeniu rozdania turniejowego. Potem korzystać z tych samych warunków przy wznowieniu gry i z jednego opisu pól przy usuwaniu danych. Wystarczą istniejące transakcje, wersje stanu i kolejka WS. Nie przewiduję migracji, zmiany zasad, nagród, klienta ani formatu komunikatów.

## Skąd brały się kolejne usterki

W [#797](../../../specs/797-sit-and-go/spec.md) przy ciemnych 300/600 mała ciemna za ostatnie 150 nie mogła wykonać ruchu. Po naprawie tej ścieżki dopiero zamknięcie stołu ujawniło odwołania do gracza w wyniku. Usuwanie konta słusznie zatrzymało się na nieznanej strukturze. Oba przypadki mają już poprawki i testy. W #1616 starsza funkcja obsługi timeoutu próbowała rozpocząć następne rozdanie przed przyznaniem puli. Aktywny silnik WS ma własną ścieżkę rozliczenia.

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

## Reguły wariantu B

```mermaid
flowchart TD
    A["WS odtwarza rozdanie"] --> B{"Czy pozostaje decyzja?"}
    B -->|Tak| C["Legalny ruch lub timeout"]
    B -->|Nie, potwierdzony all-in| D["WS kończy rozdanie bez ruchu"]
    B -->|Brak dowodu| X["Wstrzymaj i odczytaj ponownie"]
    C -->|Rozdanie zakończone| E["Jedna transakcja stanu, audytu, miejsc i odpowiedzi ACT"]
    D --> E
    E -->|Kolejna ręka| A
    E -->|Ustalono wynik| F["FINISHING → wypłata → FINISHED"]
    F --> G["Osobny przebieg sweep zamyka stół"]
    G --> H["Kontrola zobowiązań → BURN lub noBurn → oczyszczenie → Auth"]
```

1. **Ruch.** `INIT` obsługuje start. W aktywnej fazie tylko uprawniony gracz otrzymuje termin. Automatyczne dokończenie tylko dla potwierdzonego przypadku z `needsBlindRunout`. Przy 150/8850 pula 750 obejmuje 300 do podziału i 450 zwrotu. Przy 300/8700 to 600 i 300. Przy 450/8550 gracz wciąż wybiera. `SHOWDOWN` wymaga weryfikacji rozliczenia. Brak ruchu lub brak kart sam w sobie nie upoważnia do rozdania od nowa.
2. **Stan i wynik.** `SETTLED` oznacza rozliczenie żetonów jednej ręki. Dla turnieju wymagane są jednocześnie zgodny audyt, miejsca wyeliminowanych i, jeśli rozstrzygnięto turniej, niezmienny wynik. Wypłata CH następuje w kolejnej transakcji. Limit czasu rozstrzyga wyłącznie między rękami przez `finishByTimeLimit` z kompletnymi stosami. Start kolejnej ręki i decyzja o zakończeniu wymagają tej samej blokady terminu i ponownej kontroli stanu. Upływ limitu nie zwalnia z potwierdzenia rozliczenia poprzedniej ręki.
3. **Zamknięcie.** W `ws-server/poker/runtime/tournament-runtime.mjs` wyłącznie `sweep` inicjuje `closeTable` dla zakończonego lub anulowanego turnieju ze stołem. Bez ponownego oczekiwania na tę samą kolejkę. Stan końcowy wymaga `CLOSED`, `HAND_DONE`, pustego `handId`, pustych stosów i wkładów, zerowej puli (`pot` i `potTotal`), nieaktywnych miejsc z zerem i znacznika `table_closed_at`. Pula CH należy do `POKER_TOURNAMENT:<id>`. `POKER_TABLE:<id>` dla turnieju pozostaje puste. W cash saldo stołu nadal pokrywa stosy i nierozliczone wkłady.
4. **Usuwanie konta.** Zachowujemy [#1117](../../../specs/1117-account-self-deletion/spec.md) oraz fazy `preparing → poker → burn → cleanup → auth → completed` z `shared/account-deletion.mjs`. Przed startem następuje zwrot. W trakcie turnieju gracz pozostaje do rozliczenia, a po oznaczeniu `account_deleted` nagroda trafia do banku botów. Cash stosuje istniejące Leave. Auth jest ostatnim skutkiem zewnętrznym. Dopiero potwierdzenie pozwala zapisać `COMPLETED`.

## Własność pól i zasady usuwania

| Dane | Kto zapisuje i do czego służą | Postępowanie przy usuwaniu |
|---|---|---|
| `seats[].userId`, `handSeats[].userId`, `turnUserId`, `stacks`, `pendingDetachByUserId` | Silnik, menedżer stołu i operacje miejsc. Udział, prawo do ruchu i roszczenie do żetonów. | Aktywna ręka z udziałem gracza, stos lub oczekujące odłączenie blokują usunięcie. Po zwolnieniu usuń wyłącznie jego znane wpisy i nieaktywne miejsce. |
| Mapy z `PRIVACY_MAPS`, w tym `handStartStacksByUserId`, `contributionsByUserId`, `inactivityEjectionByUserId` | Silnik i obsługa bezczynności. Potrzebne do odtworzenia i obliczeń. | Waliduj typ wartości zanim usuniesz klucz. Obce lub nieopisane odwołanie zatrzymuje zmianę. |
| `deck`, `holeCardsByUserId`, `handSeed` | Silnik oraz `sanitizePersistedState`. Talia i karty prywatne pozostają poza JSON-em stołu. Odtworzenie korzysta z istniejącego mechanizmu rekonstrukcji. | Bez kart i ziarna w diagnostyce. Osobna tabela kart zachowuje dotychczasowe zasady dostępu i retencji. |
| `showdown.handsByUserId`, `winners`, `potsAwarded[].{eligibleUserIds,winners,returnUserId}` | Silnik rozliczenia. Kopia do pokazania wyniku. | Wyłącznie dla zamkniętego turnieju w stanie końcowym. Sprawdź strukturę ręki i list, usuń jeden identyfikator, pozostaw kwoty, kolejność i innych graczy. |
| `handSettlement.payouts`, `poker_actions.HAND_SETTLED`, wynik według `participant_id`, dowody księgi | Zapis WS, turniej i księga. Dowód rozliczenia. | Sprawdź każdą kwotę i jednoznaczność kluczy niezależnie od wielkości liter UUID. Przed usunięciem udziału z końcowej kopii wypłat zachowaj oryginał `handSettlement` w `progress.pokerPrivacyFinancialReceipts[tableId]` w tej samej transakcji. Nie zmieniaj audytu, wyniku ani dowodów księgi. |
| Pozostałe odwołania, również starsze pola, np. `lastAggressorUserId`, `lastActionRequestIdByUserId` | Starsze zapisy lub nowe wersje. | Bez jawnej reguły zablokuj usunięcie zawierające UUID. Nigdy nie zastępuj tekstu w całym JSON-ie. |

Dla cash podczas gry innych osób zachować dotychczasowe zwolnienie właściciela bez roszczeń. W Single Player wymagane jest zamknięcie przed utratą właściciela. Wpisy w `poker_tournament_entries` zachowują `participant_id` i historię wyniku. Powiązanie `user_id` z Auth wygasza istniejący klucz obcy `ON DELETE SET NULL`.

**Granica gwarancji.** Test wykryje nieopisane pole w wygenerowanych stanach i utrwalonych przykładach. Nie dowodzi pokrycia niewykonanej gałęzi kodu. Dlatego sprawdzenie struktury przed usunięciem oraz końcowa kontrola odwołań pozostają niezależne. Nie rozwiązujemy incydentów historycznych automatycznym przepisywaniem danych.

**Kontrola konstytucji.** WS nadal rozstrzyga grę. SQL utrwala stan i dowody. Brak nowych usług, zależności, zmian w interfejsie i uprawnień do wdrażania. [Plan](../plans/2026-12-21-1623-poker-table.md) określa testy i oddzielne zgody operacyjne.
