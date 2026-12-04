-- Begin or reissue one native attempt. Legacy callers retain the existing checkout contract.
grant play_support_owner to current_user with inherit false, set true;
grant create on schema arcade_play_api to play_support_owner;

do $install$
declare
  previous_role text := pg_catalog.current_setting('role');
begin
  perform pg_catalog.set_config('role', 'play_support_owner', true);

  create or replace function arcade_play_api.play_support_checkout(
    p_user_id uuid, p_sku text, p_action text,
    p_intent_id uuid, p_attempt_id uuid, p_proof_hash bytea
  ) returns table (outcome text, intent_id uuid, account_binding text, expires_at timestamptz)
  language plpgsql security definer
  set search_path = ''
  as $checkout$
  declare
    binding text;
    slot private.play_support_intents%rowtype;
    checked_at timestamptz;
  begin
    if pg_catalog.current_setting('transaction_isolation') <> 'read committed'
      or p_user_id is null or p_sku is null
      or p_sku not in ('supporter_bronze', 'supporter_silver', 'supporter_gold')
      or p_action is null or p_action not in ('begin', 'prepare', 'authorize', 'recover', 'cancel')
      or (p_action = 'prepare' and (p_intent_id is not null or p_attempt_id is not null or p_proof_hash is not null))
      or (p_action = 'cancel' and
        (p_intent_id is null or p_attempt_id is not null or p_proof_hash is not null))
      or (p_action in ('begin', 'authorize', 'recover') and
        ((p_intent_id is null) <> (p_action = 'begin') or p_attempt_id is null
          or pg_catalog.octet_length(p_proof_hash) is distinct from 32))
    then
      return query select 'DENIED'::text, null::uuid, null::text, null::timestamptz;
      return;
    end if;

    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended('account-lifecycle:' || p_user_id::text, 0)
    );
    if not private.play_support_account_exists(p_user_id) or exists (
      select 1 from public.account_deletion_requests d where d.old_user_id = p_user_id
    ) then
      return query select 'DENIED'::text, null::uuid, null::text, null::timestamptz;
      return;
    end if;
    checked_at := pg_catalog.clock_timestamp();

    if p_action in ('begin', 'prepare') then
      insert into private.play_support_bindings(id, environment, user_id)
      values (pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', ''), 'stage', p_user_id)
      on conflict (environment, user_id) do nothing;
    end if;

    select b.id into binding from private.play_support_bindings b
      where b.environment = 'stage' and b.user_id = p_user_id for update;
    select i.* into slot from private.play_support_intents i
      where i.binding_id = binding and i.sku = p_sku and i.state <> 'CLOSED' for update;

    if binding is null or exists (
      select 1 from private.play_support_entitlements e
        where e.user_id = p_user_id and e.sku = p_sku
    ) or exists (
      select 1 from private.play_support_receipts r where r.binding_id = binding and r.sku = p_sku
        and (r.provider_state in ('PENDING', 'PURCHASED') or r.support_required_at is not null
          and r.provider_state not in ('CANCELLED', 'VOID', 'REVOKED'))
    ) then
      return query select 'DENIED'::text, null::uuid, null::text, null::timestamptz;
    elsif p_action = 'cancel' and slot.id = p_intent_id
      and slot.state = 'PREPARED' and slot.native_attempt_id is null then
      update private.play_support_intents i
        set state = 'CLOSED', closed_at = checked_at, close_reason = 'NOT_INVOKED'
        where i.id = slot.id;
      return query select 'CLOSED'::text, null::uuid, null::text, null::timestamptz;
    elsif p_action = 'prepare' then
      if slot.state = 'PREPARED' and slot.native_attempt_id is null and slot.permit_expires_at <= checked_at then
        update private.play_support_intents i
          set state = 'CLOSED', closed_at = checked_at, close_reason = 'PERMIT_EXPIRED'
          where i.id = slot.id;
        slot.id := null;
      end if;
      if slot.id is null then
        insert into private.play_support_intents as i (binding_id, sku, state, permit_expires_at)
          values (binding, p_sku, 'PREPARED', checked_at + interval '5 minutes')
          returning i.* into slot;
      end if;
      if slot.state = 'PREPARED' and slot.native_attempt_id is null then
        return query select 'PREPARED'::text, slot.id, null::text, slot.permit_expires_at;
      else
        return query select 'BLOCKED'::text, null::uuid, null::text, null::timestamptz;
      end if;
    elsif p_action = 'begin' and slot.id is null then
      begin
        insert into private.play_support_intents as i
          (binding_id, sku, state, native_attempt_id, attempt_proof_hash, permit_expires_at)
        values (binding, p_sku, 'LAUNCH_UNRESOLVED', p_attempt_id, p_proof_hash, checked_at + interval '60 seconds')
        returning i.* into slot;
      exception when unique_violation then
        return query select 'DENIED'::text, null::uuid, null::text, null::timestamptz;
        return;
      end;
      return query select 'AUTHORIZED'::text, slot.id, binding, slot.permit_expires_at;
    elsif p_action in ('begin', 'authorize', 'recover') and (p_action = 'begin' or slot.id = p_intent_id) and (
      (slot.state = 'PREPARED' and slot.native_attempt_id is null and
        ((p_action = 'authorize' and slot.permit_expires_at > checked_at) or
          (p_action = 'begin' and slot.permit_expires_at <= checked_at)))
      or (slot.state = 'LAUNCH_UNRESOLVED'
        and slot.native_attempt_id = p_attempt_id and slot.attempt_proof_hash = p_proof_hash)
    ) then
      if slot.state = 'PREPARED' or slot.permit_expires_at <= checked_at + interval '2 seconds' then
        begin
          update private.play_support_intents i
            set state = 'LAUNCH_UNRESOLVED', native_attempt_id = p_attempt_id,
              attempt_proof_hash = p_proof_hash, permit_expires_at = checked_at + interval '60 seconds'
            where i.id = slot.id returning i.* into slot;
        exception when unique_violation then
          return query select 'DENIED'::text, null::uuid, null::text, null::timestamptz;
          return;
        end;
      end if;
      return query select 'AUTHORIZED'::text, slot.id, binding, slot.permit_expires_at;
    else
      return query select 'DENIED'::text, null::uuid, null::text, null::timestamptz;
    end if;
  end;
  $checkout$;

  revoke all on function arcade_play_api.play_support_checkout(uuid,text,text,uuid,uuid,bytea)
    from public, anon, authenticated, service_role;
  grant execute on function arcade_play_api.play_support_checkout(uuid,text,text,uuid,uuid,bytea)
    to play_support_writer;

  if exists (
    select 1 from pg_catalog.pg_proc p
    cross join lateral pg_catalog.aclexplode(p.proacl) a
    where p.oid = 'arcade_play_api.play_support_checkout(uuid,text,text,uuid,uuid,bytea)'::regprocedure
      and (a.grantee not in ('play_support_owner'::regrole, 'play_support_writer'::regrole)
        or (a.grantee = 'play_support_writer'::regrole and a.is_grantable))
  ) then
    raise exception 'unexpected play support checkout privilege';
  end if;

  perform pg_catalog.set_config('role', previous_role, true);
end;
$install$;

revoke create on schema arcade_play_api from play_support_owner;
revoke play_support_owner from current_user granted by current_user;
