# Daily poker missions production rollout (#798)

## T020 — prepare and install with missions off

The single Production replacement covers Stage versions 20261216150000 and 20261216160000 atomically. It adds five tables, two invoker functions, eleven catalog rows, one disabled settings row and the ledger enum label. It records only 20261216170000. Never replay Stage history or run a generic database push.

Use the [Production operator procedure](../../docs/operations.md) with the direct Production connection as postgres. Before requesting exact-file OWNER GO, verify the reviewed commit is on main, verify the SHA-256 against the replacement entry in `supabase/production-migrations/manifest.json`, and inspect the target read-only.

```sql
select current_user, (select system_identifier::text from pg_control_system()) as system_id,
       count(*) as versions, max(version) as latest,
       encode(sha256(convert_to(string_agg(version,',' order by version),'UTF8')),'hex') as history
from supabase_migrations.schema_migrations;
select to_regclass('private.poker_mission_settings') as settings,
       exists(select from pg_enum where enumtypid='public.chips_tx_type'::regtype
              and enumlabel='POKER_MISSION_REWARD') as has_reward;
```

Require postgres, system 7575202818581710058, 75 versions ending at 20261216085029, history `41d1ede76be2a6d6ba14fa16bf4970cdeecafff32072e082afcaaa36ba2ef826`, null settings and false reward. Verify the WS and Netlify database roles still have the required access (postgres or service_role with BYPASSRLS). Stop on drift or uncertainty.

Only after separate exact-file OWNER approval, set APPROVED_SHA to the approved digest and use the reviewed checkout. Do not share the DSN or run this through a transaction pooler.

```bash
file=supabase/production-migrations/20261216170000_poker_missions_production.sql
test "${#APPROVED_SHA}" -eq 64 &&
test "$(sha256sum "$file" | cut -d' ' -f1)" = "$APPROVED_SHA" &&
psql "${SUPABASE_PROD_DB_URL:?}" -X -v ON_ERROR_STOP=1 \
  -c "set chips.production_project_ref = 'otbqfijerkieoxwpxjnm'" \
  -c "set arcade.missions_confirmation = 'INSTALL MISSIONS OFF otbqfijerkieoxwpxjnm'" \
  -c "set arcade.missions_source_sha256 = '${APPROVED_SHA}'" \
  -f "$file"
```

Read back independently in a new connection, including after any lost response. Require 76 versions, exactly one matching `source_sha256=<approved digest>` receipt, the enum label, one settings row with false / 100 / 400 and 11 enabled catalog entries. Stop on any mismatch. Never retry an uncertain commit or drop data to reverse this change.

```sql
select count(*), max(version) from supabase_migrations.schema_migrations;
select name, statements from supabase_migrations.schema_migrations where version='20261216170000';
select 'POKER_MISSION_REWARD'::public.chips_tx_type;
select enabled, all_bonus, daily_cap,
       (select count(*) from private.poker_mission_catalog where enabled) as catalog
from private.poker_mission_settings where singleton;
```

## T021–T025 — separate decisions

1. After WS Production GO, use [WS Server Deploy](../../docs/ws-production-restart-gate.md) at the current main SHA. Require protected approval, safe restart and a verified active release. Check settlement health and absence of mission database errors.
2. Refresh the release train report against live WWW. Follow the [WWW procedure](../../docs/www-production-release.md) for a separately approved Candidate and OWNER Publish. Verify matching WS evidence, live build and the disabled authenticated missions response. Stop on drift.
3. Only after activation GO, change the singleton from disabled to enabled and read it back. The flag is global. Allow up to 60 seconds for WS to refresh its settings. With separate OWNER gameplay and payout authorization, confirm three missions, one eligible hand counted once, one reward and balanced ledger entries. Check the daily cap of 400 CH and reset at UTC midnight.
4. On counting, claim or ledger anomalies stop testing. Under OWNER authority disable the singleton, verify it is off and reconcile any in-flight claims before resuming. Preserve ledger and mission receipts. Use the component rollback procedures if needed.
5. The Android alpha release remains separate. Keep Algeria, Iran, South Korea, Libya, Qatar, Syria and Yemen excluded on every track. Do not appeal without a Korean GRAC rating. After 14 days evaluate SC-003 and SC-004.
