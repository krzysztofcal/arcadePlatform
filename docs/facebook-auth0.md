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
   właściciela. Nie używaj testowych profili Auth0 w Production.
4. Odłącz testową aplikację Meta od tej domeny, w tym jej przekierowanie Auth0.
   Wycofaj dawny sekret repozytorium `MOBILE_FACEBOOK_STAGE_CLIENT_TOKEN`.
   Sprawdź brak dostępu z testowych klientów i brak aktywnych sesji oraz profili
   testowych w Auth0. Jeśli nie da się tego potwierdzić, zatrzymaj przełączenie.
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
  Usunięcie użytkownika z Supabase samo nie usuwa jego profilu w Auth0.
- W [Supabase Production](https://supabase.com/dashboard/project/otbqfijerkieoxwpxjnm/auth/providers)
  zaplanowane przełączenie wymaga osobnego GO. Przycisk tworzenia dostawcy może
  go od razu włączyć. Wycofaj bezpośrednie logowanie Facebookiem w uzgodnionym oknie.
  Starsze aplikacje utracą tę metodę. Nowy dostawca może utworzyć inny profil.
  Dla [custom OIDC](https://supabase.com/docs/guides/auth/custom-oauth-providers)
  użyj `custom:auth0-facebook`, wystawcy z tabeli, Client ID i Client Secret WWW,
  tylko nowego Native Client ID w `acceptable_client_ids`, zakresu `openid`,
  opcjonalnego e-maila, PKCE i sprawdzania nonce. Potwierdź odczytem dokładnie
  oba nowe identyfikatory i brak testowych. Nie wystarczy test Try Connection.

## 3. Włącz nowe wydania po sprawdzeniu izolacji

Potwierdzenie wycofania Stage jest deklaracją operatora. Aplikacja nie ma dostępu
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
