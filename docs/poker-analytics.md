# Poker analytics · #1511

The [revised scope](https://github.com/krzysztofcal/arcadePlatform/issues/1511#issuecomment-7701344868) supersedes the session timeline in #1513. No support reference, identity lookup or historical backfill. The unit of measurement is an event observed by the client. A player can trigger many events. Clients can miss events or send false ones. Never use these counts to award chips, enforce rules or establish Google Play tester participation.

## Rollout plan

1. Review Privacy a12 in PL and EN and the Play Data safety form before publishing. See [Firebase Android disclosures](https://firebase.google.com/docs/android/play-data-disclosure) and [automatically collected events](https://support.google.com/analytics/answer/9234069). Check optional app interactions, identifiers, coarse location, diagnostics and possible purchase history against the actual build, SDK and Play integration. Custom events send only a name. The SDK can supply its own metadata.
2. The OWNER reviews the [Firebase property link](https://support.google.com/analytics/answer/9289234) and resulting permissions for project `arcade-poker-diagnostics` and GA property `509738221`. At inspection on 14 December the read-only Admin API showed one web stream, no Firebase links and two months of event retention with reset on new activity. Recheck after linking. Identify the Android streams for `pl.kcswh.arcadepoker` and `pl.kcswh.arcadepoker.stage` separately. Exclude Stage when reporting on testers. Check enhanced measurement settings for URL and form collection. Do not enable advertising or additional product links as part of this task.
3. Validate a Stage build on a test device. Start with a clean install and again with existing crash consent. Analytics must remain off until separately granted. Check refusal, acceptance, withdrawal in Account, app restart and the independent crash and photo choices. See [Android defaults](https://firebase.google.com/docs/analytics/android/configure-data-collection) and [consent controls](https://developers.google.com/tag-platform/security/guides/app-consent?platform=android). Use [DebugView](https://firebase.google.com/docs/analytics/debugview) for the debug device. Verify actual delivery and absence after withdrawal. The native build disables the Analytics connector, automatic screen reporting and ad collection. No gameplay breadcrumbs are added to Crashlytics.
4. In a clean browser verify that toggling an unsaved checkbox or declining never loads the tag. After saving opt-in check [events](https://developers.google.com/analytics/devguides/collection/ga4/events) and [page fields](https://developers.google.com/analytics/devguides/collection/ga4/reference/config) in a test capture. Check login, guest join, all-in, zero stack and replay through a playable hand. No token, query, account or table identifier may appear in the event or referrer. Withdraw and verify the tag stops. Use mock endpoints for Preview tests to avoid polluting the real property.
5. The OWNER authorizes WWW, WS and Android releases separately. A WWW change cannot update installed apps. Roll back each affected artifact via its normal release procedure. A rollback does not erase prior reports.

## Agent report

Use the viewer-only Google Analytics MCP. Never put the key or a player identifier in prompts or logs. For daily totals call `run_report` with the following fields and keep only rows whose event name begins with `poker_`. Report the property time zone (Europe/Warsaw), stream and date with each count. Check for processing delay, thresholding and empty streams. For the most recent window use `run_realtime_report` with eventName and eventCount. Distinguish an empty response from a failed request.

```json
{"property_id":"509738221","date_ranges":[{"start_date":"today","end_date":"today"}],"dimensions":["streamId","platform","eventName"],"metrics":["eventCount","totalUsers"]}
```

All names below have the `poker_` prefix.

| Events | Meaning |
| --- | --- |
| guest_start | New manual guest session stored, before table navigation |
| sign_in_ok, sign_in_failed, terms_accepted | Observed login result or successful Terms submission |
| join | Successful join response outside explicit reconnect and resume paths |
| fold, check, call, bet, raise, all_in | Submitted action including executed preselection. All-in follows the chosen control regardless of wire action |
| rejected, protocol_error | Rejected result or protocol/command error. No reason text |
| guest_error, replay_error | Guest start or free replay failed |
| ws_auth_error, socket_error | Local WS authentication failure or socket error outside the retry authentication window |
| reconnect_attempt, reconnect_auth_ok, reconnect_error | Retry started, subsequent authentication or socket error before retry authentication completes |
| connect_delayed, connect_ready | First scheduled retry before any accepted table snapshot, then the first authenticated connection with an accepted full snapshot |
| connect_ready_fast, connect_ready_medium, connect_ready_slow | Delayed initial connection completed in under 5 s, 5 to under 30 s, or at least 30 s from client start, including pauses |
| connection_lost, recovered_fast, recovered_medium, recovered_slow | Established table interrupted, then restored in the same time bands from the first scheduled retry |
| ws_open_interrupted, ws_hello_interrupted | Retryable close before the socket opened or while waiting for helloAck |
| ws_token_interrupted, ws_auth_interrupted | Retryable close during access token lookup or minting, or during WS authentication. Guests skip token lookup |
| ws_snapshot_interrupted, ws_live_interrupted | Retryable close after authentication, before or after the table accepted a full snapshot on this socket |
| connect_paused, retry_now | Retry paused while hidden or offline (once per outage), or the player advanced a pending retry |
| error | Legacy clients combine several failures |
| bust | Client entered the out-of-chips state. A reload can observe it again |
| replay_tap, replay_ready | Explicit free replay and subsequent guest join with an active hand, in either ACK/snapshot order |
| bonus_claim, leave | Successful manual campaign claim or lobby leave intent. Automatic welcome grants are separate |

One socket can produce an error and a close. Only the retryable close contributes an interruption phase. Do not add these counts together. The phase identifies the last observed step. [Browser WebSocket errors](https://websockets.spec.whatwg.org/#feedback-from-the-protocol) cannot distinguish DNS, TLS and several other transport failures. An initial offline wait can produce `connect_delayed` without any socket opening.

The client drops events when permission is unavailable. A missing event cannot prove inactivity. Do not sum users across rows. Google identifiers may count different installations separately.

## WS operational counts

The fixed numeric `ws_poker_activity_summary` is emitted every five minutes even at ERROR, including idle windows. No other log category is enabled. Counters cover new guest tables (including replays), new account joins, accepted human commands excluding deduplicated retries, published settlements with a seated human who started with chips, human busts and rejected results including retries. A human seat does not prove a manual action. No player or table keys are retained. A restart loses the partial window.

## Daily Production report

Run `python3 -I scripts/ops/poker-daily.py [--date YYYY-MM-DD]` with Python 3.11+, PyYAML, MCP Python SDK and read-only access to the WS journal. Use a private `~/.local/state/arcade-1511/clients.json` (0600) with two stdio server configurations, `analytics` and `crash`, each with an absolute executable `command`, optional `args` and minimal `env` pointing to existing read-only credentials. Use only trusted installed [Analytics MCP](https://github.com/googleanalytics/google-analytics-mcp) and Firebase CLI servers. Never commit the config or reports.

Keep the [Firebase CLI](https://firebase.google.com/docs/cli) in a private, persistent installation outside checkouts and temporary npm caches. Pin the tested version and retain its lockfile. The scheduled job uses absolute paths to Node and the installed `firebase-tools/lib/bin/firebase.js`, followed by `mcp --tools crashlytics_get_report`. Verify this [read-only report tool](https://firebase.google.com/docs/crashlytics/ai-assistance-mcp) with the operator's existing viewer credentials. The tested combination is Node 22.23.1 and Firebase CLI 16.0.1.

Run `python3 -I -B tests/poker-daily.test.py` in the report environment before replacing the reader. Check a completed day with the scheduled interpreter and confirm that all three sources succeed. Keep the previous reader and private settings available for rollback. An empty Crashlytics result means no data. Only an explicit event count of zero supports reporting zero errors.

Schedule under the operator account at 09:00 Europe/Warsaw for yesterday with private output. A failed source prints a warning and returns a nonzero exit code. Recheck delayed [GA reports](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport) after processing. Exclude Stage by stream ID. [New and returning users](https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema) can overlap. Crashlytics covers the Production Android app across versions with independent consent. Neither source identifies the closed test cohort.

Read [journal](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html) windows by end timestamp, with up to one window of day-boundary skew. Missing windows are unknown. WS covers online play across clients regardless of analytics consent. Compare aggregate trends only. Joins are not unique people. Only the client distinguishes replay. Guest-to-account conversion cannot be attributed from these counts.
