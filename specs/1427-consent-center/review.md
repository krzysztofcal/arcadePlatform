# Review: #1427 consent center (Spec Kit artifacts)

## Clarifications applied (OWNER, 2026-12-03)
- **D1:** photo consent on the consent screen, with the import at the next Google sign-in.
- **D2:** first launch; no separate photo question.
- **D3:** show the screen once to everyone (simplest).
- **D4:** "Accept all" covers every listed item.
- **D5:** the website section too.
- **D6:** the pending choice stays on the device.

## speckit-analyze (coordinator)

| Check | Result |
|---|---|
| FR-001…FR-013 → tasks | FR-001–005 → T004–T009; FR-006–007 → T001, T010–T013; FR-008–010 → T014–T020; FR-011 → T021–T022; FR-012 → T002, T008, T013, T022; FR-013 → T023 |
| SC-001…SC-006 | SC-002 → T017–T019 (the native path is end-to-end only on the Production internal track, research R14); SC-004 → T012; SC-005 → T004, T014–T016; SC-006 → T025 |
| Constitution | PASS (plan.md). Tests: backend proof rules and consent invariants in existing files only |
| Task format | 27 tasks, strict `- [ ] T### [P?] [US#] … path` |

## agy-review (gemini-4-hydrogen-high)

| Round set | Result |
|---|---|
| Draft (before Spec Kit) | 3 rounds: 11 accepted, 1 rejected |
| Spec Kit, first D1 | 3 rounds: 7 accepted, 1 rejected, then NO_FINDINGS |
| Spec Kit, new D1 | R1: 6 accepted (incl. 1 blocking: the pending choice could be inherited by another account, fixed by always clearing on the first signed-in load). R2: 1 accepted (channel detection through the existing `MobilePoker.nativeGoogle`). R3: NO_FINDINGS |

The review is advisory and is not a GO.

## Separate OWNER gates (outside this PR)
- Privacy policy a8 text acceptance and publication.
- Production `GOOGLE_PHOTO_ID_TOKEN_AUDIENCES`.
- Production AAB.
