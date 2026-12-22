# Kontrakt lokalny

- Produkcja Google Play. Początek w /auth/v1/authorize projektu Supabase aplikacji z jednym dozwolonym dostawcą, PKCE i dokładnym redirect_to. Dla #1646 rozszerzyć listę dostawców wraz z odrębnymi testami dostępności, zakresów oraz zgód.
- Sprawdzenie możliwości zwraca domyślną obsługiwaną przeglądarkę lub proponuje Chrome. Zmiana przeglądarki nie wpływa na ustawienia telefonu. Brak obsługi kończy próbę.
- Uruchomienie zwraca wyłącznie wynik poprawnie zakończonej aktywności dla https://play.kcswh.pl/app/auth/callback. Jeden kod, bez fragmentu i błędów. Także klient sprawdza adres przed wymianą.
- Anulowanie, brak obsługi i błąd mają stałe kategorie. Bez kopiowania odpowiedzi dostawcy do interfejsu i logów. Zachować powrót Stage przez arcadepoker-stage oraz dotychczasowe App Links dla poczty.
