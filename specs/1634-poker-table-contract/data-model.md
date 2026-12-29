# Stół, uczestnicy i rozliczenia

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
4. **Usuwanie konta.** Zachowujemy [#1117](../1117-account-self-deletion/spec.md) oraz fazy `preparing → poker → burn → cleanup → auth → completed` z `shared/account-deletion.mjs`. Przed startem następuje zwrot. W trakcie turnieju gracz pozostaje do rozliczenia, a po oznaczeniu `account_deleted` nagroda trafia do banku botów. Cash stosuje istniejące Leave. Auth jest ostatnim skutkiem zewnętrznym. Dopiero potwierdzenie pozwala zapisać `COMPLETED`.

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

**Kontrola konstytucji.** WS nadal rozstrzyga grę. SQL utrwala stan i dowody. Brak nowych usług, zależności, zmian w interfejsie i uprawnień do wdrażania. [Plan](plan.md) określa testy i oddzielne zgody operacyjne.
