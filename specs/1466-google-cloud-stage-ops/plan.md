# SpecKit plan · #1466 R2

## Scope and decision

Use one fixed status workflow and one read-only credential. Existing Preview provenance and Stage heartbeat infrastructure remain the workflow for the supervised VC8 window. Defer automation of ON/OFF because the existing trusted heartbeat lacks a machine-readable read path available to Actions without widening access or changing runtime. See [research](research.md) and [status contract](contracts/status.md).

## Technical context

Add, only after OWNER GO, `.github/workflows/google-cloud-stage-ops.yml`, `scripts/ops/google-cloud-stage-ops.mjs`, and `docs/google-cloud-stage-ops.md`. Reuse App/ghx dispatch, original actor/triggering actor and attempt-1 preflight patterns from `scripts/ops/play-stage-write.mjs::verifyDispatch` and `scripts/ops/netlify-preview-config.mjs::readRequest`. Reuse their main-only Environment policy and fail-closed readback conventions. Existing approval helpers apply to any later window write, as detailed in research. A GitHub-hosted runner with Node built-in fetch calls the single Pub/Sub REST GET. No shared framework or modifications to the existing Play Stage Write and Netlify workflows.

Use one dedicated main-only, no-bypass status Environment and one Stage reader service account. In Google WIF require the numeric repository and OWNER IDs, exact `workflow_ref`, `refs/heads/main`, `workflow_dispatch` and exact Environment subject. Bind the exact federated subject in a dedicated pool to the reader SA via Workload Identity User. Grant only `pubsub.subscriptions.get` in a custom role bound on `projects/arcade-hub-stage-1100/subscriptions/play-support-stage-rtdn`. Verify effective permissions, including inherited roles, under separate OWNER bootstrap approval. No writer identity or actAs role. Pin the auth action and checkout to reviewed SHAs. Use two jobs. The preflight job has no Environment or OIDC permission and checks exact repo/ref/event/actor IDs, attempt 1 and current main. The status job requires successful preflight via `needs`, rechecks current main before auth, and alone gets the status Environment and job-local OIDC. Keep the token only in the GET step with credential file creation and export disabled. Neither job checks out an input ref.

Pin the exact topic from the approved subscription bootstrap record before activation. Stop if authority, provider response or target is ambiguous. Follow [quickstart](quickstart.md) for proof and [tasks](tasks.md) for ordering.

## Constitution check

- One read-only Stage workflow using existing dispatch and provider APIs. No shared abstraction, alternate runtime or deployment.
- No write authority, secrets in receipts, payment, migration, Stage or Production mutation in planning or CI. Provisioning and live verification have separate OWNER gates.
- Provider subscription is authoritative for RTDN delivery configuration. Runtime heartbeat remains authoritative for runner readiness. A status receipt never serves as a liveness or purchase authorization receipt.
- Verify with the focused Node test command in quickstart. Cover only target/dispatch checks, response classification and fail-closed error behavior. No WS, deployable app, UI, APK or DB changes.
