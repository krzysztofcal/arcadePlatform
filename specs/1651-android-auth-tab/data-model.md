# Stan próby

Brak nowej trwałej tabeli lub magazynu tokenów. Klient przechodzi od bezczynności do wyboru przeglądarki, oczekiwania na wynik i wymiany, następnie wraca do bezczynności. Ponowienie jest nową próbą. Android przechowuje tylko bieżące wywołanie w pamięci, usuwa je przy wyniku lub zniszczeniu. Oryginalny identyfikator próby z Supabase wybiera właściwy weryfikator PKCE. Wylogowanie unieważnia oczekiwanie i czeka na już rozpoczętą wymianę. Dostawca nie może zmienić kanału ani adresu powrotnego.
