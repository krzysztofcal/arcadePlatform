# Production WS supporter badge projection

Prepared for separate OWNER approval. This uses the existing T025 role, projection routine, protected systemd environment and standard WS workflow. It requires no schema migration, new service or Preview catalog operation.

## 1. Read-only preflight

- Verify Production project `otbqfijerkieoxwpxjnm`, database system ID `7575202818581710058`, the T025 receipt, and that Production WS is healthy. Confirm the VPS and successful GitHub deploy agree on its running release.
- Verify `arcade_ws_runtime` is NOLOGIN, passwordless, NOINHERIT, NOBYPASSRLS, has no elevated flags or memberships, and has zero sessions. It must have USAGE on `arcade_ws_api` and EXECUTE on its projection routine, with no access to the private or Billing API schemas. Stop on drift.
- On the VPS, inspect only systemd environment-file paths and the presence of the projection variable. Confirm the two existing Production sources are `/etc/arcadeplatform/ws-server.env` and `/etc/arcadeplatform/ws-production-signing.env`. Confirm neither source defines `PLAY_SUPPORT_WS_DB_URL` and neither the proposed file nor drop-in below exists. Keep both existing files byte-for-byte intact. The main file is protected by the account-deletion manifest.
- Check the release queue and restart-gate status. A running service normally reports that hold/drain is inactive before the authorized workflow starts. Do not start a parallel release or manually drain.

## 2. Configure under explicit OWNER GO

In the existing trusted Production admin `psql -X -v ON_ERROR_STOP=1` session, use this block. Use a fresh password from the OWNER password manager, e.g. 64 random hex characters. Enter it only at the two hidden prompts. Store it privately until the VPS setup is verified. This changes only the existing projection role.

```sql
BEGIN;
SET LOCAL lock_timeout = '2s';
SET LOCAL statement_timeout = '15s';
DO $check$
BEGIN
  IF current_user <> 'postgres'
     OR (SELECT system_identifier::text FROM pg_control_system()) IS DISTINCT FROM '7575202818581710058'
     OR NOT EXISTS (
       SELECT 1 FROM pg_authid
       WHERE rolname = 'arcade_ws_runtime' AND NOT (rolcanlogin OR rolinherit OR rolbypassrls OR rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication)
         AND rolpassword IS NULL
     )
     OR EXISTS (SELECT 1 FROM pg_auth_members WHERE member = 'arcade_ws_runtime'::regrole)
     OR EXISTS (SELECT 1 FROM pg_stat_activity WHERE usename = 'arcade_ws_runtime')
     OR NOT has_schema_privilege('arcade_ws_runtime', 'arcade_ws_api', 'USAGE')
     OR NOT has_function_privilege('arcade_ws_runtime', 'arcade_ws_api.play_support_public_projection(uuid[])', 'EXECUTE')
     OR has_schema_privilege('arcade_ws_runtime', 'private', 'USAGE')
     OR has_schema_privilege('arcade_ws_runtime', 'arcade_play_api', 'USAGE')
  THEN RAISE EXCEPTION 'STOP: Production projection role preflight mismatch';
  END IF;
END
$check$;
\password arcade_ws_runtime
ALTER ROLE arcade_ws_runtime LOGIN;
COMMIT;
```

On the VPS use the existing OWNER root route. Use the same verified **Production eu-west-3 pooler host** as Step C, port **6543**, and the login `arcade_ws_runtime.otbqfijerkieoxwpxjnm`. Paste the complete DSN at the hidden prompt. Format it as `postgresql://arcade_ws_runtime.otbqfijerkieoxwpxjnm:PASSWORD@VERIFIED_POOLER_HOST:6543/postgres?sslmode=verify-full`. The block tests it with the running release's PostgreSQL client code in a read-only transaction before installing it. Empty inputs to the projection return no user records. Preserve the existing environment files and do not echo the DSN.

```bash
(
  set +x
  set -euo pipefail
  umask 077
  test "$(id -u)" = 0
  env_file=/etc/arcadeplatform/ws-production-play-support.env
  dropin=/etc/systemd/system/ws-server.service.d/60-play-support-projection.conf
  for p in "$env_file" "$dropin"; do
    test ! -e "$p" && test ! -L "$p" || { echo "STOP: projection configuration already exists"; exit 1; }
  done
  test -d "${dropin%/*}"
  for p in /etc/arcadeplatform/ws-server.env /etc/arcadeplatform/ws-production-signing.env; do
    test -f "$p" && test -r "$p"
    if grep -Eq '^[[:space:]]*PLAY_SUPPORT_WS_DB_URL[[:space:]]*=' "$p"; then
      echo "STOP: existing projection variable"
      exit 1
    else
      test "$?" = 1
    fi
  done
  read -rsp 'Production projection DSN: ' dsn
  printf '\n'
  printf '%s' "$dsn" | /usr/bin/node --input-type=module -e '
    import {readFileSync} from "node:fs";
    import postgres from "/opt/ws-server/current/node_modules/postgres/src/index.js";
    const dsn = readFileSync(0, "utf8");
    if (!/^postgresql:\/\/arcade_ws_runtime\.otbqfijerkieoxwpxjnm:[a-f0-9]{64}@aws-[01]-eu-west-3\.pooler\.supabase\.com:6543\/postgres\?sslmode=verify-full$/.test(dsn)) {
      console.error("STOP: unexpected Production projection DSN shape");
      process.exit(1);
    }
    const sql = postgres(dsn, {max:1, prepare:false, connect_timeout:8});
    try {
      await sql.begin("read only", async tx => {
        const [r] = await tx`select current_user as principal,
          has_schema_privilege(current_user, ${"private"}, ${"USAGE"}) as private_access,
          has_schema_privilege(current_user, ${"arcade_play_api"}, ${"USAGE"}) as billing_access,
          (select count(*)::int from arcade_ws_api.play_support_public_projection(array[]::uuid[])) as projected`;
        if (r?.principal !== "arcade_ws_runtime" || r.private_access || r.billing_access || r.projected !== 0) throw new Error();
      });
      console.log("PROJECTION_READ_OK");
    } catch { console.error("STOP: restricted projection connection check failed"); process.exitCode = 1; }
    finally { await sql.end(); }
  '
  ( set -o noclobber; printf 'PLAY_SUPPORT_WS_DB_URL=%s\n' "$dsn" > "$env_file" )
  unset dsn
  ( set -o noclobber; printf '[Service]\nEnvironmentFile=%s\n' "$env_file" > "$dropin" )
  chmod 0644 "$dropin"
  systemctl daemon-reload
  systemctl show ws-server.service -p EnvironmentFiles --value | grep -Fq "$env_file"
  echo "PROJECTION_CONFIG_STAGED"
)
```

If any step fails or is interrupted, inspect the role and file presence before retrying. Do not weaken TLS, broaden the role, or use the Billing writer. If configuration was staged but the release fails, reconcile the workflow and hold state first. Under separate approval remove only the projection drop-in and file, reload systemd, and return the projection role to NOLOGIN/passwordless once no running process requires it. Any restart remains gated.

## 3. Restart after separate OWNER GO

After the T017 merge, prefer one standard WS Production run at the **then-current exact main SHA**. This loads the environment and supplies compatible WS evidence for the replacement WWW Candidate. If doing this before merge, the last verified running and main SHA is `f33b0a23154e4b3038a96e227a30890c4516ea49`; recheck before dispatch. Example dispatch with the independently approved full SHA already in `sha`:

```bash
gh workflow run ws-server-deploy.yml -R krzysztofcal/arcadePlatform --ref main -f releaseSha="${sha:?Set the approved exact main SHA}" -f confirmation="DEPLOY WS PRODUCTION ${sha}"
```

Approve `ws-production` in GitHub once the exact-SHA summary is ready. Let the workflow own prepare, drain, safety check, switch, restart and resume. Verify `RESUMED`, both health endpoints, release metadata and the live WS handshake. Check for new restricted-role connections or projection errors when normal profile reads occur. The empty-input DB check proves access, not visual badge rendering. A later authorized eligible badge fixture or purchase can verify the rendering end to end.
