# Stage RTDN status · R2

R1 findings accepted by OWNER. R2 proposes read-only status as the first slice. Plan acceptance, implementation GO, and IAM activation/live verification are separate gates.

- The coordinating agent can read the single Stage RTDN subscription through the existing GitHub App and GitHub Actions and report push status and effective configuration without using Cloud Shell or OWNER credentials.
- The result identifies the exact subscription and topic, reports OFF or recognized ON, and marks malformed or unexpected state UNKNOWN. UNKNOWN cannot authorize checkout, RTDN writes or a retry.
- VC8 uses existing supervised Cloud Shell toggles and the existing Stage recovery heartbeat. Carry forward all previous PASS evidence and run only outstanding cases under the separate VC8 approval.
- Any future toggle plan must use one scoped OWNER approval covering ON and the subsequent OFF, with fresh runner proof, a fresh deploy identity per window, stale-request rejection and coordinated emergency OFF. No mutation capability is included in this slice.
- No Production, new VPS service, MCP, database, public heartbeat endpoint, persistent watcher, static Google key, or changes to Preview/APK runtime files.
