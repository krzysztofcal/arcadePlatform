# Testy pokera na Stage po B1–B4

22 grudnia 2026 sprawdziliśmy cztery scenariusze z testowymi CH na Stage w ramach #1634 i #1623. Commit Preview #1648 (`f0aa3f86`) miał identyczne drzewo plików jak `main` po scaleniu (`b1e2c048`). W drugiej próbie [wdrożenie WS Preview](https://github.com/krzysztofcal/arcadePlatform/actions/runs/51009408309) zmieniło SHA z `f0aa3f86` na `b1e2c048` w trakcie rozdania.

| Próba | Przebieg | Wynik |
| --- | --- | --- |
| Classic, 100 CH | 3 rozdania, 11 zapisanych akcji gracza | 6. miejsce, wypłaty 390 i 210 CH |
| Classic, 100 CH z restartem WS | 4 rozdania, 17 akcji gracza i 17 zgodnych potwierdzeń | Gra wróciła do tego samego rozdania w wersji 40. Zachowała kolej gracza, miejsca, stosy i pulę 180 żetonów. Wypłaty wyniosły 390 i 210 CH. |
| Cash, 500 CH | Po około 5 s bez sieci klient połączył się ponownie. Potwierdzono 5 akcji gracza. | Jedno pobranie 500 CH i jedna wypłata 460 CH. Wynik wyniósł −40 CH. Miejsce zostało zwolnione. |
| Special, 500 CH | 10 rozdań, 23 akcje gracza i 23 zgodne potwierdzenia | Gracz zajął 1. miejsce i otrzymał 1 950 CH. Boty wniosły 2 500 CH, odzyskały 1 050 CH. Bankroll zmniejszył się o 1 450 CH. |

W każdym z trzech turniejów wystartował jeden gracz testowy i pięć botów. Księga wykazała po sześć wpisowych i dwie wypłaty. Wszystkie transakcje turniejowe się bilansowały. Po zamknięciu każdego stołu saldo escrow wynosiło 0 CH zarówno dla stołu, jak i dla turnieju.

## Zakres potwierdzenia

W turnieju Special botom wystarczyło środków, więc nie sprawdziliśmy automatycznego zasilenia. Sprawdzenie trwałego usunięcia konta podczas rozdania wymaga osobnego okna na Stage i nie wchodzi w zakres tych czterech wyników.
