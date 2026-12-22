# #1651 — Powrót do Arcade Poker po logowaniu na Androidzie

**Status** Zatwierdzony wariant B, 2026-12-22. Powiązane #1300, #1645, #1646, #1140.

## User Scenarios & Testing

### US1 (P1) — Logowanie z ekranu Konto
Gracz w wydaniu Google Play wybiera GitHub. Po zatwierdzeniu wraca do aplikacji i widzi swoje konto. W 1.0.21 (22) przeglądarka mogła pokazać stronę powrotu, pozostawiając gracza bez sesji.

- Przy poprawnym wyniku aplikacja kończy jedną próbę logowania dokładnie raz.
- Drugi klik w trakcie, powtórzony wynik i spóźniona odpowiedź po anulowaniu nie tworzą kolejnej sesji.

### US2 (P1) — Brak obsługi lub przerwanie
Gracz z nieobsługiwaną przeglądarką domyślną może wybrać obsługiwaną do tej próby bez zmiany ustawień telefonu.

- Po anulowaniu gracz pozostaje na ekranie Konto i może spróbować ponownie.
- Przy braku odpowiedniej aplikacji lub błędzie weryfikacji gracz otrzymuje bezpieczny komunikat po polsku lub angielsku. Inne metody pozostają dostępne.

### US3 (P2) — Zgodność obecnych metod
Posiadacz konta może nadal używać Google, poczty i resetu hasła. WWW i testowy Stage zachowują własne ścieżki. Facebook pozostaje niedostępny do osobnej decyzji w #1646.

### Edge cases
Zmiana dostępności przeglądarki, utrata procesu, brak sesji w odpowiedzi, fałszywy adres, podwójny kod, błąd dostawcy i wylogowanie podczas próby. Przerwaną próbę można rozpocząć od nowa.

## Requirements

- FR-001 Zamykać logowanie w aplikacji dla obsługiwanej przeglądarki i zweryfikowanego adresu powrotnego.
- FR-002 Dopuścić wyłącznie oczekiwany kanał, dostawcę i pojedynczy wynik aktywnej próby.
- FR-003 Zapewnić świadomy wybór alternatywy i drogę wyjścia przy każdym błędzie.
- FR-004 Nie umieszczać adresów logowania, kodów autoryzacji, danych gracza ani tokenów w komunikatach i diagnostyce. Przy błędzie Auth Tab można pokazać lokalnie wyłącznie stałe oznaczenie etapu i sposobu wyboru przeglądarki opisane w [instrukcji weryfikacji](quickstart.md).
- FR-005 Zachować oddzielne kanały oraz reguły dostępności dostawców. Umożliwić ponowne użycie obsługi powrotu w #1646.

## Key Entities

Próba logowania należy do jednej instancji aplikacji i kończy się powodzeniem, anulowaniem lub błędem. Przeglądarka do jednej próby nie zmienia ustawień systemu.

## Success Criteria

- SC-001 Jedna poprawna próba daje dokładnie jedną sesję. Żaden przypadek odrzucony przed wymianą nie rozpoczyna logowania kodem.
- SC-002 Każde anulowanie i błąd umożliwiają następne kliknięcie. Gracz z Firefoksem jako domyślną przeglądarką może skorzystać z obsługiwanej alternatywy.
- SC-003 Wszystkie przypadki zgodności US3 przechodzą regresję. Na urządzeniu odbiór przed Alphą.

## Assumptions

Wydanie podpisane przez Google Play ma prawidłowe powiązanie z domeną. Nie wprowadzamy zmian w usługach, publikacji ani nowego dostawcy w ramach tego zadania.
