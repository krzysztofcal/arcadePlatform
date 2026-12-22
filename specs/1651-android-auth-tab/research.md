# Decyzje

- [Auth Tab](https://developer.chrome.com/docs/android/custom-tabs/guide-auth-tab) zwraca wynik aktywności i wymaga weryfikacji powiązania domeny z aplikacją dla HTTPS. Zwykła karta może zakończyć się stroną awaryjną jak w 1.0.21. Odrzucamy automatyczny powrót do zwykłej karty.
- [CustomTabsClient](https://developer.android.com/reference/androidx/browser/customtabs/CustomTabsClient) pozwala sprawdzić obsługę i wskazać konkretny pakiet. Deklarację widoczności usługi zapewnia wtyczka Browser. Chrome jest jedyną proponowaną alternatywą, jeśli domyślna przeglądarka nie obsługuje funkcji.
- [Wynik aktywności](https://developer.android.com/training/basics/intents/result) rejestrujemy przed STARTED. Utrata instancji kończy próbę. Zachowujemy istniejący filtr HTTPS dla linków e-mail.
- [Supabase PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow) wymaga zachowania weryfikatora w tym samym kliencie. Przeglądarka nie dostaje sesji aplikacji. Formularz ma czekać do zakończenia wymiany.
