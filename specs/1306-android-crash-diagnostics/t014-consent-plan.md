# T014 — Diagnostics consent: grant, refusal, withdrawal and upgrade (plan)

**Status:** APPROVED by the OWNER on 2026-12-01 with all recommendations: T014-D1 (a), T014-D2 build both APKs in one QA job, T014-D3 yes, T014-D4 (b). Implementation proceeds under the existing gates (no Production eligibility, no merge without OWNER).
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
- **Writes** use `commit()` (synchronous), and the state is persisted **before** any SDK call. A failed write is handled explicitly (R1/T014-04):
  - **Grant write fails:** no SDK init; the UI reports an error and the state stays as it was.
  - **Withdrawal write fails:** nothing changes in the flow (R3-02). The authoritative withdrawal record is the system-stored gate component, disabled in §4.3 step 2 **before** the prefs write. The sequence continues with the normal restart. §4.1 derives the effective state with one rule, also used by `getConsent()` (§5):
  - a disabled gate with `withdrawn_marker` or prefs `denied` ⇒ `denied`;
  - a disabled gate with prefs `granted` and no marker ⇒ `unset` (restore case).

  §4.1 then retries writing `denied` + `cleanup_pending` (reconcile). If that also fails, the SDK stays off and the Account toggle shows "off" with a note that saving failed. The player does not need to retry for the cutoff to hold. D10 covers this path.
- **Backup and device transfer:** the Capacitor 8.5.3 template ships `android:allowBackup="true"`, and `configure-android.mjs` does not change it. T014b adds `android:dataExtractionRules` (API 31+, both `<cloud-backup>` and `<device-transfer>`) and `android:fullBackupContent` (older). These rules take **exact names or whole directories, with no `*` wildcards** (agy R4):
  - `domain="sharedpref" path="poker_diagnostics_consent.xml"` (the `.xml` suffix is required);
  - the exact SDK files and directories pinned in T014a. Whole directories are used where nothing else of the app lives in them (e.g. `files/.crashlytics.v3/`, `files/datastore/` if verified exclusive). SQLite files are listed with their `-journal`/`-wal`/`-shm` companions, and `PersistedInstallation.<appId>.json` by its exact name;
  - `no_backup/` is excluded by Android automatically and is not listed.

  Because the gate component's state is not backed up, a restore that still carried `granted` prefs would be read as "gate disabled ⇒ denied". Excluding the prefs file prevents that; additionally, §4.1 treats "prefs `granted` + gate disabled + no withdrawal marker" as `unset`, never as a silent `denied` (see §4.7). A restored install then starts as `unset` with no SDK activity and shows the prompt (D11). Whether to exclude more of the app's data from backup is out of scope.
- **Eligibility:** the existing manifest flag `poker_diagnostics_enabled` (build-time, per channel) stays the outer gate. It is enforced **natively**, before any consent write, component change or Firebase call, in every bridge method and in §4.1. Hiding the UI is not the gate (R2-07).
  - When it is `false`, no consent UI is shown, the state is ignored and the SDK never starts.
  - Production stays `false` until Gate F. T014 does not change Production eligibility.

## 3. UX
Everything goes through the existing accessible dialog pattern (`accountDeletionDialog` / `.account-delete-dialog`, see `skills.md` → Application dialogs). No `window.confirm`. EN/PL strings use the existing i18n mechanism.

1. **First-launch prompt** (eligible build, state `unset` or outdated version). Shown once per cold start on the Poker lobby (`poker/index.html`) and on the Offline entry if that is opened first.
   - Content: short purpose text, what is sent (crash/error reports with device model, Android version, app version, stack trace and a random installation ID; no e-mail, no account ID, no message content), "you can change this anytime in Account", and a link to the Privacy Policy (a5 from T015; Stage may use draft text until T015).
   - Buttons: **"Zgadzam się / I agree"** and **"Nie, dziękuję / No, thanks"**, with equal visual weight (no dark pattern).
   - Back or close without a choice leaves the state `unset`. The SDK stays off and the prompt returns at the next cold start.
2. **Account toggle**. A "Raporty o awariach / Crash reports" section in `account.html`, shown only inside the Android app when the plugin reports an eligible build. Turning it on is the same as "I agree". Turning it off first shows a confirmation dialog ("Wyłączyć raporty? Aplikacja uruchomi się ponownie"). Only the confirmation button starts withdrawal (§4.3); after it there is **no further UI wait**.
   - **T014a result:** the toggle goes into the existing "More" section (`#accountMore`). It sits outside the signed-in `#accountPanel`, so guests see it, and `account.html` is packaged in the APK, so it works offline. T014c confirms this with a guest-mode emulator screenshot.

## 4. Native behaviour

### 4.1 Process start (`Application.onCreate`)
Add a generated `PokerApplication extends Application`, registered via `android:name` in `configure-android.mjs` (fail closed on unexpected template). **Right after `super.onCreate()`, `onCreate` returns early in any non-main process** (e.g. the `:restart` process from §4.3 step 6): no Firebase init, no cleanup, no component changes there (agy R2). Init moves out of plugin `load()`, so crashes during early start are also covered after consent (a gap in the spike). `Application.onCreate` runs before any Activity, Service or BroadcastReceiver, but **after** ContentProviders (R1/T014-03). Two consequences: T014a audits every provider in the merged manifest (androidx.startup, FileProvider, any Firebase/DataTransport provider), and DataTransport is not gated by skipping `initializeApp` alone. It is gated by the component kill switch (§4.7).
- **Eligible, `granted` with the current version, `cleanup_pending` false, and the gate component enabled (§4.7):** enable the transport components (§4.7) → `FirebaseApp.initializeApp` → `setCrashlyticsCollectionEnabled(true)` → custom keys → **attach the app-side reporter** (R1/T014-07; the spike only attached it on grant).
- **Otherwise:** no Firebase API call at all. Synchronously, before `onCreate` returns (services and receivers are created only after it returns): disable the transport components, cancel this app's jobs and delete the DataTransport queue database. A component start already requested by the system (for example after an upgrade that kept an earlier "enabled" override, R2-04) then finds an empty queue. Its `onStartJob`/`onReceive` may still recreate an **empty** `databases/com.google.android.datatransport.events` file after `onCreate`. That causes no traffic and is removed at the next start, so D9 asserts 0 diagnostics traffic, not 0 files, right after the forced job run (agy R8). If `cleanup_pending` is set, or any known SDK path exists, run the no-init cleanup (§4.4). Clear `cleanup_pending` **only if the cleanup verifies success** (R1/T014-06). On failure the flag stays, the SDK stays off and the cleanup is retried at the next start.

### 4.2 Grant
Native eligibility check first (§2). Grant is serialized with all other consent changes. If consent is already `granted` with the current version and Firebase is running in this process, the call is a **no-op** that returns the current state, with no cleanup (R2-06). The cleanup may only run in a process where Firebase has not started. If `cleanup_pending` is set or SDK paths exist (and Firebase has not started), run the no-init cleanup first and **refuse the grant if it does not verify** (show an error; the SDK stays off; R1/T014-06). Then: persist `granted` + version (`commit`; stop on failure) → enable the gate component → delete `withdrawn_marker` → enable the transport components → `initializeApp` (if needed) → `deleteUnsentReports()` → `setCrashlyticsCollectionEnabled(true)` → custom keys → attach the app-side reporter. This is the spike sequence that was verified, plus the cleanup precondition. `deleteUnsentReports()` only covers Crashlytics' own report files. The DataTransport queue is covered by the cleanup, which removes `databases/com.google.android.datatransport.events*`.

### 4.3 Withdrawal (SDK is running in this process)
`setCrashlyticsCollectionEnabled(false)` only takes effect at the next launch. The Crashlytics handler installed in this process would still handle a fatal crash: the spike logcat shows reports enqueued to DataTransport at crash time. The cutoff is defined as **the moment the gate component is disabled** (step 2), which happens immediately after the native withdrawal call starts (R3-01). Before that point the withdrawal has not been received: a crash or kill then leaves consent in effect, and after restart the toggle still shows "on". After that point no process death can bring consent back, because §4.1 requires the enabled gate. The sequence is short, bounded and non-interactive, ends with a process restart (R1/T014-01, R2-01, R3-01), and does no app-storage I/O before step 4 (apart from the best-effort marker):
1. Install a process-wide default uncaught-exception handler that kills the process **without** delegating to Crashlytics (`Process.killProcess`). This happens **before** the cutoff, so when the cutoff is reached Crashlytics can no longer take any exception (agy R1). A crash between steps 1 and 2 kills the process without a report and leaves consent in effect (withdrawal not received).
2. Write the `withdrawn_marker` file in `no_backup/` (never backed up; it lets §4.1 tell a real withdrawal from a restore). **Then** disable the gate component (`setComponentEnabledSetting`, a single system call; durable system-side record; **cutoff**). If the marker write fails, the gate is still disabled and the prefs write in step 4 records `denied`. Only if both of those fail does the restart read `unset` and prompt again, with the SDK off, which is still safe (agy R2-1).
3. Cut the app-side reporter (`null`), disable the transport components (§4.7) and cancel the DataTransport/Firebase JobScheduler jobs. Filter `getAllPendingJobs()` by their service `ComponentName` and cancel each by id; never `cancelAll()` (agy R9). T014b verifies this on the emulator, including Stage hooks that crash right after step 2 and during step 4.
4. Persist `denied` and `cleanup_pending=true` (`commit`); a failure follows §2. An upload that is already in flight on the network cannot be recalled. D5 measures whether any report created before withdrawal is delivered after the confirmation, and the result is disclosed in the policy (T015).
5. Depends on **T014-D4** (below). Under option (b): `FirebaseInstallations.getInstance().delete()`, the only SDK call after the cutoff. It is the deletion that T013c and the OWNER's D4 next steps made mandatory, and it exists to erase the FID. `Tasks.await` runs on a background thread only (never the main thread), with a 5 s limit. If it has not finished by then, the process is killed anyway, so nothing is left running (§T014-D1). The result (`fid_delete=ok|failed|timeout|interrupted`) is recorded locally without the ID.
6. Restart without further player input: start a dedicated restart Activity in a separate process (`android:process=":restart"`, the ProcessPhoenix pattern). It is launched while the app is still in the foreground, so background-activity-launch limits do not apply. Then kill the main process. The restart Activity relaunches `MainActivity` and finishes its own process. If the player has left the app in the meantime, no relaunch happens; the next manual start runs §4.1 normally (agy R3). On the next start, §4.1 runs the verified cleanup before anything else.

Before step 6 starts the `:restart` Activity, the app checks that it is still in the foreground; if it is not, it only kills the main process (agy R2-3). The native call resolves right after step 2, and the steps after it run asynchronously. From that moment until the kill (at most about 5 s), the WebView shows a non-dismissable "Wyłączanie raportów…" state, and every consent call is rejected. This is a progress state, not a choice, so §3's "no further UI wait" still holds: the player is not asked anything after confirming (agy R3).

**OWNER decision T014-D1:** what if the FID delete does not complete (offline, timeout)?
- **(a) Recommended:** accept and disclose. The Firebase privacy page says an FID is retained until the delete API is called and mentions no expiry for inactivity. The policy (T015) must say honestly that if the deletion does not complete (for example, withdrawal while offline), the previous installation ID may remain on Google's side. There is no later in-app path to delete that previous ID, because re-enabling creates a new one (R2-05). No automatic expiry is promised.
- **(b) Rejected:** re-initialising Firebase later without consent only to delete the FID. That is SDK activity without consent and conflicts with D4 = C (R1/T014-02).

**OWNER decision T014-D4** (R2-03; a real conflict between two requirements). Disabling components stops **future** transport work, but a DataTransport upload that the live process already took from the queue cannot be stopped from app code, except by killing the process. The SDK exposes no API to abort it.
- **(a) Kill immediately:** no FID delete in the old process. The in-flight window shrinks to the time until the kill (milliseconds). The FID always remains on Google's side and is disclosed, as in T014-D1(a). This conflicts with the OWNER's D4 next step "`FirebaseInstallations.delete()` przy wycofaniu".
- **(b) Recommended:** keep the FID delete with its ≤5 s cap, as the OWNER's D4 next steps require. The cost: during those ≤5 s, a report that was **created under valid consent** and already taken from the queue may finish uploading. No report created after the cutoff can be uploaded (steps 1–3). The window is measured by D15 (forced job run just before withdrawal) and disclosed in T015.
- Either option needs OWNER confirmation before T014b starts.

### 4.4 No-init cleanup (withdrawal, upgrade, re-enable)
Delete these paths without starting the SDK. The categories were confirmed by the spike POST inventory (`.crashlytics.v3`, `firebaseSessions`, `FirebaseHeartBeat`, `PersistedInstallation`, `generatefid.lock`, DataTransport) and the T013a files. **T014a result:** the exact list below is the diff between the PRE and POST app-data inventories of run 46738504770. Nothing else appeared, apart from WebView data that the app already had before consent:
- `files/.crashlytics.v3/` (whole directory)
- `files/datastore/firebaseSessions/` (whole directory)
- `files/datastore/FirebaseHeartBeat*.preferences_pb` (one file; the name encodes the app id, so it is matched by prefix in code and listed exactly in backup rules)
- `files/generatefid.lock`
- `no_backup/PersistedInstallation.*.json` (one file, the FID; never backed up anyway)
- `databases/com.google.android.datatransport.events` and `…events-journal` (plus `-wal`/`-shm` if present)
- `shared_prefs/com.google.firebase.crashlytics.xml`

The transport components stay disabled (§4.7) and this app's JobScheduler jobs are cancelled **before** any file is deleted, so no transport work can run during cleanup. The cleanup then **verifies** that no listed path remains; only then is it a success (§4.1). The exact list is taken from the redacted inventory in the Test C artifact and asserted by the emulator test. Unknown Firebase-like paths make the test **fail** instead of being silently ignored. The cleanup must be idempotent and must not touch the app's own data (WebView, Supabase session, audio, consent prefs).

### 4.5 Upgrade from the current `main` build
Installs of the current `main` build (versions with `FirebaseInitProvider`, collection off) already have SDK session files. The first start of the T014 build finds them with state `unset` → `cleanup_pending` path → cleanup → prompt.
- This mainly affects internal testers of post-#1308 builds (T014a confirms which Play builds contain #1308). It is still tested.

### 4.6 Re-enable after withdrawal
State `denied` → grant (§4.2), including the verified-cleanup precondition, so nothing from the withdrawn period can be uploaded after re-enable. A new FID is generated, which is expected and disclosed.

### 4.7 Gate component and transport component kill switch (R1/T014-03, R2-02, R2-04)
A **gate component** (a no-op disabled-by-default `activity-alias` or receiver generated by `configure-android.mjs`) is enabled only by an explicit, successful grant and disabled at the start of every withdrawal. The system stores its enabled state outside the app's data, so it remains a valid withdrawal record even if the app's prefs write fails. §4.1 never enables it on its own.

The merged manifest declares DataTransport entry points, which T014a pins from the APK with `aapt2`:
- `com.google.android.datatransport.runtime.scheduling.jobscheduling.JobInfoSchedulerService`;
- `com.google.android.datatransport.runtime.scheduling.jobscheduling.AlarmManagerSchedulerBroadcastReceiver`;
- `com.google.android.datatransport.runtime.backends.TransportBackendDiscovery`;
- any Firebase component services.

Whenever the state is not a verified `granted`, `PackageManager.setComponentEnabledSetting(..., COMPONENT_ENABLED_STATE_DISABLED, DONT_KILL_APP)` disables them, so the system cannot start them for queued work, even after an upgrade or reboot. They are enabled only in §4.1/§4.2 just before init. The component state is checked at every start. A manifest-level default (`android:enabled="false"` via `configure-android.mjs`) makes a **fresh install, or an upgrade from a build that never enabled these components**, start disabled before any code runs. An upgrade from a `granted` build keeps the earlier `ENABLED` override in PackageManager and relies on §4.1 (agy R7).

## 5. JS / bridge contract
- `PokerDiagnostics.getConsent()` → `{eligible, state, version, firebaseInitialized, saveFailed}`. `state` is the **effective** state (agy R5):
  - a disabled gate with `withdrawn_marker` ⇒ `denied`;
  - a disabled gate with prefs `granted` and no marker (restore) ⇒ `unset`;
  - an older `version` ⇒ `unset`.

  `saveFailed` is true when the last withdrawal or its reconcile could not be written, so the Account toggle shows "off" with the note.
- `PokerDiagnostics.setConsent({granted:true})` → grant.
- `PokerDiagnostics.setConsent({granted:false})` → withdrawal (resolves right after the cutoff, step 2; the progress state is shown immediately, while steps 3–6 run) or plain refusal (`unset` → `denied`, no SDK, no restart needed). A plain refusal also disables the gate component and writes the marker, so the gate never stays enabled with `denied`, e.g. after a version-bump re-prompt (agy R10).
- The Stage `window.PokerDiagnosticsQa` hook stays Stage-only and stripped from Production (as in #1405).

## 6. Verification (emulator QA, extends Test C in #1406)
Every scenario is fail-closed and uses the same evidence types as Test C: recursive app-data inventory, DNS/SNI per window with a positive internet control, logcat, and the Crashlytics console via the read-only key.

| ID | Scenario | Pass criteria |
|---|---|---|
| D1 | Fresh install → prompt → **No, thanks** → self-test, crash, relaunch | 0 SDK files, 0 diagnostics traffic, 0 console events; state `denied`; no prompt at next start |
| D2 | Fresh install → Back without a choice | as D1, but state `unset` and the prompt returns at the next cold start |
| D3 | **Grant** via prompt → self-test, crash, relaunch | 1 FATAL + selftest in the console after consent, nothing before (Test C equivalent) |
| D4 | Granted → **withdraw** in Account (confirm) → automatic restart via `:restart` | after the cutoff no new report reaches the console; the only diagnostics traffic is the FID delete call (option b) or none (option a); after restart: gate disabled, 0 SDK files, transport components disabled, `fid_delete` recorded |
| D4a | Variants: Stage-hook crash right after the cutoff (step 2), and crash during the prefs write (step 4); the harness relaunches (steps 5–6 never run) | after the relaunch: gate disabled, effective state `denied` (reconciled), 0 SDK files, transport disabled; `fid_delete` **not** required (recorded as not executed); the crash never reaches the console |
| D4b | Forced kill between steps 1 and 2 | consent still in effect after relaunch (toggle "on"), no report of that crash in the console. Expected |
| D15 | Online in-flight variant: granted, a report queued, forced job run (`cmd jobscheduler run -f`), withdrawal confirmed while the upload is observed to have started | classifies the result: an upload that started **before** the cutoff may complete (option b only, measured and disclosed in T015); a report **created after** the cutoff is never delivered; measured window ≤ the 5 s cap |
| D5 | Granted → go **offline** → crash (report queued) → relaunch offline → withdraw → back online, plus a forced job run (`cmd jobscheduler run -f`) | the report created before withdrawal is never delivered (console, by issue/event time); no `crashlyticsreports-pa` traffic after the confirmation |
| D6 | Withdrawn → restart → **re-enable** | events after re-enable only; nothing from the withdrawn period |
| D7 | **Upgrade**: install the current `main` APK → run and crash (legacy files + queued transport work) → install the T014 APK over it (same signature) → **system-triggered start first** (`cmd jobscheduler run -f` / broadcast) before opening the lobby | no transport component can run (disabled); the first start removes legacy files before the prompt; with no choice, 0 diagnostics traffic |
| D10 | Injected consent-write failure (Stage test hook) on grant and on withdrawal; for withdrawal also a reconcile failure at the next start | grant: SDK not started, error shown; withdrawal: normal restart, gate disabled ⇒ `denied` despite stale prefs, SDK off, no diagnostics traffic after the cutoff except the option-(b) FID call; a reconcile failure keeps the SDK off and shows the "saving failed" note |
| D11 | Backup/transfer restore of a `granted` install (`bmgr` backup + restore onto a fresh install) | the restored install is `unset`, with no SDK files, no traffic and the prompt shown |
| D12 | Granted → kill → cold start **without** re-granting → self-test | the self-test non-fatal reaches the console (the reporter is attached on start) |
| D13 | Injected cleanup failure (Stage test hook) → grant attempt | grant refused, SDK stays off, cleanup retried next start |
| D14 | Grant twice in a row (and grant while Firebase is running) | second call is a no-op; no cleanup; SDK files and queue intact |
| D8 | Production-channel artifact (eligibility `false`) | no prompt; a **direct** bridge call `setConsent({granted:true})` is rejected natively, the state stays unchanged and there are no SDK files or traffic; Stage QA hook absent (static + package tests) |
| D9 | Consent version bump: a `granted` install with queued transport work (offline crash) is upgraded to a build with a higher consent version → **system-triggered job start** before opening the app → then answer the prompt, once with "No, thanks" and once (fresh run) with "I agree" | before answering: 0 diagnostics traffic (an empty queue file may reappear), components disabled; "No, thanks" ⇒ `denied`, gate disabled, SDK off; "I agree" ⇒ events after consent only, nothing from the queued pre-upgrade report |

- **D7 needs a stable signing key** across the two APKs. Either the QA job builds both from source in one run with the same debug keystore, or the OWNER provisions a QA-only debug keystore secret. **OWNER decision T014-D2.** Recommended: one QA job builds both, so no new secret is needed.
- **SDK update rule:** any change to the pinned Firebase versions must re-run D1–D15 before merge.

## 7. Tasks (replace T014 in `tasks.md`)
- **T014a:** verify that guests and offline players can reach `account.html`, and choose the toggle location. Pin the exact cleanup path inventory from the Test C artifact, and audit all providers and DataTransport/Firebase components in the merged manifest (§4.1, §4.7).
- **T014b** (agy, Stage-gated):
  - native consent store;
  - `PokerApplication` init and no-init cleanup;
  - grant, refusal and withdrawal with restart;
  - FID delete, JobScheduler cancel and transport component kill switch (§4.7);
  - backup/transfer exclusion rules (§2);
  - Stage-only failure-injection and crash hooks for D4a/D4b/D10/D13;
  - eligibility flag;
  - fundamental unit tests.
- **T014c** (agy): first-launch dialog and Account toggle (EN/PL, existing dialog pattern), Stage draft text.
- **T014d** (agy, stacked on #1406 or its successor): emulator scenarios D1–D15 in `Android Diagnostics QA`.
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
- **T014-D3:** controlled restart on withdrawal (§4.3). Recommended: yes. Without a restart, the Crashlytics handler stays live in the old process.
- **T014-D4:** FID delete in the old process vs the in-flight upload window (§4.3). Recommended (b): keep the delete with the ≤5 s cap, and disclose.
