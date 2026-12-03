# Feature Specification: Unified consent onboarding and privacy center

**Feature Branch**: `1427-consent-center`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "#1427 — players currently meet optional consents in different places and at different times (crash reports in a one-off prompt, Google profile photo deep in Account, website analytics in a separate banner). Create one consent screen at first use and one place in Account where every optional consent can be seen and changed. Mandatory roadmap gate for the strategic goal (#1140)."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - One consent screen at first app launch (Priority: P1)

A new player opens the Android app for the first time and sees a single screen that lists every optional consent that can be decided right now. Each consent has:
- a short explanation;
- a link to the matching part of the Privacy policy;
- its own switch, off by default.

The player can accept everything, reject everything, or choose item by item, and the choice takes effect at once.

**Why this priority**: The screen replaces today's single-purpose crash-report prompt. It is the main fix for the scattered consent experience that the OWNER reported, and it is the first thing every new player sees.

**Independent Test**: Install the Stage app fresh and open it. One screen appears with all available consents switched off. Each of "Reject all", "Accept all" and "Save choices" stores exactly the shown choice, which can be checked in Account afterwards.

**Acceptance Scenarios**:

1. **Given** a fresh installation, **When** the app opens, **Then** one consent screen appears, no consent switch is on, and nothing is collected before the player acts.
2. **Given** the consent screen, **When** the player taps "Reject all", **Then** every optional consent on the screen is stored as refused, and the screen does not return on later launches.
3. **Given** the consent screen, **When** the player taps "Accept all", **Then** every consent shown is switched on and saved. A consent that needs an extra confirmation (Google photo) continues to that confirmation and counts as granted only after it succeeds.
4. **Given** the consent screen, **When** the player closes it or presses Back without choosing, **Then** nothing is stored, and the screen appears again at the next app start.
5. **Given** the consent screen, **When** the player opens a Privacy policy link and comes back, **Then** the consent screen is shown again.
6. **Given** saving a choice fails, **When** the player taps a save button, **Then** an error is shown, nothing is reported as saved, and the player stays on the screen.

---

### User Story 2 - Privacy and consents section in Account (Priority: P1)

A player opens Account and finds one "Privacy and consents" section. It lists every optional consent that applies to the current app or website, with its current state. From there the player can grant or withdraw each one, and withdrawing takes no more effort than granting.

**Why this priority**: Consent must be as easy to withdraw as to give, and players need one place to review it. Without this section, the consent screen alone is not enough.

**Independent Test**: In Account, every consent row shows the same state as the system actually stores. Changing a row and reloading Account shows the new state.

**Acceptance Scenarios**:

1. **Given** a player in the Android app, **When** they open Account, **Then** "Privacy and consents" shows a crash-report row and a Google photo row, each with its current state.
2. **Given** a player on the website, **When** they open Account, **Then** the section shows the Google photo row and a website analytics row. There is no crash-report row.
3. **Given** crash reports are on, **When** the player withdraws them in the section, **Then** the existing confirmation and withdrawal flow runs and the row then shows "Off".
4. **Given** a guest or a player without a linked Google account, **When** they open the section, **Then** the Google photo row explains that a Google sign-in is needed, and offers no action that cannot work.
5. **Given** the photo state cannot be read (network error), **When** the section is shown, **Then** the row says the state is unavailable, offers a retry, and never claims "Off" or "Sign in".

---

### User Story 3 - Google profile photo choice in the same flow (Priority: P2)

A player signed in with Google can decide about using their Google profile photo from the consent screen or the privacy section. The notice they agree to is the same text as today. A player who signs in with Google for the first time after the first-launch screen is asked once about the photo, if they have not decided yet.

**Why this priority**: The OWNER asked why the photo consent is separate. Bringing it into the same flow completes the unification. It depends on a Google sign-in, so it is less frequent than US1 and US2.

**Independent Test**: Sign in with Google on the Stage app with no photo decision. The photo question appears once. Choosing "on" leads to the Google confirmation and the existing notice, and the photo becomes the avatar only after that succeeds. Choosing "off" stops the question from appearing again for this account on this device.

**Acceptance Scenarios**:

1. **Given** a Google-signed-in player with no photo decision, **When** the consent screen or the one-time question appears, **Then** it contains a photo switch, off by default.
2. **Given** the player switches the photo on and saves, **When** the flow continues, **Then** they reach the existing Google confirmation and photo notice, and the photo consent is stored only after a successful import.
3. **Given** the player switches the photo off and saves, **When** they open the app again, **Then** the photo question is not shown again for this account on this device. The photo can still be enabled later in Account.
4. **Given** the photo consent is granted, **When** the player withdraws it in Account, **Then** the existing withdrawal confirmation runs and the stored copy is deleted as today.

---

### User Story 4 - Website analytics in the privacy section (Priority: P3)

On the website, the "Privacy and consents" section includes a row for website analytics that opens the existing analytics consent manager.

**Why this priority**: Analytics consent already has its own manager on the website. Linking it from the section completes the "one place" goal at minimal cost.

**Independent Test**: On the website, open Account, then tap the analytics row action. The existing analytics consent manager opens, and the choice made there is kept.

**Acceptance Scenarios**:

1. **Given** the website Account page, **When** the player taps "Manage analytics", **Then** the existing analytics consent manager opens.
2. **Given** the Android app, **When** the player opens Account, **Then** no analytics row is shown, because the app has no analytics.

---

### Edge Cases

- **Existing installation with a crash decision but no photo decision:** the full screen is not shown again. Only the one-time photo question may appear, after a Google sign-in.
- **Player chooses crash reports earlier in the session, then signs in with Google:** the one-time photo question can still appear in that session.
- **Crash-report choice fails to save while the photo is switched on:** nothing continues to the photo step, and the error is shown.
- **Photo import is turned off for the environment, or the account has no Google link:** no photo switch is shown on the consent screen.
- **Photo consent was withdrawn but deletion of the stored copy is not yet confirmed:** the Account row shows "Deletion pending", not "Off".
- **Language switch (EN/PL) while the screen is open:** all texts update.
- **Android Back with a confirmation dialog open:** the dialog closes and nothing else happens.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Android app MUST show one consent screen at first launch instead of the separate crash-report prompt. It lists every optional consent decidable at that moment, each with its own switch that is off by default.
- **FR-002**: The consent screen MUST offer "Reject all", "Accept all" and "Save choices" with equal visual prominence. No consent may be pre-selected.
- **FR-003**: Closing the screen or pressing Back MUST store no consent. The screen MUST return at the next app start. Returning from a Privacy policy link MUST show the screen again.
- **FR-004**: A failed save MUST show an error, MUST NOT report the consent as saved, and MUST stop any further step in the same save.
- **FR-005**: Account MUST contain one "Privacy and consents" section on Android and on the website. It lists each applicable optional consent with a state that matches what is stored, including the pending and unavailable states.
- **FR-006**: Withdrawing any consent from the section MUST take no more steps than granting it, apart from the existing safety confirmation.
- **FR-007**: The Google photo consent MUST be recorded only after a successful photo import, with the current photo notice text. Its withdrawal MUST use the existing withdrawal and deletion.
- **FR-008**: A Google-signed-in player with no photo decision MUST be asked about the photo at most once per account per device, unless they close the question without choosing.
- **FR-009**: Existing decisions MUST be kept on update. No player may be opted in without an explicit action.
- **FR-010**: The website section MUST link the existing analytics consent manager. The Android section MUST NOT show analytics.
- **FR-011**: All new texts MUST be available in English and Polish and follow the app's language setting.
- **FR-012**: The meaning of the processing disclosed in the Privacy policy and the Google Play Data safety form MUST NOT change.

### Key Entities

- **Crash-report consent**:
  - per app installation;
  - states: unset, granted, refused;
  - already exists (#1306).
- **Google photo consent**:
  - per account;
  - granted with a notice version, or none;
  - a stored photo copy may still exist after withdrawal until deletion is confirmed;
  - already exists.
- **Website analytics consent**:
  - per browser;
  - managed by the existing website consent manager;
  - already exists.
- **Photo question marker** (new):
  - per account per device;
  - records only that the player already answered the one-time photo question ("declined" or "continued to Account");
  - it is not a consent.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new player can grant or refuse all optional consents from one screen with a single tap, in under 30 seconds.
- **SC-002**: 100% of consent rows in Account show the same state as stored, in every checked scenario (fresh install, granted, refused, withdrawn, deletion pending, read error).
- **SC-003**: Withdrawing any consent from Account takes at most 2 taps, including the confirmation.
- **SC-004**: No consent is ever recorded without an explicit player action in any checked scenario, including close, Back and save failure.
- **SC-005**: All existing crash-report consent scenarios from #1306 still pass with no regression.

## Assumptions

These are the recommended defaults. They are pending OWNER confirmation through `$speckit-clarify`, and a different answer changes the plan.

- **A1 (photo on the screen):** the photo switch on the Android consent screen hands over to the existing Account photo flow with the Google confirmation. There is no new native Google authorization.
- **A2 (when to ask):** the screen is shown at first launch. The one-time photo question follows the first Google sign-in when the photo is undecided.
- **A3 (existing players):** players who already decided about crash reports do not see the full screen again. They get at most the one-time photo question.
- **A4 ("Accept all"):** the button applies only to the consents shown. A photo consent still needs the Google confirmation.
- **A5 (website):** the privacy section is also added to the website Account page.
- **A6 (photo question marker):** the marker is kept on the device only. There is no server change.
- Crash reports remain Android-only, and analytics remain website-only.
- Existing mechanisms are reused: the #1306 crash consent and withdrawal, the Google photo import, notice and withdrawal, the website analytics manager, the existing dialog style and the EN/PL texts.
- No Privacy policy wording change is expected. If OWNER review of the screen wording reveals a disclosure change, it follows the standard policy update process.
- Out of scope: new consent purposes, replacing the website analytics manager, any Production release (that needs a separate OWNER GO).
