# #1483 · Ordered work
## Setup and foundations
- [X] T001 Inventory existing owner and Stage scopes in docs/play-catalog.md and scripts/ops/play-stage-write.mjs. Record missing permissions without acquiring any.
- [X] T002 Preserve scripts/ops/play-catalog.json references, validate known one-time identities only and separate raw inputs from normalized evidence in scripts/ops/play-catalog.py.
## US1 · MVP exact review
- [X] T003 [US1] Bind exact offer, payload, regions version and policy in scripts/ops/play-catalog.py and present the private mobile diff.
- [X] T004 [US1] Add normalization, redaction and rejected mixed changes to tests/play-catalog.test.py.
## US2 · Controlled execution
- [X] T005 [US2] Constrain Stage mapping in scripts/ops/play-stage-write.mjs to existing approvals and supported shapes. Check the same baseline on final read.
- [X] T006 [US2] Add owner-only apply_reviewed_change to scripts/ops/play-catalog.py with strict operation-specific transport, interactive confirmation, drift check and readback.
- [X] T007 [US2] Simulate success, drift, timeout, lost response and authorization failure in tests/play-catalog.test.py and tests/play-stage-write.test.mjs.
## Final checks
- [X] T008 Document exact mobile steps, reconciliation and live checks outstanding in docs/play-catalog.md. Execute specs/1483-play-catalog-write/quickstart.md offline.
