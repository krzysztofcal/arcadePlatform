-- The trusted billing runtime supplies only full void evidence from Google's
-- Voided Purchases API. No entitlement mutation is exposed on ingress.
grant play_support_owner to current_user with inherit false, set true;
grant create on schema arcade_play_api, private to play_support_owner;

do $install$
declare
  previous_role text := pg_catalog.current_setting('role');
  definition text;
  receipt_marker constant text := 'if purchase.package_name <> p_package_name';
  insert_marker constant text := 'insert into private.play_support_receipts as r';
  eligibility_marker constant text := 'and exists (';
  cancel_marker constant text := 'if purchase.provider_state = ''PURCHASED'' and p_state = ''PENDING'' then';
begin
  perform pg_catalog.set_config('role', 'play_support_owner', true);

  alter table private.play_support_inbox add column verified_void_order_id text
    check (pg_catalog.length(verified_void_order_id) between 1 and 128);

  create function arcade_play_api.play_support_record_verified_void(p_package text, p_hash bytea, p_order text)
  returns boolean
  language plpgsql security definer set search_path = ''
  as $record$
  begin
    if p_order is null or pg_catalog.length(p_order) not between 1 and 128
      or pg_catalog.btrim(p_order) <> p_order or pg_catalog.octet_length(p_hash) is distinct from 32 then
      return false;
    end if;
    update private.play_support_inbox i
    set verified_void_order_id = p_order,
        event_revision = i.event_revision + case when i.verified_void_order_id is null then 1 else 0 end,
        next_check_at = case when i.verified_void_order_id is null and i.lease_until is null
          then pg_catalog.clock_timestamp() else i.next_check_at end
    where i.package_name = p_package and i.token_hash = p_hash
      and i.token_ciphertext is not null
      and not exists (select 1 from private.play_support_receipts r where r.token_hash = p_hash
        and (r.package_name is distinct from p_package or (r.order_id is not null and r.order_id <> p_order)))
      and (i.verified_void_order_id is null or i.verified_void_order_id = p_order);
    return found;
  end;
  $record$;

  create function arcade_play_api.play_support_claim_with_void(p_package text, p_hash bytea)
  returns table (token_hash bytea, generation bigint, failure_count integer, token_key_version integer,
    token_nonce bytea, token_ciphertext bytea, token_tag bytea, verified_void boolean)
  language plpgsql security definer set search_path = ''
  as $claim$
  declare
    work record;
  begin
    select * into work from arcade_play_api.play_support_claim_inbox(p_package, p_hash);
    if not found then return; end if;
    return query select work.token_hash, work.generation, work.failure_count, work.token_key_version,
      work.token_nonce, work.token_ciphertext, work.token_tag, i.verified_void_order_id is not null
    from private.play_support_inbox i where i.token_hash = work.token_hash;
  end;
  $claim$;

  create function arcade_play_api.play_support_apply_verified_void(p_package text, p_hash bytea, p_generation bigint)
  returns table (outcome text, receipt_id uuid, ack_uncertain boolean)
  language plpgsql security definer set search_path = ''
  as $apply$
  declare
    known_id uuid;
    receipt private.play_support_receipts;
    verified_order text;
  begin
    select i.verified_void_order_id into verified_order from private.play_support_inbox i
      where i.package_name = p_package and i.token_hash = p_hash and i.generation = p_generation
        and i.lease_until > pg_catalog.clock_timestamp();
    if not found then return query select 'STALE'::text, null::uuid, false; return; end if;
    if verified_order is null then return query select 'NO_VOID'::text, null::uuid, false; return; end if;

    select r.id into known_id from private.play_support_receipts r
      where r.package_name = p_package and r.token_hash = p_hash;
    if known_id is null then return query select 'VOID_UNRESOLVED'::text, null::uuid, false; return; end if;
    receipt := private.play_support_lock_receipt(known_id, p_generation);
    if receipt.id is null then return query select 'STALE'::text, null::uuid, false; return; end if;
    if receipt.order_id is distinct from verified_order then
      return query select 'VOID_UNRESOLVED'::text, null::uuid, false; return;
    end if;

    update private.play_support_receipts r
      set provider_state = case when r.provider_state = 'REVOKED' then 'REVOKED' else 'VOID' end,
          refund_observed_at = coalesce(r.refund_observed_at, pg_catalog.clock_timestamp())
      where r.id = receipt.id;
    return query select private.play_support_revoke_receipt(receipt.id, p_generation), receipt.id,
      receipt.ack_state in ('IN_FLIGHT', 'UNCERTAIN');
  end;
  $apply$;

  -- A cancellation observation alone can settle an unfulfilled order.
  -- A previously paid receipt needs exact authoritative void evidence.
  select pg_catalog.pg_get_functiondef(
    'arcade_play_api.play_support_apply_purchase(text,bytea,bigint,text,text,text,boolean,text,timestamptz,boolean)'::regprocedure)
    into definition;
  if definition is null or pg_catalog.length(definition) - pg_catalog.length(
    pg_catalog.replace(definition, cancel_marker, '')) <> pg_catalog.length(cancel_marker) then
    raise exception 'unexpected play support purchase definition';
  end if;
  if pg_catalog.length(definition) - pg_catalog.length(pg_catalog.replace(definition, receipt_marker, ''))
      <> pg_catalog.length(receipt_marker)
    or pg_catalog.length(definition) - pg_catalog.length(pg_catalog.replace(definition, insert_marker, ''))
      <> pg_catalog.length(insert_marker) then
    raise exception 'unexpected play support purchase fencing';
  end if;
  definition := pg_catalog.replace(definition, receipt_marker, $fence$
      if exists (select 1 from private.play_support_inbox i where i.token_hash = p_token_hash
        and i.verified_void_order_id is not null) then
        return query select 'STALE'::text, null::uuid;
        return;
      end if;
      $fence$ || receipt_marker);
  definition := pg_catalog.replace(definition, insert_marker, $fence$
      if exists (select 1 from private.play_support_inbox i where i.token_hash = p_token_hash
        and i.verified_void_order_id is not null) then
        return query select 'STALE'::text, null::uuid;
        return;
      end if;
      $fence$ || insert_marker);
  execute pg_catalog.replace(definition, cancel_marker, $guard$
      if purchase.provider_state = 'PURCHASED' and p_state = 'CANCELLED' then
        return query select 'VOID_UNRESOLVED'::text, purchase.id;
        return;
      end if;
      $guard$ || cancel_marker);

  select pg_catalog.pg_get_functiondef('private.play_support_ack_eligible(private.play_support_receipts)'::regprocedure)
    into definition;
  if definition is null or pg_catalog.length(definition) - pg_catalog.length(
    pg_catalog.replace(definition, eligibility_marker, '')) <> pg_catalog.length(eligibility_marker) then
    raise exception 'unexpected play support ACK eligibility definition';
  end if;
  execute pg_catalog.replace(definition, eligibility_marker, $guard$
    and not exists (select 1 from private.play_support_inbox i where i.token_hash = p_receipt.token_hash
      and i.verified_void_order_id is not null)
    $guard$ || eligibility_marker);

  revoke all on function arcade_play_api.play_support_record_verified_void(text,bytea,text),
    arcade_play_api.play_support_claim_with_void(text,bytea),
    arcade_play_api.play_support_apply_verified_void(text,bytea,bigint)
    from public, anon, authenticated, service_role;
  grant execute on function arcade_play_api.play_support_record_verified_void(text,bytea,text),
    arcade_play_api.play_support_claim_with_void(text,bytea),
    arcade_play_api.play_support_apply_verified_void(text,bytea,bigint) to play_support_writer;

  perform pg_catalog.set_config('role', previous_role, true);
end;
$install$;

revoke create on schema arcade_play_api, private from play_support_owner;
revoke play_support_owner from current_user granted by current_user;
