-- Same inbox and cursor. The page checkpoint is compare-and-swap so two
-- operators cannot move it backwards or skip uncommitted page evidence.
grant play_support_owner to current_user with inherit false, set true;
grant create on schema arcade_play_api, private to play_support_owner;
do $install$
declare
  previous_role text := pg_catalog.current_setting('role');
  definition text;
  order_marker constant text := 'and (i.verified_void_order_id is null or i.verified_void_order_id = p_order)';
  receipt_order_marker constant text := 'if receipt.order_id is distinct from verified_order then';
  receipt_update_marker constant text := 'refund_observed_at = coalesce(r.refund_observed_at, pg_catalog.clock_timestamp())';
  missing_receipt constant text := 'if known_id is null then return query select ''VOID_UNRESOLVED''::text, null::uuid, false; return; end if;';
  marker constant text := 'i.verified_void_order_id is not null';
begin
  perform pg_catalog.set_config('role', 'play_support_owner', true);
  alter table private.play_support_inbox add column void_hint_order_id text
    check (pg_catalog.length(void_hint_order_id) between 1 and 128),
    add column void_without_receipt boolean not null default false;

  create function arcade_play_api.play_support_record_void_hint(p_package text, p_hash bytea, p_order text)
  returns boolean language plpgsql security definer set search_path = ''
  as $hint$
  begin
    if p_order is null or pg_catalog.length(p_order) not between 1 and 128
      or pg_catalog.btrim(p_order) <> p_order then return false; end if;
    update private.play_support_inbox i
      set void_hint_order_id = p_order,
          event_revision = i.event_revision + case when i.void_hint_order_id is null
            and i.verified_void_order_id is null then 1 else 0 end
      where i.package_name = p_package and i.token_hash = p_hash
        and not exists (select 1 from private.play_support_receipts r where r.token_hash = p_hash
          and (r.package_name is distinct from p_package or (r.order_id is not null and r.order_id <> p_order)))
        and (i.void_hint_order_id is null or i.void_hint_order_id = p_order)
        and (i.verified_void_order_id is null or i.verified_void_order_id = p_order);
    return found;
  end;
  $hint$;

  create function arcade_play_api.play_support_void_complete(p_package text, p_hash bytea, p_order text)
  returns boolean language sql stable security definer set search_path = ''
  return exists (
    select 1 from private.play_support_inbox i
    left join private.play_support_receipts r using (token_hash)
    where i.package_name = p_package and i.token_hash = p_hash and i.verified_void_order_id = p_order
      and ((i.void_without_receipt and r.id is null)
        or (r.package_name = p_package and r.order_id = p_order
          and r.provider_state in ('VOID', 'REVOKED') and r.fulfilment <> 'GRANTED'
          and r.ack_state not in ('IN_FLIGHT', 'UNCERTAIN')))
  );

  create function arcade_play_api.play_support_void_cursor(p_package text)
  returns table (checked_through timestamptz, window_end timestamptz, page_token text, has_hint boolean)
  language plpgsql security definer set search_path = ''
  as $cursor$
  begin
    if p_package is distinct from 'pl.kcswh.arcadepoker.stage' then return; end if;
    -- Bootstrap only before any receipt exists. Existing history needs an
    -- explicitly established baseline through the protected operator path.
    insert into private.play_support_reconcile_cursor (package_name, checked_through)
      select p_package, pg_catalog.date_trunc('milliseconds', pg_catalog.clock_timestamp() - interval '29 days')
      where not exists (select 1 from private.play_support_receipts r where r.package_name = p_package)
      on conflict (package_name) do nothing;
    return query select c.checked_through, c.window_end, c.page_token, exists (
      select 1 from private.play_support_inbox i where i.package_name = p_package
        and i.void_hint_order_id is not null and i.verified_void_order_id is null)
    from private.play_support_reconcile_cursor c where c.package_name = p_package;
  end;
  $cursor$;

  create function arcade_play_api.play_support_advance_void_cursor(
    p_package text, p_checked timestamptz, p_window timestamptz, p_previous text,
    p_end timestamptz, p_next text, p_restart boolean default false
  ) returns boolean language plpgsql security definer set search_path = ''
  as $advance$
  begin
    if p_package is distinct from 'pl.kcswh.arcadepoker.stage' or p_checked is null or p_end is null
      or not pg_catalog.isfinite(p_end) or p_end <= p_checked or p_end > pg_catalog.clock_timestamp()
      or (p_window is not null and p_window <> p_end)
      or p_restart is null or (p_restart and (p_previous is null or p_next is not null))
      or (p_next is not null and (pg_catalog.length(p_next) not between 1 and 2048 or p_next = p_previous)) then
      return false;
    end if;
    update private.play_support_reconcile_cursor c
      set checked_through = case when p_next is null and not p_restart then p_end else c.checked_through end,
          window_end = case when p_next is not null or p_restart then p_end end,
          page_token = p_next
      where c.package_name = p_package and c.checked_through = p_checked
        and c.window_end is not distinct from p_window and c.page_token is not distinct from p_previous;
    return found;
  end;
  $advance$;

  select pg_catalog.pg_get_functiondef('arcade_play_api.play_support_record_verified_void(text,bytea,text)'::regprocedure)
    into definition;
  if definition is null or pg_catalog.length(definition) - pg_catalog.length(
    pg_catalog.replace(definition, order_marker, '')) <> pg_catalog.length(order_marker) then
    raise exception 'unexpected play support void order fence';
  end if;
  execute pg_catalog.replace(definition, order_marker,
    order_marker || ' and (i.void_hint_order_id is null or i.void_hint_order_id = p_order)');

  select pg_catalog.pg_get_functiondef('arcade_play_api.play_support_claim_with_void(text,bytea)'::regprocedure)
    into definition;
  if definition is null or pg_catalog.length(definition) - pg_catalog.length(
    pg_catalog.replace(definition, marker, '')) <> pg_catalog.length(marker) then
    raise exception 'unexpected play support void claim';
  end if;
  execute pg_catalog.replace(definition, marker, 'case when ' || marker ||
    ' then true when i.void_hint_order_id is not null then null else false end');

  select pg_catalog.pg_get_functiondef('arcade_play_api.play_support_apply_verified_void(text,bytea,bigint)'::regprocedure)
    into definition;
  if definition is null or pg_catalog.length(definition) - pg_catalog.length(
    pg_catalog.replace(definition, missing_receipt, '')) <> pg_catalog.length(missing_receipt)
    or pg_catalog.length(definition) - pg_catalog.length(pg_catalog.replace(definition, receipt_order_marker, ''))
      <> pg_catalog.length(receipt_order_marker)
    or pg_catalog.length(definition) - pg_catalog.length(pg_catalog.replace(definition, receipt_update_marker, ''))
      <> pg_catalog.length(receipt_update_marker) then
    raise exception 'unexpected play support void receipt lookup';
  end if;
  definition := pg_catalog.replace(definition, receipt_order_marker, $order$
    if receipt.order_id is distinct from verified_order and not (
      receipt.order_id is null and receipt.provider_state in ('PENDING', 'UNKNOWN', 'CANCELLED')
      and receipt.fulfilment = 'NOT_GRANTED' and receipt.ack_state = 'NOT_ELIGIBLE'
    ) then
  $order$);
  definition := pg_catalog.replace(definition, receipt_update_marker,
    'order_id = coalesce(r.order_id, verified_order), ' || receipt_update_marker);
  execute pg_catalog.replace(definition, missing_receipt, $settle$
    if known_id is null then
      -- Serialize against a first receipt insertion using the inbox row.
      -- A verified marker already fences all new grants for this token.
      perform 1 from private.play_support_inbox i where i.token_hash = p_hash
        and i.package_name = p_package and i.verified_void_order_id = verified_order
        and i.generation = p_generation for update;
      update private.play_support_inbox i
        set void_without_receipt = true, lease_until = null, next_check_at = null
        where i.token_hash = p_hash and i.package_name = p_package
          and i.verified_void_order_id = verified_order and i.generation = p_generation
          and i.lease_until > pg_catalog.clock_timestamp()
          and not exists (select 1 from private.play_support_receipts r where r.token_hash = p_hash);
      if found then return query select 'VOID_WITHOUT_RECEIPT'::text, null::uuid, false;
      else return query select 'VOID_UNRESOLVED'::text, null::uuid, false; end if;
      return;
    end if;
  $settle$);

  -- An authenticated hint defers purchase/ACK until the list confirms it.
  select pg_catalog.pg_get_functiondef(
    'arcade_play_api.play_support_apply_purchase(text,bytea,bigint,text,text,text,boolean,text,timestamptz,boolean)'::regprocedure)
    into definition;
  if definition is null or pg_catalog.length(definition) - pg_catalog.length(
    pg_catalog.replace(definition, marker, '')) <> 2 * pg_catalog.length(marker) then
    raise exception 'unexpected play support purchase void fences';
  end if;
  execute pg_catalog.replace(definition, marker, '(' || marker || ' or i.void_hint_order_id is not null)');
  select pg_catalog.pg_get_functiondef('private.play_support_ack_eligible(private.play_support_receipts)'::regprocedure)
    into definition;
  if definition is null or pg_catalog.length(definition) - pg_catalog.length(
    pg_catalog.replace(definition, marker, '')) <> pg_catalog.length(marker) then
    raise exception 'unexpected play support ACK void fence';
  end if;
  execute pg_catalog.replace(definition, marker, '(' || marker || ' or i.void_hint_order_id is not null)');

  revoke all on function arcade_play_api.play_support_record_void_hint(text,bytea,text),
    arcade_play_api.play_support_void_complete(text,bytea,text), arcade_play_api.play_support_void_cursor(text),
    arcade_play_api.play_support_advance_void_cursor(text,timestamptz,timestamptz,text,timestamptz,text,boolean)
    from public, anon, authenticated, service_role;
  grant execute on function arcade_play_api.play_support_record_void_hint(text,bytea,text),
    arcade_play_api.play_support_void_complete(text,bytea,text), arcade_play_api.play_support_void_cursor(text),
    arcade_play_api.play_support_advance_void_cursor(text,timestamptz,timestamptz,text,timestamptz,text,boolean)
    to play_support_writer;
  perform pg_catalog.set_config('role', previous_role, true);
end;
$install$;
revoke create on schema arcade_play_api, private from play_support_owner;
revoke play_support_owner from current_user granted by current_user;
