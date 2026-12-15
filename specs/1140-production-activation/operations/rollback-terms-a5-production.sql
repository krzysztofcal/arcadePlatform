-- ROLLBACK of Terms a5 activation (#1140): return the active Production policy from 2026-12-15-a5 to 2026-12-10-a4.
-- Single statement, one implicit transaction (Supabase SQL editor / MCP execute_sql). Fails closed on any pin mismatch.
-- Requires explicit OWNER GO in the conversation. Existing receipts are kept; players re-accept in the existing dialog.
-- Reader pins (verified 2026-12-15): published WWW 5d17e570 serves both a5 documents byte-identical to the repo;
-- WS d70cde2d; Android Alpha 1.0.14 (VC15, source 569ce35e) bundles a5. Installed Alpha 1.0.13 lacks the a5 file:
-- its acceptance still works, only the in-app document link is missing until Play updates the app (OWNER-accepted).
DO $activation$
DECLARE
 approved_version constant text := '2026-12-10-a4';
 previous_version constant text := '2026-12-15-a5';
 history_hash constant text := '3809dd94e307c8d64916357b0732e3e12985c8e2f2c118c9d16fe4577f035b18';
 policy_before jsonb; policy_after jsonb;
 receipts_before text; receipts_after text; profiles_before text; profiles_after text; changed integer;
BEGIN
 SET LOCAL lock_timeout = '2s';
 SET LOCAL statement_timeout = '15s';
 IF (SELECT system_identifier::text FROM pg_control_system()) IS DISTINCT FROM '7575202818581710058'
 THEN RAISE EXCEPTION 'Not the Production database'; END IF;
 IF NOT pg_try_advisory_xact_lock(hashtextextended('profile-terms-production-activation',0))
 THEN RAISE EXCEPTION 'Concurrent Terms activation'; END IF;
 LOCK TABLE supabase_migrations.schema_migrations IN SHARE MODE;
 IF (SELECT count(*) FROM supabase_migrations.schema_migrations) <> 74
  OR (SELECT encode(sha256(convert_to(string_agg(version||':'||coalesce(name,'<NULL>'),E'\n' ORDER BY version),'UTF8')),'hex')
      FROM supabase_migrations.schema_migrations) IS DISTINCT FROM history_hash
 THEN RAISE EXCEPTION 'Unexpected Production migration history (expected 74, pinned hash)'; END IF;
 SELECT to_jsonb(p) INTO policy_before FROM private.profile_terms_policy p WHERE singleton = true FOR UPDATE;
 IF policy_before IS NULL OR (SELECT count(*) FROM private.profile_terms_policy) <> 1
  OR policy_before->>'version' IS DISTINCT FROM previous_version
  OR policy_before->'active' IS DISTINCT FROM 'true'::jsonb
 THEN RAISE EXCEPTION 'Expected Production a5/ON policy'; END IF;
 LOCK TABLE private.profile_terms_receipts IN SHARE MODE;
 IF (SELECT count(*) FROM private.profile_terms_receipts) > 1000 OR (SELECT count(*) FROM public.user_profiles) > 1000
 THEN RAISE EXCEPTION 'Inventory larger than reviewed bound'; END IF;
 SELECT md5(coalesce(jsonb_agg(to_jsonb(r) ORDER BY subject_kind,subject_id,terms_version),'[]'::jsonb)::text) INTO receipts_before FROM private.profile_terms_receipts r;
 SELECT md5(coalesce(jsonb_agg(to_jsonb(p) ORDER BY user_id),'[]'::jsonb)::text) INTO profiles_before FROM public.user_profiles p;
 UPDATE private.profile_terms_policy SET version = approved_version
  WHERE singleton = true AND version = previous_version AND active = true;
 GET DIAGNOSTICS changed = ROW_COUNT;
 SELECT to_jsonb(p) INTO policy_after FROM private.profile_terms_policy p WHERE singleton = true;
 SELECT md5(coalesce(jsonb_agg(to_jsonb(r) ORDER BY subject_kind,subject_id,terms_version),'[]'::jsonb)::text) INTO receipts_after FROM private.profile_terms_receipts r;
 SELECT md5(coalesce(jsonb_agg(to_jsonb(p) ORDER BY user_id),'[]'::jsonb)::text) INTO profiles_after FROM public.user_profiles p;
 IF changed <> 1 OR policy_after->>'version' IS DISTINCT FROM approved_version
  OR (policy_after - 'version') IS DISTINCT FROM (policy_before - 'version')
  OR receipts_after IS DISTINCT FROM receipts_before OR profiles_after IS DISTINCT FROM profiles_before
 THEN RAISE EXCEPTION 'Post-update verification failed'; END IF;
 RAISE NOTICE 'Terms rolled back: % -> % (receipts and profiles unchanged)', previous_version, approved_version;
END
$activation$;
