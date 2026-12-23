# Identity boundaries for the Android experiment

| Value | Owner | Use |
| --- | --- | --- |
| Facebook user ID | Meta, scoped to one app | Compare only after server verification under the same app |
| Firebase UID | Firebase project | Identify a Firebase account within that project |
| Supabase user UUID | Supabase Auth | Existing Arcade player, profile and authenticated WS subject |
| Supabase session | Supabase Auth | Restore and refresh through the ordinary client |

A verified Firebase sign-in must be for the intended project and provider
`facebook.com`. Compare its single provider subject to the existing
`auth.identities` Facebook provider ID. Never authorize by email or client input.
A match identifies a candidate only. An absent, conflicting or ambiguous mapping
cannot authorize access. No linking, backfill, persistent mapping or schema change
is part of this test. The emulator supplies unsigned synthetic claims only.
