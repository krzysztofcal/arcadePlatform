# Plan #1651 — Android Auth Tab

## Technical Context

Capacitor 8 generuje projekt Android z mobile/poker/configure-android.mjs. Aplikacja Google Play używa osobnego identyfikatora oraz zweryfikowanego HTTPS. Supabase JS tworzy PKCE i nadal jako jedyny wymienia kod. Używamy AndroidX Browser 1.9.0, wersji zgodnej z wtyczką Browser. Dodajemy bezpośrednią zależność modułu aplikacji.

## Constitution Check

Przed projektem i po projekcie wynik zgodny. Logowanie korzysta z istniejącej konfiguracji dostawców i wyjątku dla uwierzytelniania. Brak nowej flagi, tabel, migracji, zmian finansowych, dodatkowej telemetrii lub publikacji. Kontrolowane błędy i testy granic zaufania. Przegląd niezależny kończy się po pierwszej czystej rundzie, maksymalnie trzy rundy. Odbiór urządzenia pozostaje osobną bramką.

## Project Structure

1. US1. Adapter Android w mobile/poker/PokerAuthTabPlugin.java i generator konfiguracji dla wydania Google Play. Stały cel HTTPS, weryfikacja dostawcy, obsługa wyniku aktywności, jedna oczekująca próba.
2. US1–2. mobile/poker/runtime.js odpowiada za wybór przeglądarki, ekran potwierdzenia, walidację, wygaśnięcie próby i wymianę w istniejącym kliencie. js/auth/supabaseClient.js chroni rozpoczęcie przed równoległym utworzeniem drugiego PKCE. Ekran Konto otrzymuje tylko ustalone kategorie błędów.
3. US3. Wspólny transport dla przyszłego #1646. Dziś jedynym dopuszczonym dostawcą tego transportu jest GitHub. WWW, Stage, poczta i natywne Google zachowują obecne zachowanie.
4. Regresje kontraktu i wykonania w tests/. Sprawdzenie kompilacji interfejsu AndroidX i późniejsza weryfikacja podpisanego wydania według quickstart.md.
