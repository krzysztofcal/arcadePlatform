-- A Stage operator may record an already approved support disposition.
-- This operation is not provider verification and never moves money.
grant play_support_owner to current_user with inherit false, set true;
grant create on schema private to play_support_owner;

do $install$
declare
  previous_role text := pg_catalog.current_setting('role');
begin
  perform pg_catalog.set_config('role', 'play_support_owner', true);

  alter table private.play_support_intents
    add column support_operator text,
    add column support_case_ref text,
    add constraint play_support_intent_disposition_audit check (
      (support_operator is null and support_case_ref is null)
      or (support_operator is not null and support_case_ref is not null
        and state = 'CLOSED' and close_reason = 'SUPPORT'));

  create function private.play_support_close_stage_intent(
    p_user_id uuid, p_intent_id uuid, p_operator text, p_case_ref text
  ) returns boolean
  language plpgsql security definer set search_path = ''
  as $close$
  declare
    target_binding text;
  begin
    if pg_catalog.current_setting('transaction_isolation') <> 'read committed'
      or p_user_id is null or p_intent_id is null
      or p_operator is null or p_operator !~ '^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$'
      or p_case_ref is null or p_case_ref !~ '^[A-Za-z0-9][A-Za-z0-9_.-]{0,95}$'
    then return false; end if;

    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended('account-lifecycle:' || p_user_id::text, 0)
    );
    select b.id into target_binding from private.play_support_bindings b
      where b.environment = 'stage' and b.user_id = p_user_id for update;

    if target_binding is null
      or not private.play_support_account_exists(p_user_id)
      or exists (select 1 from public.account_deletion_requests d where d.old_user_id = p_user_id)
      or exists (select 1 from pg_catalog.pg_roles where rolname = 'play_support_writer' and rolcanlogin)
      or exists (select 1 from pg_catalog.pg_stat_activity where usename = 'play_support_writer')
      or exists (
        select 1 from private.play_support_inbox w where w.package_name = 'pl.kcswh.arcadepoker.stage'
          and (w.next_check_at is not null or w.lease_until > pg_catalog.clock_timestamp()
            or (w.support_reason is not null and w.support_accepted_at is null))
      )
    then return false; end if;

    update private.play_support_intents i set state = 'CLOSED',
      closed_at = pg_catalog.clock_timestamp(), close_reason = 'SUPPORT',
      support_operator = p_operator, support_case_ref = p_case_ref
    where i.id = p_intent_id and i.binding_id = target_binding and i.state = 'LAUNCH_UNRESOLVED'
      and not exists (
        select 1 from private.play_support_entitlements e where e.user_id = p_user_id and e.sku = i.sku
      )
      and not exists (
        select 1 from private.play_support_receipts r where r.binding_id = i.binding_id and r.sku = i.sku
          and (r.intent_id = i.id or r.provider_state in ('UNKNOWN', 'PENDING', 'PURCHASED')
            or r.ack_state in ('DUE', 'IN_FLIGHT', 'UNCERTAIN'))
      );
    return found;
  end;
  $close$;

  revoke all on function private.play_support_close_stage_intent(uuid,uuid,text,text)
    from public, anon, authenticated, service_role, play_support_writer;
  grant execute on function private.play_support_close_stage_intent(uuid,uuid,text,text) to postgres;

  if exists (
    select 1 from pg_catalog.pg_proc p
    cross join lateral pg_catalog.aclexplode(p.proacl) a
    where p.oid = 'private.play_support_close_stage_intent(uuid,uuid,text,text)'::regprocedure
      and (a.grantee not in ('play_support_owner'::regrole, 'postgres'::regrole)
        or (a.grantee = 'postgres'::regrole and a.is_grantable))
  ) then
    raise exception 'unexpected play support disposition privilege';
  end if;

  perform pg_catalog.set_config('role', previous_role, true);
end;
$install$;

revoke create on schema private from play_support_owner;
revoke play_support_owner from current_user granted by current_user;
