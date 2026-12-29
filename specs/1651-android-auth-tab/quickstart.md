# Weryfikacja

Lokalnie uruchomić testy mobile-poker-security, mobile-poker-channel i account-auth.contract w jednym procesie roboczym z limitem czasu i pamięci. Sprawdzić podpisy interfejsu Java AndroidX. Nie używać żywych kont ani danych z callbacków.

Po osobnym GO użyć podpisanego wydania Internal na Androidzie. Sprawdzić powiązanie domeny dla zainstalowanej paczki. Po GitHubie ma nastąpić powrót do zalogowanego Konta. Powtórzyć z Firefoksem jako domyślnym, akceptując Chrome tylko na tę próbę. Sprawdzić anulowanie wyboru i karty, ponowienie, brak kompatybilnej przeglądarki, obrócenie ekranu i przerwanie procesu. Sprawdzić PL i EN, Google oraz linki pocztowe. Nie rejestrować adresów z parametrami. Potwierdzić brak Facebooka. Do tego czasu wstrzymać Alphę.

## Diagnostyka powrotu z GitHuba

W Internal 1.0.22 (23) po anulowaniu pierwszej próby i po kolejnej próbie z 2FA gracz widział ten sam ogólny błąd. W nowej wersji powtórzyć tę sekwencję w PL i EN. Oczekiwany wynik po anulowaniu to neutralny komunikat, po udanej próbie profil gracza. Przy błędzie wystarczy przepisać z ekranu kod, np. `AT14-C`. Nie udostępniać adresu powrotnego ani danych konta.

Kod wskazuje etap awarii. `-C` oznacza wybór Chrome po potwierdzeniu, `-D` obsługiwaną przeglądarkę domyślną, którą też może być Chrome. Aplikacja nie zapisuje kodu diagnostycznego ani nie dodaje go do telemetrii.

| Kod | Co sprawdzić |
|---|---|
| AT01, AT02 | Inna próba w toku lub niewłaściwy ekran, błąd wyboru przeglądarki |
| AT03, AT04 | Przygotowanie żądania, kontrola adresu i parametrów PKCE |
| AT10–AT13 | Błąd mostu, zajęta lub zamykana aktywność, odrzucone żądanie, błąd otwarcia karty |
| AT14, AT15 | [Weryfikacja powiązania aplikacji z domeną przez Auth Tab](https://developer.android.com/reference/androidx/browser/auth/AuthTabIntent) nie powiodła się lub przekroczyła limit czasu |
| AT16–AT19 | Inny status karty, brak adresu, niezgodny adres, parametr błędu w odpowiedzi |
| AT20, AT25 | Niedozwolony fragment adresu po `#`, odpowiednio z treścią lub pusty |
| AT21, AT22 | Dodatkowe parametry lub brak pojedynczego niepustego kodu |
| AT23, AT24 | Kontrola adresu przez klienta JS lub powtórzony kod |
| AT30, AT31 | Inny błąd wymiany na sesję lub brak lokalnego weryfikatora PKCE |
| AT32, AT33 | Błąd żądania kwalifikujący się do ponowienia lub błąd API logowania |
| AT34, AT35 | Brak prawidłowej sesji w odpowiedzi lub błąd dostępu do pamięci sesji |

Jeśli karta zwróci anulowanie, aplikacja nie zna powodu zamknięcia. Przy braku powrotu wyniku do działającej aplikacji kod może się w ogóle nie pojawić.
