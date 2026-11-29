-- Keep incident evidence next to the existing encrypted work.
grant play_support_owner to current_user with inherit false, set true;
grant create on schema arcade_play_api, private to play_support_owner;

do $install$
declare
  previous_role text := pg_catalog.current_setting('role');
begin
  perform pg_catalog.set_config('role', 'play_support_owner', true);

  alter table private.play_support_inbox
    add column support_reason text check (support_reason in (
      'REAL_STAGE_PURCHASE', 'UNBOUND', 'MISMATCH', 'ACCOUNT_INACTIVE', 'DUPLICATE_SKU', 'INELIGIBLE')),
    add column support_opened_at timestamptz,
    add column support_operator text,
    add column support_accepted_at timestamptz,
    add constraint play_support_incident_evidence check (
      (support_reason is null) = (support_opened_at is null)
      and (support_operator is null) = (support_accepted_at is null)
      and (support_accepted_at is null or support_opened_at is not null));

  create index play_support_stage_incident_gate on private.play_support_inbox (support_opened_at)
    where support_reason = 'REAL_STAGE_PURCHASE';

  create function arcade_play_api.play_support_record_incident(
    p_package text, p_hash bytea, p_generation bigint, p_reason text, p_binding text
  ) returns boolean
  language plpgsql security definer set search_path = ''
  as $incident$
  begin
    if p_reason is null or p_reason not in (
      'REAL_STAGE_PURCHASE', 'UNBOUND', 'MISMATCH', 'ACCOUNT_INACTIVE', 'DUPLICATE_SKU', 'INELIGIBLE'
    ) or (p_generation is null and p_reason <> 'REAL_STAGE_PURCHASE') or (p_reason = 'REAL_STAGE_PURCHASE' and (
      p_package is distinct from 'pl.kcswh.arcadepoker.stage' or not exists (
        select 1 from private.play_support_bindings b where b.id = p_binding and b.environment = 'stage'
      )
    )) then return false; end if;

    update private.play_support_inbox i
    set support_reason = p_reason,
        support_opened_at = case when i.support_reason = p_reason then i.support_opened_at else pg_catalog.clock_timestamp() end,
        support_operator = case when i.support_reason = p_reason then i.support_operator end,
        support_accepted_at = case when i.support_reason = p_reason then i.support_accepted_at end
    where i.package_name = p_package and i.token_hash = p_hash
      and (p_generation is null or (i.generation = p_generation and i.lease_until > pg_catalog.clock_timestamp()))
      and (i.support_reason is distinct from 'REAL_STAGE_PURCHASE' or p_reason = 'REAL_STAGE_PURCHASE');
    return found;
  end;
  $incident$;

  create function arcade_play_api.play_support_stage_checkout_safe()
  returns boolean
  language sql stable security definer set search_path = ''
  return not exists (
    select 1 from private.play_support_inbox where support_reason = 'REAL_STAGE_PURCHASE'
  );

  -- Existing privileged Stage operator only. Acknowledging ownership does
  -- not erase evidence, resume sales or suppress retries.
  create function private.play_support_accept_incident(p_hash bytea, p_reason text, p_operator text)
  returns boolean
  language plpgsql security definer set search_path = ''
  as $accept$
  begin
    if p_operator is null or p_operator !~ '^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$' then return false; end if;
    update private.play_support_inbox i
      set support_operator = p_operator, support_accepted_at = pg_catalog.clock_timestamp()
      where i.token_hash = p_hash and i.support_reason = p_reason and i.support_accepted_at is null;
    return found;
  end;
  $accept$;

  revoke all on function arcade_play_api.play_support_record_incident(text,bytea,bigint,text,text),
    arcade_play_api.play_support_stage_checkout_safe(), private.play_support_accept_incident(bytea,text,text)
    from public, anon, authenticated, service_role, play_support_writer;
  grant execute on function arcade_play_api.play_support_record_incident(text,bytea,bigint,text,text),
    arcade_play_api.play_support_stage_checkout_safe() to play_support_writer;
  grant execute on function private.play_support_accept_incident(bytea,text,text) to postgres;
  perform pg_catalog.set_config('role', previous_role, true);
end;
$install$;

revoke create on schema arcade_play_api, private from play_support_owner;
revoke play_support_owner from current_user granted by current_user;
