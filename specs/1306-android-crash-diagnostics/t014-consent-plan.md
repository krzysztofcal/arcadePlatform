# T014 — Diagnostics consent: grant, refusal, withdrawal and upgrade (plan)

**Status:** plan for OWNER approval. No code is approved by this document.
**Inputs:**
- D4 = C (OWNER, 2026-12-01, [#1306 comment 7323575908](https://github.com/krzysztofcal/arcadePlatform/issues/1306#issuecomment-7323575908)): opt-in, and the SDK must not start before consent.
- Spike result: PASS 17/17, [#1306 comment 7325047339](https://github.com/krzysztofcal/arcadePlatform/issues/1306#issuecomment-7325047339), APK Draft #1405, emulator Test C Draft #1406.
- Mandatory items from T013c.

## 1. What the spike proved (and what it did not)
Proven on the emulator against `firebase-crashlytics 21.1.0`:
1. Removing `FirebaseInitProvider` (`tools:node="remove"`) and calling `FirebaseApp.initializeApp(context)` manually starts nothing before consent.
   - 0 SDK files across 110 app-data entries.
   - 0 diagnostics DNS/SNI, with a positive internet control.
   - No Firebase logcat lines.
2. After `initializeApp` → `deleteUnsentReports()` → `setCrashlyticsCollectionEnabled(true)`, collection is active **in the same session**. Fatal and non-fatal events reach the console, and nothing from before consent appears there.
3. The SDK files appear only after consent (24 paths). Their names give the cleanup inventory used in §4.4.

Not covered yet, so T014 must prove these:
- withdrawal;
- a crash after withdrawal in the same session;
- queued DataTransport work after withdrawal;
- upgrade from the current `main` build, which still has `FirebaseInitProvider`;
- re-enable after withdrawal;
- Production gating.

The Firebase docs do not describe removing `FirebaseInitProvider`. The emulator test is therefore a regression gate for every SDK update (§6).

## 2. Consent states and storage
- **Source of truth:** native SharedPreferences `poker_diagnostics_consent`. It survives WebView storage clears and is read before any WebView code runs.
  - `state`: `unset` | `granted` | `denied`. A missing or unknown value is treated as `unset`, and `unset` behaves like `denied` for the SDK.
  - `version`: integer consent-text version (starts at `1`). A stored `granted` with a lower version than the build's current version is treated as `unset` and the player is asked again; the SDK stays off until then.
  - `decided_at`: epoch ms, local only (no server record).
  - `cleanup_pending`: boolean, set on withdrawal and when an upgrade finds legacy SDK files (§4.4).
- **Writes** use `commit()` (synchronous), and the state is persisted **before** any SDK call.
- **Eligibility:** the existing manifest flag `poker_diagnostics_enabled` (build-time, per channel) stays the outer gate.
  - When it is `false`, no consent UI is shown, the state is ignored and the SDK never starts.
  - Production stays `false` until Gate F. T014 does not change Production eligibility.

## 3. UX
Everything goes through the existing accessible dialog pattern (`accountDeletionDialog` / `.account-delete-dialog`, see `skills.md` → Application dialogs). No `window.confirm`. EN/PL strings use the existing i18n mechanism.

1. **First-launch prompt** (eligible build, state `unset` or outdated version). Shown once per cold start on the Poker lobby (`poker/index.html`) and on the Offline entry if that is opened first.
   - Content: short purpose text, what is sent (crash/error reports with device model, Android version, app version, stack trace and a random installation ID; no e-mail, no account ID, no message content), "you can change this anytime in Account", and a link to the Privacy Policy (a5 from T015; Stage may use draft text until T015).
   - Buttons: **"Zgadzam się / I agree"** and **"Nie, dziękuję / No, thanks"**, with equal visual weight (no dark pattern).
   - Back or close without a choice leaves the state `unset`. The SDK stays off and the prompt returns at the next cold start.
2. **Account toggle**. A "Raporty o awariach / Crash reports" section in `account.html`, shown only inside the Android app when the plugin reports an eligible build. Turning it on is the same as "I agree". Turning it off starts withdrawal (§4.3), with a confirmation dialog that explains the restart.
   - **Open check:** whether `account.html` is reachable for guests and offline players on Android. If it is not, the toggle also goes into a place that guests can reach (lobby menu). T014a verifies this first.

## 4. Native behaviour

### 4.1 Process start (`Application.onCreate`)
Add a generated `PokerApplication extends Application`, registered via `android:name` in `configure-android.mjs` (fail closed on unexpected template). Init moves out of plugin `load()`, so crashes during early start are also covered after consent (a gap in the spike). Process start always runs `Application.onCreate` first, whatever started the process: Activity, JobService or receiver.
- **Eligible and `granted` with the current version:** `FirebaseApp.initializeApp` → `setCrashlyticsCollectionEnabled(true)` → custom keys. Main process only, guarded by a process-name check.
- **Otherwise:** no Firebase API call at all. If `cleanup_pending` is set, or any known SDK path exists, run the no-init cleanup (§4.4) first, then clear `cleanup_pending`.

### 4.2 Grant
Persist `granted` + version (`commit`) → `initializeApp` (if needed) → `deleteUnsentReports()` → `setCrashlyticsCollectionEnabled(true)` → custom keys → enable the app-side reporter. This is the spike sequence that was verified.

### 4.3 Withdrawal (SDK is running in this process)
`setCrashlyticsCollectionEnabled(false)` only takes effect at the next launch. A fatal crash after withdrawal would still be handled by the Crashlytics handler installed in this process: the spike logcat shows reports enqueued to DataTransport at crash time. The safe cutoff is therefore a **controlled restart**:
1. Persist `denied` and `cleanup_pending=true` (`commit`), and immediately set the app-side reporter to `null` (no new JS/native non-fatals).
2. `setCrashlyticsCollectionEnabled(false)` (persisted override, defence in depth).
3. `FirebaseInstallations.getInstance().delete()` (removes the FID server-side), waiting at most about 5 s. The result is recorded locally (`fid_delete=ok|failed|timeout`), without the ID itself.
4. Cancel all of this app's JobScheduler jobs. The app schedules none of its own, so these are only DataTransport upload jobs; T014b verifies that against the merged manifest and dependencies.
5. Show the dialog "Aplikacja uruchomi się ponownie, aby wyłączyć raporty" (one button), then restart the process: schedule the launch intent, then `Process.killProcess`. On the next start, §4.1 runs the cleanup before anything else.

**OWNER decision T014-D1:** if the FID delete fails (offline, timeout), what then?
- **(a) Recommended:** accept and disclose. The FID stays on Google's side until its retention lapses (Firebase privacy page: until delete is called; it does not mention expiry for inactivity). The policy text (T015) states this honestly.
- **(b)** Keep `fid_delete_pending` and, at a later start with network, briefly start Firebase with collection off, only to call `delete()`, then clean up again. This creates local SDK activity after withdrawal, which conflicts with the D4 = C principle. Not recommended.

### 4.4 No-init cleanup (withdrawal, upgrade, re-enable)
Delete these paths without starting the SDK. The categories were confirmed by the spike POST inventory (`.crashlytics.v3`, `firebaseSessions`, `FirebaseHeartBeat`, `PersistedInstallation`, `generatefid.lock`, DataTransport) and the T013a files. Entries marked *(expected)* are not confirmed yet; T014a pins their exact names from the Test C artifact:
- `files/.crashlytics.v3/`
- `files/datastore/firebaseSessions*`
- `files/datastore/FirebaseHeartBeat*`
- `files/PersistedInstallation*`
- `files/generatefid.lock`
- `databases/com.google.android.datatransport.events*`
- `no_backup/com.google.android.gms.appid*` *(expected)*
- `shared_prefs/com.google.firebase.crashlytics*` *(expected)*
- `shared_prefs/com.google.android.gms.appid*` *(expected)*
- any other path in the emulator inventory, mapped to its exact name in T014b

Then cancel this app's JobScheduler jobs. The exact list is taken from the redacted inventory in the Test C artifact and asserted by the emulator test. Unknown Firebase-like paths make the test **fail** instead of being silently ignored. The cleanup must be idempotent and must not touch the app's own data (WebView, Supabase session, audio, consent prefs).

### 4.5 Upgrade from the current `main` build
Installs of the current `main` build (versions with `FirebaseInitProvider`, collection off) already have SDK session files. The first start of the T014 build finds them with state `unset` → `cleanup_pending` path → cleanup → prompt.
- This mainly affects internal testers of post-#1308 builds (T014a confirms which Play builds contain #1308). It is still tested.

### 4.6 Re-enable after withdrawal
State `denied` → grant (§4.2). The cleanup has already removed old files, and `deleteUnsentReports()` runs before enabling anyway. A new FID is generated, which is expected and disclosed.

## 5. JS / bridge contract
- `PokerDiagnostics.getConsent()` → `{eligible, state, version, firebaseInitialized}`.
- `PokerDiagnostics.setConsent({granted:true})` → grant.
- `PokerDiagnostics.setConsent({granted:false})` → withdrawal (resolves before the restart) or plain refusal (`unset` → `denied`, no SDK, no restart needed).
- The Stage `window.PokerDiagnosticsQa` hook stays Stage-only and stripped from Production (as in #1405).

## 6. Verification (emulator QA, extends Test C in #1406)
Every scenario is fail-closed and uses the same evidence types as Test C: recursive app-data inventory, DNS/SNI per window with a positive internet control, logcat, and the Crashlytics console via the read-only key.

| ID | Scenario | Pass criteria |
|---|---|---|
| D1 | Fresh install → prompt → **No, thanks** → self-test, crash, relaunch | 0 SDK files, 0 diagnostics traffic, 0 console events; state `denied`; no prompt at next start |
| D2 | Fresh install → Back without a choice | as D1, but state `unset` and the prompt returns at the next cold start |
| D3 | **Grant** via prompt → self-test, crash, relaunch | 1 FATAL + selftest in the console after consent, nothing before (Test C equivalent) |
| D4 | Granted → **withdraw** in Account → restart | After restart: 0 SDK files (cleanup), 0 diagnostics traffic in later windows, no console events with event time after withdrawal; `fid_delete` recorded |
| D5 | Granted → go **offline** → crash (report queued) → withdraw → back online | the queued report never appears in the console; no `crashlyticsreports-pa` traffic after withdrawal |
| D6 | Withdrawn → restart → **re-enable** | events after re-enable only; nothing from the withdrawn period |
| D7 | **Upgrade**: install the current `main` APK → run → install the T014 APK over it (same signature) | the first T014 start removes legacy SDK files before the prompt; with no choice, 0 diagnostics traffic |
| D8 | Production-channel artifact | `poker_diagnostics_enabled=false` → no prompt, no SDK, Stage QA hook absent (static + package tests) |
| D9 | Consent version bump (Stage test build) | stored older `granted` → prompt again, SDK off until answered |

- **D7 needs a stable signing key** across the two APKs. Either the QA job builds both from source in one run with the same debug keystore, or the OWNER provisions a QA-only debug keystore secret. **OWNER decision T014-D2.** Recommended: one QA job builds both, so no new secret is needed.
- **SDK update rule:** any change to the pinned Firebase versions must re-run D1–D7 before merge.

## 7. Tasks (replace T014 in `tasks.md`)
- **T014a:** verify that guests and offline players can reach `account.html`, and choose the toggle location. Also verify the cleanup path inventory against the Test C artifact.
- **T014b** (agy, Stage-gated):
  - native consent store;
  - `PokerApplication` init and no-init cleanup;
  - grant, refusal and withdrawal with restart;
  - FID delete and JobScheduler cancel;
  - eligibility flag;
  - fundamental unit tests.
- **T014c** (agy): first-launch dialog and Account toggle (EN/PL, existing dialog pattern), Stage draft text.
- **T014d** (agy, stacked on #1406 or its successor): emulator scenarios D1–D9 in `Android Diagnostics QA`.
- **T014e** (coordinator):
  - review, including removed assertions and test literals;
  - independent review (Codex);
  - emulator evidence in #1406, results in #1306;
  - close #1405 without merging.
- **Gates unchanged:**
  - Production eligibility stays off (T015 disclosures + Gate F);
  - no merge without OWNER;
  - no Production deploy.

## 8. Open OWNER decisions
- **T014-D1:** a failed FID delete on withdrawal. Recommended (a): accept and disclose.
- **T014-D2:** signing for the upgrade test. Recommended: build both APKs in one QA job.
- **T014-D3:** controlled restart on withdrawal (§4.3). Recommended: yes. Without a restart, a crash after withdrawal in the same session can still be enqueued.
