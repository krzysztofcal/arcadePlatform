# Native Android acceptance contract

1. A user action opens only the installed Facebook app. Cancellation returns to
   the account page. A disabled or missing Facebook app offers another method.
2. On repeat, observe the missing Meta ID token and a successful authenticated
   exchange using the access token. No credential may be written to test output.
3. Supabase Auth must issue a fresh session for the original UUID. Check
   `getUser()`, `refreshSession()`, a cold app start and five explicit sign-outs
   and sign-ins. A previous local session cannot count as a successful exchange.
4. A second account cannot obtain the first profile. A new player gets one
   profile on subsequent visits. Unknown or conflicting identity is never
   silently bound to an existing player.
5. The existing WS mint and `authOk` must identify that UUID. Close immediately
   without joining a table. Record outcomes only. A password control, emulator
   claim or HTTP 200 on a data endpoint cannot satisfy the Facebook criteria.
