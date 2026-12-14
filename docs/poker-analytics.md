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
| rejected, error | Rejected command result or selected connection, guest or replay failure. No reason text |
| bust | Client entered the out-of-chips state. A reload can observe it again |
| replay_tap, replay_ready | Explicit free replay and subsequent guest join with an active hand, in either ACK/snapshot order |
| bonus_claim, leave | Successful manual campaign claim or lobby leave intent. Automatic welcome grants are separate |

The client drops events when permission is unavailable. A missing event cannot prove inactivity. Do not sum users across rows. Google identifiers may count different installations separately.

## WS operational counts

At INFO or DEBUG, `ws_poker_activity_summary` records nonempty five-minute windows per process. ERROR and WARN suppress these reports. Use the existing authorized journal reader and filter on this event only. Avoid changing global log levels to troubleshoot an individual player. The counts cover fresh guest tables, new human account joins, human busts at published settlements and rejected command results including retries. No player keys or persistent history. A restart loses the partial window. A replay creates another independent guest table, so only the client can distinguish it. WS and opt-in GA totals have different populations.
