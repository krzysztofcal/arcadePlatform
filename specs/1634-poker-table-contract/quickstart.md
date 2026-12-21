# Weryfikacja etapów B1–B4

## Przygotowanie

W nowym katalogu wykonawcy ustawić lokalnie `SPECIFY_FEATURE_DIRECTORY=specs/1634-poker-table-contract`. Lokalny wskaźnik Spec Kit nie jest wersjonowany. Z katalogu głównego uruchomić `.specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks`. Wybrać tylko zadania swojego etapu z [listy](tasks.md). Przed pracochłonnym zadaniem wykonać `node scripts/ops/agent-workdir-preflight.mjs --check`.

Poniższe testy dotyczą przyszłych zmian kodu. Lokalne polecenie z opcją `--test-timeout` zakłada Node.js 22.23 lub nowszą zgodną wersję. W CI użyć istniejącego zadania `ws-persistence-integration` z `.github/workflows/tests.yml` i jego przygotowania zależności (`npm ci`, `npm ci --prefix ws-server --omit=dev`). Nowy krok z B1 uruchomi `node --test ws-server/poker/persistence/tournament-lifecycle.integration.test.mjs` na oddzielnej pustej bazie jednorazowego PostgreSQL. `TEST_DB_URL` ma wskazywać wyłącznie tę bazę. Nigdy nie używać adresów aplikacji ani bazy pozostałych testów. W CI brak bazy lub pominięcie prób oznacza błąd. Po próbie posprzątać tylko własne dane.

Na wspólnym VPS uruchamiać testy kolejno w zadaniach z limitami pamięci, CPU i czasu. Zestaw PGlite turniejów uruchamiać wyłącznie przez `npm run test:poker-tournaments`. Wymagające próby PostgreSQL pozostawić w izolowanym CI.

## Pięć przypadków do szczególnej kontroli

1. Błąd JS po wstawieniu audytu, a przed miejscami. Ponowienie ACT nie może potwierdzić niezatwierdzonego wyniku (B1).
2. Utrata odpowiedzi po zatwierdzeniu. Powtórzenie nie tworzy drugiego skutku. Stary audyt bez miejsc wymaga zatrzymania (B1).
3. Zapis sprzed poprawki ma zegar gracza już all-in. Po restarcie brak fałszywego timeoutu i brak pominięcia prawdziwej decyzji (B2).
4. Nowe pole zawiera identyfikator innej osoby wewnątrz usuwanego wpisu. Kontrola musi zadziałać przed usunięciem (B3).
5. Awaria po wypłacie, oczyszczeniu SQL lub usunięciu w Auth. Ponowienie kończy brakujący krok, zachowuje saldo i nie wznawia starej wersji stołu (B4).

## Weryfikacja i zatrzymanie prac

| Kiedy | Polecenie lub kontrola | Warunek przejścia |
|---|---|---|
| B1–B2 | `node --test --test-concurrency=1 --test-timeout=15000 ws-server/poker/persistence/persisted-state-writer.behavior.test.mjs ws-server/poker/table/table-manager.behavior.test.mjs ws-server/poker/bootstrap/persisted-bootstrap-adapter.behavior.test.mjs ws-server/poker/handlers/turn-timeout.behavior.test.mjs` | Nowy i stary stan dają ten sam legalny ruch albo ten sam wynik. Brak podwójnego zapisu. |
| B3–B4 | `node --test --test-concurrency=1 tests/account-deletion.behavior.test.mjs tests/account-deletion.e2e.test.mjs` w ograniczonym zadaniu CI oraz `node --test tests/poker-tournaments-runtime.behavior.test.mjs` | Oddzielne regresje usuwania, odzyskania pamięci po błędzie, zamknięcia i ponowienia przechodzą. |
| Każdy etap | `npm run test:poker-tournaments`, test PostgreSQL z B1 i pełne CI dla zmienionych obszarów | Rozliczenia, odtworzenie i cash przechodzą. Każdy z pięciu przypadków ma test w swoim PR. |
| Przed oznaczeniem zmian WS jako gotowych | Po osobnym GO użyć `WS Preview Deploy` z main dla pełnego SHA aplikacji. Sprawdzić metadane po restarcie, oba `/healthz` i połączenie odpowiedniego Netlify Deploy Preview z WS Preview. | Zielone CI nie zastępuje testu integracji. Brak potwierdzenia pozostawia PR w Draft. |

Przy niespójności zatrzymać kolejne efekty dla danego stołu lub wniosku i zachować dowody. Nie poprawiać starych sald, miejsc ani potwierdzeń w ramach tego planu. Bez zmian formatu można zatrzymać serię po każdym PR. Ewentualny powrót do poprzedniego WS wymaga oddzielnej zgody i zwykłej procedury wydania. Najpierw zabezpieczyć nierozstrzygnięte operacje i wykluczyć powrót do znanej luki.

Operacje CH, JOIN, kontrolowany restart podczas gry, jednorazowe konto i jego rzeczywiste usunięcie na Stage oraz każdy krok Production wymagają odrębnych zgód OWNERa. Zgodę na testy ze sztucznymi danymi odróżniać od zgody na działanie na usługach. Bez ręcznych zmian w księdze i bez samodzielnego merge.
