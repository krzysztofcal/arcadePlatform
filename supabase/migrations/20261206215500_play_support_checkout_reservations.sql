-- Bound new checkout reservations without reclassifying any historical hold.
grant play_support_owner to current_user with inherit false, set true;
grant create on schema arcade_play_api, private to play_support_owner;

do $install$
declare
  previous_role text := pg_catalog.current_setting('role');
begin
  perform pg_catalog.set_config('role', 'play_support_owner', true);

  alter table private.play_support_intents
    add column reservation_expires_at timestamptz,
    drop constraint play_support_intents_state_check,
    drop constraint play_support_intents_close_reason_check,
    add constraint play_support_intents_state_check
      check (state in ('RESERVED', 'PREPARED', 'LAUNCH_UNRESOLVED', 'PLAY_PENDING', 'RECEIPT_LINKED', 'CLOSED')),
    add constraint play_support_intents_close_reason_check
      check (close_reason in ('RESERVATION_EXPIRED', 'PERMIT_EXPIRED', 'NOT_INVOKED', 'CANCELLED', 'FULFILLED', 'SUPPORT')),
    add constraint play_support_reservation_deadline_check
      check ((state <> 'RESERVED' or reservation_expires_at is not null)
        and (reservation_expires_at is null or permit_expires_at <= reservation_expires_at));

  -- An open historical linked hold must settle through its audited path first.
  if exists (
    select 1 from private.play_support_receipts r
    join private.play_support_intents i on i.id = r.intent_id
    where i.state <> 'CLOSED'
  ) then
    raise exception 'open historical play support receipt link';
  end if;

  create or replace function private.play_support_lock_receipt(p_receipt_id uuid, p_generation bigint)
  returns private.play_support_receipts
  language plpgsql
  set search_path = ''
  as $$
  declare
    receipt private.play_support_receipts;
    expected_binding text;
    expected_owner uuid;
    locked_owner uuid;
  begin
    -- The post-lock account check needs a snapshot taken after lock acquisition.
    if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
      raise exception using message = 'play_support_read_committed_required';
    end if;

    select r.binding_id, b.user_id into expected_binding, expected_owner
    from private.play_support_receipts r
    left join private.play_support_bindings b on b.id = r.binding_id
    where r.id = p_receipt_id;
    if not found then return null; end if;

    if expected_owner is not null then
      -- Same advisory key as shared/account-deletion.mjs::lockAccountLifecycle.
      perform pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended('account-lifecycle:' || expected_owner::text, 0)
      );
    end if;

    if expected_binding is not null then
      select b.user_id into locked_owner
      from private.play_support_bindings b where b.id = expected_binding for no key update;
      if not found or locked_owner is distinct from expected_owner then return null; end if;
    end if;

    select r.* into receipt from private.play_support_receipts r
    where r.id = p_receipt_id and r.binding_id is not distinct from expected_binding
    for update;
    if not found then return null; end if;

    -- Claim transactions must release the inbox before attempting any other
    -- billing locks. Missing work and lost ownership both require a fresh claim.
    perform 1 from private.play_support_inbox i
    where i.token_hash = receipt.token_hash and i.package_name = receipt.package_name
      and i.generation = p_generation and i.lease_until > pg_catalog.clock_timestamp()
    for update;
    if not found then return null; end if;

    return receipt;
  end;
  $$;

  create or replace function private.play_support_grant_receipt(p_receipt_id uuid, p_generation bigint)
  returns text
  language plpgsql
  security definer
  set search_path = ''
  as $$
  declare
    receipt private.play_support_receipts;
    owner_id uuid;
  begin
    receipt := private.play_support_lock_receipt(p_receipt_id, p_generation);
    if receipt.id is null then return 'STALE'; end if;
    if receipt.provider_state <> 'PURCHASED' or
       receipt.is_test <> (receipt.environment = 'stage') then
      return 'INELIGIBLE';
    end if;

    if receipt.binding_id is null then return 'UNBOUND'; end if;

    select b.user_id into owner_id
    from private.play_support_bindings b where b.id = receipt.binding_id;
    if owner_id is null or not private.play_support_account_exists(owner_id)
       or exists (select 1 from public.account_deletion_requests d where d.old_user_id = owner_id) then
      if receipt.fulfilment = 'NOT_GRANTED' then
        update private.play_support_receipts set fulfilment = 'UNGRANTABLE',
          support_required_at = coalesce(support_required_at, pg_catalog.clock_timestamp())
        where id = receipt.id;
      end if;
      return 'ACCOUNT_INACTIVE';
    end if;

    if receipt.fulfilment = 'GRANTED' then
      if exists (select 1 from private.play_support_entitlements e
                 where e.source_receipt_id = receipt.id and e.user_id = owner_id) then
        return 'ALREADY_GRANTED';
      end if;
      return 'INELIGIBLE';
    end if;
    if receipt.fulfilment <> 'NOT_GRANTED' or receipt.ack_state not in ('NOT_ELIGIBLE', 'CONFIRMED')
       or receipt.order_id is null or pg_catalog.btrim(receipt.order_id) = '' then
      return 'INELIGIBLE';
    end if;

    insert into private.play_support_entitlements (user_id, sku, source_receipt_id)
    values (owner_id, receipt.sku, receipt.id)
    on conflict (user_id, sku) do nothing;
    if not found then
      update private.play_support_receipts set fulfilment = 'UNGRANTABLE',
        support_required_at = coalesce(support_required_at, pg_catalog.clock_timestamp())
      where id = receipt.id;
      return 'DUPLICATE_SKU';
    end if;

    update private.play_support_receipts set fulfilment = 'GRANTED',
      ack_state = case when ack_state = 'CONFIRMED' then ack_state else 'DUE' end
    where id = receipt.id;
    return 'GRANTED';
  end;
  $$;

  create or replace function arcade_play_api.play_support_checkout(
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
        and r.provider_state in ('UNKNOWN', 'PENDING', 'PURCHASED')
    ) then
      return query select 'DENIED'::text, null::text, null::timestamptz;
      return;
    end if;

    checked_at := pg_catalog.clock_timestamp();

    -- Only a bounded reservation can retire by time. NULL preserves a historical hold.
    if slot.reservation_expires_at <= checked_at then
      update private.play_support_intents i set state = 'CLOSED', closed_at = checked_at,
        close_reason = 'RESERVATION_EXPIRED' where i.id = slot.id;
      slot.id := null;
    end if;

    -- An old attempt can rotate locally only with the exact proof. Its ID cannot be reused.
    if exists (
      select 1 from private.play_support_intents i
      where i.binding_id = binding and i.sku = p_sku and i.id = p_attempt_id
        and i.native_attempt_id = p_attempt_id and i.attempt_proof_hash = p_proof_hash
        and i.state = 'CLOSED'
    ) then
      return query select 'EXPIRED'::text, null::text, null::timestamptz;
      return;
    end if;

    if slot.id is null then
      begin
        insert into private.play_support_intents as i
          (id, binding_id, sku, state, native_attempt_id, attempt_proof_hash,
           created_at, permit_expires_at, reservation_expires_at)
        values (p_attempt_id, binding, p_sku, 'RESERVED', p_attempt_id, p_proof_hash,
          checked_at, checked_at + interval '60 seconds', checked_at + interval '5 minutes')
        returning i.* into slot;
      exception when unique_violation then
        return query select 'DENIED'::text, null::text, null::timestamptz;
        return;
      end;
    elsif slot.state <> 'RESERVED' then
      return query select 'DENIED'::text, null::text, null::timestamptz;
      return;
    elsif slot.id <> p_attempt_id then
      return query select 'RESERVED'::text, null::text, null::timestamptz;
      return;
    elsif slot.native_attempt_id is distinct from p_attempt_id
      or slot.attempt_proof_hash is distinct from p_proof_hash
    then
      return query select 'DENIED'::text, null::text, null::timestamptz;
      return;
    elsif slot.permit_expires_at <= checked_at + interval '2 seconds' then
      update private.play_support_intents i
        set permit_expires_at = least(checked_at + interval '60 seconds', slot.reservation_expires_at)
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

revoke create on schema arcade_play_api, private from play_support_owner;
revoke play_support_owner from current_user granted by current_user;
