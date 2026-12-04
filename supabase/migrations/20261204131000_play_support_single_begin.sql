-- Replace the unreleased experimental checkout API. Retain all historical rows.
grant play_support_owner to current_user with inherit false, set true;
grant create on schema arcade_play_api to play_support_owner;

do $install$
declare
  previous_role text := pg_catalog.current_setting('role');
begin
  perform pg_catalog.set_config('role', 'play_support_owner', true);

  drop function arcade_play_api.play_support_checkout(uuid,text,text,uuid,uuid,bytea);

  create function arcade_play_api.play_support_checkout(
    p_user_id uuid, p_sku text, p_attempt_id uuid, p_proof_hash bytea
  ) returns table (outcome text, account_binding text, expires_at timestamptz)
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
      or p_attempt_id is null or pg_catalog.octet_length(p_proof_hash) is distinct from 32
    then
      return query select 'DENIED'::text, null::text, null::timestamptz;
      return;
    end if;

    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended('account-lifecycle:' || p_user_id::text, 0)
    );
    if not private.play_support_account_exists(p_user_id) or exists (
      select 1 from public.account_deletion_requests d where d.old_user_id = p_user_id
    ) then
      return query select 'DENIED'::text, null::text, null::timestamptz;
      return;
    end if;
    checked_at := pg_catalog.clock_timestamp();

    insert into private.play_support_bindings(id, environment, user_id)
    values (pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', ''), 'stage', p_user_id)
    on conflict (environment, user_id) do nothing;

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
      return query select 'DENIED'::text, null::text, null::timestamptz;
      return;
    end if;

    -- Report closure only to a caller holding the exact attempt proof.
    if exists (
      select 1 from private.play_support_intents i
      where i.binding_id = binding and i.sku = p_sku and i.id = p_attempt_id
        and i.native_attempt_id = p_attempt_id and i.attempt_proof_hash = p_proof_hash
        and i.state = 'CLOSED'
    ) then
      return query select 'CLOSED'::text, null::text, null::timestamptz;
      return;
    end if;

    -- An expired, untouched historical reservation never reached Play.
    if slot.state = 'PREPARED' and slot.native_attempt_id is null and slot.permit_expires_at <= checked_at then
      update private.play_support_intents i set state = 'CLOSED', closed_at = checked_at,
        close_reason = 'PERMIT_EXPIRED' where i.id = slot.id;
      slot.id := null;
    end if;

    if slot.id is null then
      begin
        insert into private.play_support_intents as i
          (id, binding_id, sku, state, native_attempt_id, attempt_proof_hash, permit_expires_at)
        values (p_attempt_id, binding, p_sku, 'LAUNCH_UNRESOLVED', p_attempt_id, p_proof_hash,
          checked_at + interval '60 seconds') returning i.* into slot;
      exception when unique_violation then
        return query select 'DENIED'::text, null::text, null::timestamptz;
        return;
      end;
    elsif slot.state <> 'LAUNCH_UNRESOLVED' or slot.id <> p_attempt_id
      or slot.native_attempt_id is distinct from p_attempt_id or slot.attempt_proof_hash is distinct from p_proof_hash
    then
      return query select 'DENIED'::text, null::text, null::timestamptz;
      return;
    elsif slot.permit_expires_at <= checked_at + interval '2 seconds' then
      update private.play_support_intents i set permit_expires_at = checked_at + interval '60 seconds'
        where i.id = slot.id returning i.* into slot;
    end if;
    return query select 'AUTHORIZED'::text, binding, slot.permit_expires_at;
  end;
  $checkout$;

  revoke all on function arcade_play_api.play_support_checkout(uuid,text,uuid,bytea)
    from public, anon, authenticated, service_role;
  grant execute on function arcade_play_api.play_support_checkout(uuid,text,uuid,bytea)
    to play_support_writer;

  if exists (
    select 1 from pg_catalog.pg_proc p
    cross join lateral pg_catalog.aclexplode(p.proacl) a
    where p.oid = 'arcade_play_api.play_support_checkout(uuid,text,uuid,bytea)'::regprocedure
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
