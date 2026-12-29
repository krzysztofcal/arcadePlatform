# Implementation Plan · Poker, wariant B z przygotowaniem pod C

**Branch** `docs/1623-table-contract` · **Date** 2026-12-21 · **Input** [#1634](https://github.com/krzysztofcal/arcadePlatform/issues/1634) i [specyfikacja](spec.md)

## Summary

Najpierw B1, czyli gwarancja, że udany zapis ręki obejmuje także ustalenie miejsc. Po B1 można niezależnie wykonywać B2 i B3. B4 łączy wyniki. Każdy etap ma osobny PR. **Arcade Hub można rozwijać od początku**, o ile zakres omija wspólne mechanizmy stanu gry, rozliczeń i kont.

| PR | Odpowiedzialność | Zależy od | Aktywna praca AI | Szacowane dodane linie z testami |
|---|---|---|---:|---:|
| B1 · US1 | Rozliczenie, ponowienie i granica końca turnieju | Obecny stan po #1632 | 4–8 h | 1200–2200 |
| B2 · US2 | Odtworzenie tej samej ręki | B1 | 3–6 h | 700–1400 |
| B3 · US3 | Dane gracza, bezpieczna diagnostyka | B1 | 2–5 h | 600–1200 |
| B4 · US4 | Zamknięcie i pełna próba z księgą | B2 i B3 | 4–8 h | 1000–2000 |
| **Razem** | **Cztery odrębne odbiory** | | **13–27 h** | **3500–6800** |

Szacunki zawierają testy, poprawki i niezależne review. Osobno liczyć oczekiwanie na CI, akceptacje i środowiska. Po B1 skorygować widełki na podstawie rzeczywistej pracy. Zakończenie B1 daje samodzielną korzyść i pozwala zrobić przerwę.

## Technical Context

Serwer WS w Node.js, ESM, postgres.js, PostgreSQL, `node:test` i istniejące testy PGlite. Weryfikacja obejmuje stare zapisy, turnieje i zgodność cash. Oprogramowania WWW i APK oraz reguł gry nie zmieniamy.

**Przygotowanie pod C.** Rozdzielić obliczenie wyniku od zapisu i publikacji. Użyć bieżącej wersji stanu, kluczy żądań, dowodu rozliczenia i wstrzykiwanego czasu. Obie drogi weryfikacji korzystają z tych samych reguł i danych. [Kontrakt](contracts/settlement.md) wskazuje próbę porównawczą. Ewentualna historia zdarzeń wymaga osobnego projektu. Bez nowej tabeli, biblioteki, pustego interfejsu na przyszłość czy dodatkowego zapisu.

**Wydajność.** Przy rozliczeniu pobierać stan jednej wersji, jeden audyt i uczestników danego turnieju. Korzystać z istniejących odczytów i projekcji niezbędnych pól. Bez skanowania historii i dodatkowych zapytań o turniej przy każdym ruchu cash. W B1 porównać liczbę wywołań i bajtów przed i po dla startu, rozliczenia, ponowienia i wypłaty. Podać koszt dzienny jako sumę rozmiaru odpowiedzi razy liczba wywołań dziennie oraz założenia.

## Constitution Check

Przed projektem i po podziale zadań sprawdzono [konstytucję](../../.specify/memory/constitution.md). Przed uruchomieniem `$speckit-implement` ponownie sprawdzić zadania danego etapu.

- WS rozstrzyga grę. SQL utrwala stan i dowody. Brak dowodu lub niepewna tożsamość wstrzymuje operację.
- Wykorzystać istniejące moduły, bez zależności, migracji, zmian retencji, plików ignorowania, dodatkowego silnika i nowego protokołu.
- Wyłącznie deterministyczne testy logiki i transakcji. Jeden nowy test integracyjny jest uzasadniony brakiem wspólnego przebiegu, pozostałe zestawy rozszerzyć. W B1 dodać w `.github/workflows/tests.yml` krok dla testu `ws-server/poker/persistence/tournament-lifecycle.integration.test.mjs` w istniejącym zadaniu `ws-persistence-integration`.
- `klog` tylko z dozwolonym etapem i kodem. Każdy PR wymaga CI i niezależnego review ostatecznej zmiany według `REVIEW.md` bez P0/P1/P2. Obowiązują [oddzielne zgody i weryfikacja](quickstart.md). Merge należy do OWNERa.

## Project Structure

[Analiza](research.md) → [model danych](data-model.md) → [kontrakt](contracts/settlement.md) → [zadania](tasks.md) → [weryfikacja](quickstart.md). [Checklista](checklists/requirements.md) dotyczy jakości wymagań.

| Zakres | Pliki i punkty wejścia |
|---|---|
| B1 | `ws-server/poker/persistence/persisted-state-writer.mjs` i `writeViaDb`, `netlify/functions/_shared/poker-tournaments.mjs` i `recordTournamentSettledHand`, `ws-server/poker/runtime/tournament-runtime.mjs` i `handleSettled` |
| B2 | `ws-server/poker/bootstrap/persisted-bootstrap-adapter.mjs`, `ws-server/poker/table/table-manager.mjs`, `ws-server/server.mjs` i `createPersistedBootstrapLoader`, test integracyjny PostgreSQL |
| B3 | `ws-server/poker/runtime/account-deletion.mjs` i `projectDeletionPokerState`, `shared/account-deletion.mjs`, diagnostyka w modułach zapisu i turnieju, `tests/account-deletion.e2e.test.mjs` |
| B4 | `markTournamentTableClosed`, `closeTable`, test integracyjny z B1, `tests/_setup/poker-tournament-fixture.mjs` i `netlify/functions/_shared/chips-ledger.mjs` |

## Praca równoległa

1. Każdy wykonawca zgłasza zakres, gałąź, pliki i bazowy SHA. Używa osobnego zweryfikowanego katalogu roboczego zgodnie z `AGENTS.md`. Przy przekazaniu podaje ostatni SHA, testy, nierozwiązane problemy i następną czynność. Koordynator uzgadnia wspólne pliki i aktualizuje listę zadań, gdy gałęzie powstają równolegle.
2. **Od razu** można rozwijać interfejs Hubu w `index.html`, `css/portal.css` i `js/portal.js` przy obecnym kontrakcie. Uzgodnić edycje `js/i18n.js`, `js/home-sitgo.js` i zmian konta z innymi PR-ami. Przykładowo #1621 dotyka wejścia do kalendarza w Hubie, a #1603 zmienia tłumaczenia. Przed startem ponownie sprawdzić aktywne zmiany.
3. **Po B1** wykonawca B2 prowadzi odtworzenie i test PostgreSQL, wykonawca B3 prowadzi usuwanie i diagnostykę. Jeżeli obaj potrzebują tej samej funkcji lub zmieniają znaczenie kontraktu, uzgodnić jedną zmianę i dopiero potem dostosować drugi PR. Ponowić weryfikację ostatecznej wersji.
4. **Po B2 i B3** jedna osoba integruje B4 na świeżej podstawie. Planowanie #1619–#1620 może trwać wcześniej. Zmiany wspólnych rezerwacji i zwrotów najlepiej wykonać po B4.
5. Ciężkie testy i budowy na wspólnym VPS uruchamiać kolejno. Współdzielone WS Preview i zmiany Stage rezerwować dla jednego testowanego SHA naraz, odnotować PR, SHA i zakończenie okna. Pozostałe prace lokalne mogą trwać. Żadna rezerwacja nie zastępuje zgody OWNERa.
