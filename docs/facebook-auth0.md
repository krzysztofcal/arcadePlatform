# Facebook na jednym tenancie Auth0 Free

Właściciel może [zmienić przeznaczenie obecnego tenanta](https://support.auth0.com/center/s/article/Second-Tenant-on-a-Free-Plan).
[Limity Free](https://auth0.com/docs/troubleshoot/customer-support/operational-policies/rate-limit-policy/rate-limit-configurations/free-public)
obejmują natywne logowanie Facebookiem. Korzystamy z wbudowanego
[Native Social Login](https://auth0.com/docs/authenticate/identity-providers/social-identity-providers/facebook-native).
Nie włączaj Custom Token Exchange ani płatnego planu. Sprawdź [bieżące limity](https://auth0.com/pricing)
i działanie po okresie próbnym. Jeśli panel wymaga płatności, zatrzymaj przełączenie.

Testy na #1672 potwierdziły wspólny profil WWW i Androida oraz import i wycofanie zdjęcia
na Stage. Po zmianie nowe wydania Stage pomijają logowanie Facebookiem, a funkcje Preview
odmawiają nowego importu przez Auth0. Google i e-mail pozostają dostępne. Użytkownik
z dostępem do konta może nadal usunąć kopię zdjęcia. Testy pozytywne działają lokalnie
na sztucznych danych. Pełny test z Meta wymaga później zatwierdzonego wydania.

## 1. Wycofaj Stage przed zmianą roli tenanta

Wszystkie operacje poniżej wymagają decyzji właściciela. Kod nie zmienia usług.
Domena tenanta to `dev-v3trcqzgd3b2xceh.eu.auth0.com`. Nigdy nie dopuszczaj
tej domeny w dwóch projektach Supabase jednocześnie.

1. Przed odłączeniem wycofaj zbędne testowe zdjęcia. Upewnij się, że utrata
   logowania do kont testowych dostępnych tylko przez Facebooka jest akceptowalna.
   Nie przenoś danych do Production i nie łącz kont po e-mailu.
2. W [Supabase Stage](https://supabase.com/dashboard/project/krydukthwdvccggbyjfw/auth/providers)
   wyłącz `custom:auth0-facebook`. Sprawdź zapis i odmowę nowego logowania na
   starym kliencie Stage. Potwierdź brak innych powiązań Stage z tym tenantem.
   Ukrycie przycisku nie wystarcza. [Istniejące sesje Supabase](https://supabase.com/docs/guides/auth/sessions)
   pozostają w swoim projekcie według jego zasad. Nie resetuj wspólnych kluczy.
3. W [Auth0](https://manage.auth0.com/) odłącz testowe połączenie Facebook
   od wszystkich aplikacji. Wycofaj oba klienty Stage, ich callbacki, dostępy
   administracyjne aplikacji testowych i granty. Unieważnij sesje testowe Auth0
   i [tokeny odświeżania](https://auth0.com/docs/secure/tokens/refresh-tokens/revoke-refresh-tokens)
   lub poczekaj na ich wygaśnięcie. Sprawdź też Default App i reguły logowania.
   Przed usunięciem jakichkolwiek danych lub aplikacji uzyskaj odrębną zgodę
   właściciela. Dla jednego istniejącego profilu właściciel zdecydował o jego
   zachowaniu po potwierdzeniu tożsamości przez Meta Live. To nie przenosi
   konta Supabase, sesji, zdjęcia ani postępów ze Stage. Nie rozszerzaj
   wyjątku na inne profile.
4. Odłącz testową aplikację Meta od tej domeny, w tym jej przekierowanie Auth0.
   Wycofaj dawny sekret repozytorium `MOBILE_FACEBOOK_STAGE_CLIENT_TOKEN`.
   Sprawdź brak dostępu z testowych klientów i brak aktywnych sesji testowych
   oraz innych profili testowych w Auth0. Jeśli nie da się tego potwierdzić, zatrzymaj przełączenie.
   Zachowaj potwierdzenia bez identyfikatorów graczy, sekretów i tokenów.

## 2. Skonfiguruj wyłącznie Production

- Zmień [oznaczenie środowiska](https://auth0.com/docs/get-started/auth0-overview/create-tenants/set-up-multiple-environments)
  na Production. Sama etykieta nie izoluje środowisk.
- Utwórz dwóch nowych klientów. Dla Regular Web Application dopuść wyłącznie
  `https://otbqfijerkieoxwpxjnm.supabase.co/auth/v1/callback`. Dla Native włącz
  **Enable Sign In with Facebook**. W obu włącz tylko połączenie `facebook`.
  Połącz je wyłącznie z [Meta Live](https://developers.facebook.com/apps/1736089374819526/)
  o ID `1736089374819526`, zakres `public_profile`. App Secret wpisz wyłącznie
  w Auth0. W Meta dodaj `https://dev-v3trcqzgd3b2xceh.eu.auth0.com/login/callback`.
  Sprawdź pakiet `pl.kcswh.arcadepoker` i odciski certyfikatów podpisujących
  instalację z Play. Pozostaw automatyczne rejestrowanie zakupów wyłączone.
- Przed aktywacją uzgodnij politykę prywatności, Data safety i usuwanie danych
  w [Auth0](https://auth0.com/docs/manage-users/user-accounts/delete-users).
  Wymagane są akceptacja [deklaracji a16 i Data safety](google-play-production-policy.md#facebook-i-auth0)
  i działający mechanizm usuwania opisany poniżej.
- W [Supabase Production](https://supabase.com/dashboard/project/otbqfijerkieoxwpxjnm/auth/providers)
  zaplanowane przełączenie wymaga osobnego GO. Przycisk tworzenia dostawcy może
  go od razu włączyć. Wycofaj bezpośrednie logowanie Facebookiem w uzgodnionym oknie.
  Starsze aplikacje utracą tę metodę. Nowy dostawca może utworzyć inny profil.
  Dla [custom OIDC](https://supabase.com/docs/guides/auth/custom-oauth-providers)
  użyj `custom:auth0-facebook`, wystawcy z tabeli, Client ID i Client Secret WWW,
  tylko nowego Native Client ID w `acceptable_client_ids`, zakresu `openid`,
  opcjonalnego e-maila, PKCE i sprawdzania nonce. Potwierdź odczytem dokładnie
  oba nowe identyfikatory i brak testowych. Nie wystarczy test Try Connection.

## Usuwanie konta przed włączeniem dostawcy

1. Po osobnej zgodzie właściciela utwórz **osobną** aplikację Machine to Machine
   dla procesu usuwania kont. Przyznaj jej do systemowego Auth0 Management API
   wyłącznie [`delete:users`](https://auth0.com/docs/api/management/v2/users/delete-users-by-id).
   Sprawdź [dostępność tokenów dla wewnętrznego API](https://auth0.com/docs/secure/tokens/access-tokens/management-api-access-tokens)
   po zakończeniu trialu. Żaden klient logowania nie potrzebuje tego uprawnienia.
2. Po osobnej zgodzie użyj [operacji VPS Admin dla WS Production](vps-admin-operations.md#production-auth0-account-deletion).
   Właściciel wpisuje Client ID i Client Secret aplikacji M2M wyłącznie w ukrytych
   polach terminala VPS. Systemd przekazuje je procesowi jako plik
   `arcade-auth0-deletion` w `CREDENTIALS_DIRECTORY`. Serwer odrzuca zmienne środowiskowe
   `AUTH0_DELETION_CLIENT_ID` i `AUTH0_DELETION_CLIENT_SECRET`.
   Operacja ustawia publiczne wartości
   `AUTH_FACEBOOK_AUTH0_ISSUER` i `AUTH_FACEBOOK_AUTH0_STAGE_RETIRED` w konfiguracji
   usługi. Dane M2M pozostają wyłącznie na serwerze WS. Nie wprowadzaj ich do
   GitHuba, Netlify, APK, Stage, logów ani czatu. Nie używaj sekretu WWW ani Meta.
3. Przed aktywacją potwierdź zgodność projektu Supabase z połączeniem SQL,
   w tym domenę bezpośrednią lub identyfikator projektu w nazwie użytkownika
   Supavisor w `SUPABASE_DB_URL`, uprawnienia roli WS do odczytu powiązań w `auth.users` i `auth.identities`,
   aktywny proces usuwania, a także wydanie WS z obsługą Auth0. Brak uprawnień
   SQL może zatrzymać także usuwanie innych kont. Wymaga to osobnej procedury
   wydania. W Preview sprawdź zwykłe usuwanie na zatwierdzonym koncie testowym
   tylko po odrębnej zgodzie. Stage nigdy nie wywołuje Management API.
4. Po osobnej zgodzie na test integracji użyj nowego, przeznaczonego do usunięcia
   konta bez zakupów. Sprawdź zakończenie wniosku, brak profilu po obu stronach
   i brak powrotu danych przy ponownym logowaniu. Nie testuj na zachowanym profilu.
   Sam test połączenia w panelu Auth0 nie sprawdza usuwania.

WS po rozliczeniu gry, portfela, usunięciu zdjęć i czyszczeniu Redis porównuje
UUID i powiązanie zwrócone przez Supabase Admin z jednym wpisem
`custom:auth0-facebook` w SQL. Weryfikuje wystawcę i dokładny identyfikator.
Pobiera [token M2M](https://auth0.com/docs/secure/tokens/access-tokens/management-api-access-tokens/get-management-api-access-tokens-for-production)
i ponownie sprawdza prawo do wykonania zadania przed usunięciem profilu.
Wymaga odpowiedzi [204, także przy powtórzeniu](https://support.auth0.com/center/s/article/auth0-management-api-delete-endpoint-returns-204-instead-of-404-for-non-existent-users).
Dopiero po kolejnym sprawdzeniu zapisuje zamiar usunięcia konta Supabase.
Brak konta po utracie odpowiedzi wymaga tego zapisu oraz zgodności API i SQL.
Starsze logowanie bezpośrednio przez Facebooka nie upoważnia do usuwania w Auth0.

Przy błędzie wniosek pozostaje w fazie `auth` do ponowienia. Przy incydencie
sprawdź konfigurację, grant i dostępność usług. Nie kasuj powiązania ręcznie.
Wyłączenie logowania nie zwalnia z obsługi wcześniejszych kont i wniosków.
Zachowaj działający proces i jego konfigurację również podczas wycofania wydania.
Usługi nie mają jednej wspólnej transakcji. [Kolejne logowanie może ponownie
utworzyć profil społecznościowy](https://support.auth0.com/center/s/article/Delete-a-social-connection-user)
z tym samym identyfikatorem. Sprawdź takie przypadki również przy logowaniu w trakcie
usuwania. Nie usuwaj nowego profilu na podstawie starego wniosku. Zdarzenia
w dziennikach podlegają osobnej retencji. Wycofanie zdjęcia nie usuwa konta.

## 3. Włącz nowe wydania po sprawdzeniu izolacji

Potwierdzenie wycofania Stage jest deklaracją operatora. Klienci WWW i Android nie mają dostępu
administracyjnego do Auth0 ani Supabase. Ustaw je dopiero po wykonaniu punktów 1 i 2.

| Miejsce | Zmienna | Wartość |
| --- | --- | --- |
| GitHub Actions, zmienna repozytorium oraz Netlify Production, Builds i Functions | `AUTH_FACEBOOK_AUTH0_STAGE_RETIRED` | `dev-v3trcqzgd3b2xceh.eu.auth0.com` |
| Netlify Production, Builds i Functions | `AUTH_FACEBOOK_AUTH0_ISSUER` | `https://dev-v3trcqzgd3b2xceh.eu.auth0.com/` |
| Netlify Production, Builds | `AUTH_FACEBOOK_AUTH0_ENABLED` | `1` |
| GitHub Actions, zmienna repozytorium | `MOBILE_AUTH0_DOMAIN` | `dev-v3trcqzgd3b2xceh.eu.auth0.com` |
| GitHub Actions, zmienna repozytorium | `MOBILE_AUTH0_CLIENT_ID` | nowy Native Client ID |
| GitHub Actions, sekret repozytorium | `MOBILE_FACEBOOK_PRODUCTION_CLIENT_TOKEN` | Meta Live Client Token dołączany do APK |

Nie wpisuj żadnego Client Secret ani App Secret do APK. Pozostaw
[zmienne Netlify](https://docs.netlify.com/build/environment-variables/overview/)
poza Preview. Zmiana zmiennych wymaga nowych wydań. W WWW Candidate sprawdź konfigurację
i przekierowanie. Po osobnym GO na publikację sprawdź na WWW i Play Internal
dwa natywne logowania bez przeglądarki, restart, odświeżenie sesji, jeden profil
w obu kolejnościach logowania oraz zgodę, import i wycofanie zdjęcia.
Przed testem zdjęcia sprawdź też `GOOGLE_PHOTO_IMPORT_ENABLED=1`,
`UGC_SAFETY_ENABLED=1` i przełącznik `facebook_photo`. Zdjęcia przy stole
wymagają dodatkowo `POKER_TABLE_PHOTO_ENABLED=1` i `poker_table_photos`.
Jeśli funkcja jest wyłączona, jej aktywacja wymaga odrębnego GO zgodnie
z [procedurą przełączników](runtime-feature-switches.md).
Nie publikuj Alphy w ramach tego testu.

W razie problemu wstrzymaj kolejne wydania. Po decyzji właściciela wyłącz dostawcę
w Production, usuń komplet ustawień logowania z następnych wydań i sprawdź
istniejące sesje. Nie przywracaj zaufania Stage, nie przełączaj na stary mechanizm
automatycznie i nie łącz profili. Wycofanie zgody na zdjęcie pozostaje dostępne.
