# Feature Specification: Unified consent onboarding and privacy center

**Feature Branch**: `1427-consent-center`

**Created**: 2026-12-03

**Status**: Draft (clarified)

**Input**: User description: "#1427 — players currently meet optional consents in different places and at different times (crash reports in a one-off prompt, Google profile photo deep in Account, website analytics in a separate banner). Create one consent screen at first use and one place in Account where every optional consent can be seen and changed. Mandatory roadmap gate for the strategic goal (#1140)."

## Clarifications

### Session 2026-12-03

- **Q: How does the Google photo appear on the Android consent screen?**
  - A: As a consent switch only, with no photo preview. The player can decide before signing in. If they agreed, the photo is fetched automatically at their next Google sign-in, with no extra "Confirm with Google" step.
- **Q: When is the screen shown?**
  - A: At first app launch. A separate photo question after sign-in is not needed, because the photo choice is already made on the screen.
- **Q: What about players who used the app before this change?**
  - A: Everyone without a completed consent screen sees the full screen once, including existing installations. The app is unreleased and has no real users, so the simplest rule wins. The switches show the currently stored choices.
- **Q: What does "Accept all" cover?**
  - A: Every consent listed on the screen, including items scrolled out of view.
- **Q: Does the website get the privacy section too?**
  - A: Yes.
- **Q: Where is a photo choice made before sign-in kept?**
  - A: On the device only, until the next Google sign-in uses it. There is no server change for that.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - One consent screen at first app launch (Priority: P1)

A player opens the Android app and sees a single screen that lists every optional consent:
- crash and error reports;
- use of their Google profile photo.

Each consent has:
- a short explanation;
- a link to the Privacy policy;
- its own switch.

The player can accept everything, reject everything, or choose item by item.

**Why this priority**: It replaces today's single-purpose crash-report prompt. It is the core of the OWNER's request, and every player sees it first.

**Independent Test**: Install the Stage app fresh and open it. One screen appears with all consents off. "Reject all", "Accept all" and "Save choices" each store exactly the shown choice, which can be checked in Account.

**Acceptance Scenarios**:

1. **Given** a fresh installation, **When** the app opens, **Then** one consent screen lists all optional consents, every switch is off, and nothing is collected before the player acts.
2. **Given** the consent screen, **When** the player taps "Reject all", **Then** every listed consent is stored as refused, and the screen does not return.
3. **Given** the consent screen, **When** the player taps "Accept all", **Then** every listed consent is switched on and saved, including the ones not visible without scrolling.
4. **Given** the consent screen, **When** the player closes it or presses Back without choosing, **Then** nothing is stored, and the screen appears again at the next app start.
5. **Given** the consent screen, **When** the player opens the Privacy policy link and comes back, **Then** the screen is shown again.
6. **Given** saving fails, **When** the player taps a save button, **Then** an error is shown, nothing is reported as saved, and the player stays on the screen.
7. **Given** an installation that existed before this change, **When** the app opens, **Then** the screen is shown once, and the switches show the choices already stored.

---

### User Story 2 - Privacy and consents section in Account (Priority: P1)

A player opens Account and finds one "Privacy and consents" section. It lists each optional consent that applies to the app or website, with its current state. The player can grant or withdraw each one there, and withdrawing takes no more effort than granting.

**Why this priority**: Withdrawal must be as easy as consent, and players need one place to review it.

**Independent Test**: In Account, every row shows the stored state. Changing a row and reloading Account shows the new state.

**Acceptance Scenarios**:

1. **Given** the Android app, **When** the player opens Account, **Then** the section shows a crash-report row and a Google photo row with their current state.
2. **Given** the website, **When** the player opens Account, **Then** the section shows the Google photo row and a website analytics row, and no crash row.
3. **Given** a consent is on, **When** the player withdraws it in the section, **Then** the existing confirmation runs and the row then shows "Off", in at most 2 taps.
4. **Given** a guest who agreed to the photo on the consent screen, **When** they open Account, **Then** the photo row says the photo will be used after a Google sign-in, and they can withdraw that choice.
5. **Given** the photo state cannot be read, **When** the section is shown, **Then** the row says the state is unavailable and offers a retry. It never shows "Off".

---

### User Story 3 - Google photo fetched at sign-in (Priority: P2)

A player who agreed to the photo on the consent screen signs in with Google. Their Google photo becomes their avatar without any further step. A player who refused, or never agreed, gets no photo.

**Why this priority**: It completes the unification (the OWNER's choice) and removes the second Google confirmation. It needs a Google sign-in, so it is less frequent than US1 and US2.

**Independent Test**: On a fresh Stage install, agree to the photo, then sign in with Google. Account shows the photo as the avatar and the consent as granted. Repeat with the photo refused: no photo is imported.

**Acceptance Scenarios**:

1. **Given** the photo consent was given before sign-in, **When** the player signs in with Google, **Then** the photo is imported once and the consent is recorded with the notice text they saw.
2. **Given** the photo consent was refused or never given, **When** the player signs in with Google, **Then** nothing is imported.
3. **Given** the photo notice text changed between the choice and the sign-in, **When** the player signs in, **Then** nothing is imported, and Account asks for the photo consent again.
4. **Given** the import fails (no photo, network error), **When** the player opens Account, **Then** the photo row shows "Off" with the reason, and switching it on retries.
5. **Given** a signed-in player switches the photo on later (in Account or on the consent screen), **When** they confirm, **Then** the app obtains a fresh Google confirmation in one step and imports the photo.
6. **Given** a pending photo consent was used by one Google account, **When** a different Google account signs in on the same device, **Then** that account's photo is not imported.

---

### User Story 4 - Website analytics in the privacy section (Priority: P3)

On the website, the section includes a website analytics row that opens the existing analytics consent manager.

**Why this priority**: Analytics already has its own manager. Linking it completes the "one place" goal at minimal cost.

**Independent Test**: On the website, open Account and use the analytics row action. The existing manager opens.

**Acceptance Scenarios**:

1. **Given** the website Account page, **When** the player taps "Manage analytics", **Then** the existing analytics consent manager opens.
2. **Given** the Android app, **When** the player opens Account, **Then** no analytics row is shown.

---

### Edge Cases

- **Photo import disabled for the environment, or the notice cannot be read:** the photo row is not listed, and "Accept all" covers the remaining items.
- **Crash-report choice fails to save:** no other choice from the same save is applied.
- **Photo consent withdrawn but the stored copy not yet deleted:** the Account row shows "Deletion pending".
- **Language switch (EN/PL):** all texts update.
- **Android Back with a confirmation open:** the confirmation closes and nothing else happens.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Android app MUST show one consent screen instead of the separate crash-report prompt. It lists every available optional consent (crash reports, and the Google photo when photo import is available), each with its own switch.
- **FR-002**: The screen MUST offer "Reject all", "Accept all" and "Save choices" with equal visual prominence. "Accept all" and "Reject all" apply to every listed item. No item may be pre-selected on a fresh installation.
- **FR-003**: Closing the screen or pressing Back MUST store nothing, and the screen MUST return at the next app start. Returning from a Privacy policy link MUST show the screen again.
- **FR-004**: A failed save MUST show an error, report nothing as saved, and apply no other choice from the same save.
- **FR-005**: The screen MUST be shown until the player makes an explicit choice once, including on installations that existed before this change. The switches MUST show any already stored choice.
- **FR-006**: Account MUST contain one "Privacy and consents" section on Android and on the website. It lists each applicable consent with a state matching what is stored, including the pending, deletion-pending and unavailable states.
- **FR-007**: Withdrawing any consent from the section MUST take at most 2 taps, including the existing confirmation.
- **FR-008**: A photo consent given before sign-in MUST be kept only on the device and used by the next Google sign-in only. On that sign-in the photo is imported and the consent recorded with the notice version that was shown. The pending choice MUST then be cleared, whatever the outcome.
- **FR-009**: The photo import MUST still prove that the Google account belongs to the signed-in player. A failed proof MUST import nothing.
- **FR-010**: A signed-in player switching the photo on MUST be able to complete it with one Google confirmation, with no separate reconnect step.
- **FR-011**: The website section MUST link the existing analytics consent manager. The Android section MUST NOT show analytics.
- **FR-012**: All new texts MUST be in English and Polish. The photo notice text MUST be the existing approved text.
- **FR-013**: The Privacy policy MUST describe the photo consent on the consent screen and the import at the next Google sign-in, through the standard policy update process, before Production release. The Google Play Data safety answers do not change.

### Key Entities

- **Crash-report consent**:
  - per installation;
  - unset, granted or refused;
  - exists (#1306).
- **Google photo consent**:
  - per account, on the server;
  - granted with a notice version, or none;
  - a stored copy may remain until deletion is confirmed;
  - exists.
- **Pending photo choice** (new):
  - per device;
  - the player's photo decision made before sign-in, with the notice version shown;
  - consumed and cleared by the next Google sign-in.
- **Consent screen completion** (new):
  - per device;
  - records that the player made an explicit choice on the screen;
  - it is not a consent.
- **Website analytics consent**:
  - per browser;
  - existing manager.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A player can grant or refuse all optional consents from one screen with one tap, in under 30 seconds.
- **SC-002**: A player who agreed to the photo has it as their avatar right after the Google sign-in, with no additional confirmation, in 100% of successful sign-ins.
- **SC-003**: 100% of Account rows match the stored state in every checked scenario (fresh, granted, refused, pending, withdrawn, deletion pending, read error).
- **SC-004**: Withdrawing any consent from Account takes at most 2 taps.
- **SC-005**: No consent is recorded and no photo is imported without an explicit player choice, in every checked scenario, including close, Back, save failure and a second account on the same device.
- **SC-006**: All existing #1306 crash-report consent scenarios still pass.

## Assumptions

- Crash reports remain Android-only, and analytics website-only.
- The Stage app signs in with Google through the browser and the Production app signs in natively. Both must support the import at sign-in.
- Existing mechanisms are reused: the #1306 crash consent and withdrawal, the photo import, consent record, notice and withdrawal, the analytics manager, the dialog style and the EN/PL texts.
- The Privacy policy wording update (FR-013) follows the standard legal update process with OWNER acceptance. Data safety is unchanged: same data, same purpose.
- Out of scope:
  - new consent purposes;
  - replacing the analytics manager;
  - any Production deployment or configuration, which needs a separate OWNER GO.
