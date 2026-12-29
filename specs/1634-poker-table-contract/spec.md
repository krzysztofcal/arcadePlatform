# Feature Specification · Bezpieczne wznowienie i rozliczenie gry

**Feature Branch** `docs/1623-table-contract` · **Created** 2026-12-21 · **Status** OWNER zatwierdził kierunek B z przygotowaniem pod C.

**Input** [#1623](https://github.com/krzysztofcal/arcadePlatform/issues/1623) · [Realizacja #1634](https://github.com/krzysztofcal/arcadePlatform/issues/1634) · [Plan](plan.md) · [Zadania](tasks.md)

## User Scenarios & Testing

### User Story 1 — Wiarygodny wynik rozdania (P1)

Gracz, który przegrał ostatnie żetony, chce widzieć właściwe miejsce również po zerwaniu połączenia. Od tego zależy wypłata.

**Próba niezależna.** Przerwać zapis tuż przed ustaleniem miejsc, a następnie zgubić odpowiedź po skutecznym ponowieniu.

1. Gdy nie da się potwierdzić miejsc, system nie potwierdza sukcesu, nie rozpoczyna nowej ręki i wstrzymuje wypłatę.
2. Po skutecznym zapisie gracz ponawia ten sam ruch i otrzymuje ten sam wynik. Inna treść pod tym samym numerem żądania zostaje odrzucona.

### User Story 2 — Powrót do tej samej ręki (P1)

Gracz wraca po przerwie. Zależy mu na zachowaniu decyzji i wkładu, nawet przy zapisie sprzed poprawki.

**Próba niezależna.** Porównać przerwane i nieprzerwane rozdanie przy ciemnych 300/600.

1. Przy stosach 150/8850 lub 300/8700 gracz na małej ciemnej wpłaca wszystkie żetony. Drugi gracz nie ma już decyzji. Rozdanie kończy się raz bez kary za bezczynność.
2. Przy stosach 450/8550 gracz na małej ciemnej zachowuje swój ruch i termin. Obserwator nadal nie widzi prywatnych kart.

### User Story 3 — Bezpieczne usunięcie danych (P1)

Osoba opuszczająca serwis chce usunąć konto bez naruszania rozliczeń ani danych pozostałych graczy.

**Próba niezależna.** Zacząć od zamkniętego stołu z remisem, pulą boczną lub zwrotem nadwyżki.

1. Przy rozpoznanych danych z kopii wyniku znika wyłącznie udział usuwanej osoby. Oryginał potwierdzenia rozliczenia pozostaje chroniony.
2. Nieznane odwołanie, także schowane we wpisie przeznaczonym do usunięcia, zatrzymuje zmianę. Operator poznaje przyczynę bez poznania tożsamości i kart.

### User Story 4 — Zakończenie wniosku mimo awarii (P1)

Gracz składa wniosek w trakcie turnieju. Serwis musi dokończyć zobowiązania przed usunięciem konta.

**Próba niezależna.** Przejść od rejestracji do końca na danych syntetycznych oraz powtórzyć późniejsze etapy z osobnych zapisów.

1. Gdy wniosek wyprzedzi start, wpisowe wraca raz. Gdy wygrywa start, uczestnik pozostaje do rozliczenia zgodnie z regułami turnieju.
2. Po przerwie następuje wyłącznie brakujący krok. Potwierdzone usunięcie tożsamości jest ostatnią operacją zewnętrzną.

### Edge Cases

Rozstrzygnąć również upływ limitu w pobliżu eliminacji, odpadnięcie ostatniego człowieka, start równoczesny z ustaleniem wyniku, brak dowodu w starym zapisie i dwa wnioski przy jednym stole.

## Requirements

### Functional Requirements

- **FR-001** Wynik ręki, dowód rozliczenia, miejsca i potwierdzenie ruchu muszą być spójne. Ponowienie nie może tworzyć drugiego skutku.
- **FR-002** Przy sprzecznym wyniku zatrzymać kolejne efekty i zachować dowody. Limit czasu wolno stosować wyłącznie między rękami.
- **FR-003** Zachować tożsamość rozdania, decyzje, kolejność i żetony po przerwie, również dla starszych zapisów oraz gry cash.
- **FR-004** Nowe pole z danymi uczestnika bez opisanej obsługi musi zostać wykryte w testach. Nieznane odwołanie w czyszczonym stanie zatrzymuje usuwanie.
- **FR-005** Rozróżnić oczekiwanie na grę, konflikt, niespójność i niedostępność bez umieszczania w diagnostyce danych osób, kart ani surowej treści błędów.
- **FR-006** Każde wpisowe, zwrot, nagrodę i wycofanie salda rozliczyć co najwyżej raz, zgodnie z należnością. Zamknąć stół i zakończyć usunięcie w wymaganej kolejności.
- **FR-007** Przy identycznym zapisie, rozdaniu, decyzji, regułach i czasie uzyskać ten sam wynik bez ponownego pobrania ciemnych ani skutków finansowych.

### Key Entities

Rozdanie należy do stołu. Miejsca i nagrody dotyczą uczestników turnieju. Wniosek o usunięcie dotyczy jednej osoby. Dowody rozliczenia i kopia wyniku dla graczy mają osobne przeznaczenie opisane w [modelu danych](data-model.md).

## Success Criteria

### Measurable Outcomes

- **SC-01** We wszystkich 12 próbach zapisu z [analizy](research.md#próba-awarii-zapisu) występuje zero częściowych zatwierdzeń i zero fałszywych sukcesów.
- **SC-02** Dla każdego ustalonego przypadku po restarcie decyzja albo rozliczenie są identyczne z przebiegiem ciągłym. Brak podwójnych ciemnych i fałszywych kar.
- **SC-03** Każdy celowo wprowadzony nieopisany identyfikator zatrzymuje próbę. Dane innych osób i dowody finansowe pozostają niezmienione. W diagnostyce nie ma danych kontrolnych.
- **SC-04** Po zakończeniu pełnej próby każde utworzone konto powiernicze ma saldo 0, suma stron każdej transakcji wynosi 0 i wniosek jest zakończony. Ponowienie nie zmienia tych wyników.

## Assumptions

Obowiązują bieżące zasady, stawki, retencja i zgodność z dotychczasowymi klientami. Deterministyczne próby korzystają z danych syntetycznych. Dla odbioru FR-001 i FR-006 wymagany jest jeden dodatkowy krok w zadaniu `ws-persistence-integration` w `.github/workflows/tests.yml` uruchamiający `ws-server/poker/persistence/tournament-lifecycle.integration.test.mjs` na osobnej, pustej bazie testowej. Zasady odbioru zmian WS opisuje [plan](plan.md). Odtwarzanie całej historii, powtórki dla widzów i naprawy danych historycznych są poza zakresem.
