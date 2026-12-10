-- Prepared only. Exact-file Production GO required; no activation.
-- Note: checkout stays off; account-deletion cleanup (private.play_support_delete_account) is active immediately after apply.
begin;
set local lock_timeout='2s';
set local statement_timeout='15s';
set local idle_in_transaction_session_timeout='15s';
do $contract$
declare
 expected text[]:=array['20251218213520','20251218230000','20251218234500','20251219000000','20251219000500','20251219001000','20251219002000','20251219003000','20251220000000','20251221000000','20251223000000','20251224000000','20251224213000','20260115000000','20260116000000','20260116120000','20260117090000','20260117100000','20260117110000','20260117111000','20260117120001','20260117130000','20260118000000','20260207000000','20260210000000','20260212000000','20260213000000','20260423160000','20260702000000','20260707090000','20260707113000','20260710130000','20260710133000','20260711103000','20260713090000','20260718090000','20260724212000','20260729100000','20260730160000','20260730160001','20260731000000','20260802130000','20260804160000','20260808130000','20260809224000','20260810100000','20260810120000','20260811150000','20260811170000','20260811173000','20260812100000','20260812103000','20260812110000','20260813090000','20260914090000','20260914091000','20260914092000','20260929201500','20260930211624','20261003183626','20261004114411','20261004222426','20261011200000','20261012095657','20261016120000','20261021191104','20261022091126','20261026120000','20261028180000','20261105160500','20261107120000','20261107130000','20261107140000'];
 actual text[];
 source_hash text;
 stats_before jsonb;
 stat record;
 delta bigint[];
begin
 if current_user<>'postgres' or current_setting('chips.production_project_ref',true) is distinct from 'otbqfijerkieoxwpxjnm'
 or (select system_identifier::text from pg_control_system()) is distinct from '7575202818581710058'
 or current_setting('arcade.production_play_support_confirmation',true) is distinct from 'INSTALL PLAY SUPPORT otbqfijerkieoxwpxjnm'
 then raise exception 'Production play support identity/confirmation mismatch'; end if;
 if current_setting('server_version_num')::int < 160000
 then raise exception 'PostgreSQL 16+ (server_version_num >= 160000) required for Play Support Production migration'; end if;
 source_hash:=current_setting('arcade.production_play_support_source_sha256',true);
 if source_hash is null or source_hash !~ '^[0-9a-f]{64}$' then raise exception 'Approved source hash receipt required'; end if;
 if not pg_try_advisory_xact_lock(hashtextextended('chips-ledger-production-automation-v1:otbqfijerkieoxwpxjnm',0)) then raise exception 'Production coordination busy'; end if;
 lock table supabase_migrations.schema_migrations in share row exclusive mode nowait;
 select array_agg(version order by version) into actual from supabase_migrations.schema_migrations;
 if actual is distinct from expected then raise exception 'Production play support history drift'; end if;
 if not exists(select 1 from supabase_migrations.schema_migrations where version='20261107120000' and statements=array['source_sha256=328ea29e4cd7c661cc9a67b6103c724bce9e16767d9e1e17f077029e6a3844b6'])
 or not exists(select 1 from supabase_migrations.schema_migrations where version='20261107130000' and statements=array['source_sha256=b5b6b7921594e20e7aaae77f5fa49aca89cb0ece35b8c21915d906ef6d1d3412'])
 or not exists(select 1 from supabase_migrations.schema_migrations where version='20261107140000' and statements=array['source_sha256=fb53427accf03afe87d47b159b2a4b6ff60baccda4755435477efe3ecefc6ac4'])
 then raise exception 'Production prerequisite source receipt drift'; end if;

 if not exists(select 1 from pg_namespace where nspname='private' and nspowner='postgres'::regrole)
 or not pg_catalog.has_schema_privilege('service_role','private','USAGE')
 or not pg_catalog.has_schema_privilege('postgres','private','USAGE')
 or to_regclass('auth.users') is null
 or to_regclass('public.account_deletion_requests') is null
 or to_regclass('public.user_profiles') is null
 or not exists(select 1 from pg_class where oid='public.account_deletion_requests'::regclass and relrowsecurity)
 or not exists(select 1 from pg_class where oid='public.user_profiles'::regclass and relrowsecurity)
 or not exists(
   select 1 from pg_attribute a join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum
   where a.attrelid='public.user_profiles'::regclass and a.attname='public_profile_blocked'
     and a.atttypid='boolean'::regtype and a.attnotnull and pg_get_expr(d.adbin,d.adrelid)='false'
 )
 then raise exception 'Production play support prerequisite mismatch'; end if;

 if exists(select 1 from pg_roles where rolname in ('play_support_owner','play_support_writer','arcade_ws_runtime'))
 or exists(select 1 from pg_namespace where nspname in ('arcade_ws_api','arcade_play_api'))
 or to_regclass('private.play_support_bindings') is not null
 or to_regclass('private.play_support_intents') is not null
 or to_regclass('private.play_support_receipts') is not null
 or to_regclass('private.play_support_entitlements') is not null
 or to_regclass('private.play_support_preferences') is not null
 or to_regclass('private.play_support_inbox') is not null
 or to_regclass('private.play_support_reconcile_cursor') is not null
 or exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='private' and p.proname like 'play_support_%')
 or exists(select 1 from pg_policy where polrelid in ('public.account_deletion_requests'::regclass,'public.user_profiles'::regclass) and polname like 'play_support_%')
 then raise exception 'Unexpected existing play support objects'; end if;

 select jsonb_object_agg(relid::text,jsonb_build_array(n_tup_ins,n_tup_upd,n_tup_del)) into stats_before from pg_stat_xact_user_tables;

 execute $schema$
create role play_support_owner nologin noinherit nobypassrls nocreaterole nocreatedb;
create role arcade_ws_runtime nologin noinherit nobypassrls nocreaterole nocreatedb;
create role play_support_writer nologin noinherit nobypassrls nocreaterole nocreatedb;

create schema arcade_ws_api;
revoke all on schema arcade_ws_api from public, anon, authenticated, service_role;
grant usage on schema arcade_ws_api to arcade_ws_runtime;

create schema arcade_play_api;
revoke all on schema arcade_play_api from public, anon, authenticated, service_role;
grant usage on schema arcade_play_api to play_support_writer;

create table private.play_support_bindings (
  id text primary key check (id ~ '^[A-Za-z0-9_-]{1,64}$'),
  environment text not null check (environment in ('stage', 'production')),
  user_id uuid references auth.users(id) on delete set null,
  unique (environment, user_id),
  unique (id, environment)
);

-- Excludes Stage-only operator disposition columns (support_operator, support_case_ref).
create table private.play_support_intents (
  id uuid primary key default gen_random_uuid(),
  binding_id text not null references private.play_support_bindings(id),
  sku text not null check (sku in ('supporter_bronze', 'supporter_silver', 'supporter_gold')),
  state text not null check (state in ('RESERVED', 'PREPARED', 'LAUNCH_UNRESOLVED', 'PLAY_PENDING', 'RECEIPT_LINKED', 'CLOSED')),
  permit_expires_at timestamptz not null,
  reservation_expires_at timestamptz,
  native_attempt_id uuid,
  attempt_proof_hash bytea check (octet_length(attempt_proof_hash) = 32),
  created_at timestamptz not null default now(),
  escalated_at timestamptz,
  closed_at timestamptz,
  close_reason text check (close_reason in ('RESERVATION_EXPIRED', 'PERMIT_EXPIRED', 'NOT_INVOKED', 'CANCELLED', 'FULFILLED', 'SUPPORT')),
  check ((native_attempt_id is null) = (attempt_proof_hash is null)),
  check (state = 'PREPARED' or state = 'CLOSED' or native_attempt_id is not null),
  check ((closed_at is not null) = (state = 'CLOSED')),
  check ((close_reason is not null) = (state = 'CLOSED')),
  constraint play_support_reservation_deadline_check check ((state <> 'RESERVED' or reservation_expires_at is not null)
    and (reservation_expires_at is null or permit_expires_at <= reservation_expires_at)),
  unique (id, binding_id, sku)
);
create unique index play_support_intent_active_slot
  on private.play_support_intents (binding_id, sku) where state <> 'CLOSED';
create unique index play_support_native_attempt_unique
  on private.play_support_intents (native_attempt_id) where native_attempt_id is not null;

create table private.play_support_receipts (
  id uuid primary key default gen_random_uuid(),
  package_name text not null check (package_name in ('pl.kcswh.arcadepoker', 'pl.kcswh.arcadepoker.stage')),
  token_hash bytea not null unique check (octet_length(token_hash) = 32),
  environment text generated always as
    (case package_name when 'pl.kcswh.arcadepoker.stage' then 'stage' else 'production' end) stored,
  binding_id text,
  intent_id uuid,
  foreign key (binding_id, environment) references private.play_support_bindings(id, environment),
  sku text not null check (sku in ('supporter_bronze', 'supporter_silver', 'supporter_gold')),
  provider_state text not null check (provider_state in ('UNKNOWN', 'PENDING', 'PURCHASED', 'CANCELLED', 'VOID', 'REVOKED')),
  fulfilment text not null default 'NOT_GRANTED'
    check (fulfilment in ('NOT_GRANTED', 'GRANTED', 'REMOVED', 'UNGRANTABLE')),
  ack_state text not null default 'NOT_ELIGIBLE'
    check (ack_state in ('NOT_ELIGIBLE', 'DUE', 'IN_FLIGHT', 'CONFIRMED', 'UNCERTAIN')),
  ack_attempt_id uuid,
  ack_started_at timestamptz,
  ack_confirmed_at timestamptz,
  order_id text check (length(order_id) <= 128),
  is_test boolean not null,
  completed_at timestamptz,
  refund_observed_at timestamptz,
  support_required_at timestamptz,
  created_at timestamptz not null default now(),
  check (ack_state <> 'IN_FLIGHT' or ack_attempt_id is not null),
  check (intent_id is null or binding_id is not null),
  foreign key (intent_id, binding_id, sku)
    references private.play_support_intents (id, binding_id, sku) on delete set null (intent_id),
  unique (id, sku)
);
create index play_support_receipts_binding_idx on private.play_support_receipts (binding_id);

create table private.play_support_entitlements (
  user_id uuid not null references auth.users(id) on delete cascade,
  sku text not null,
  source_receipt_id uuid not null unique,
  grant_event_id uuid not null unique default gen_random_uuid(),
  granted_at timestamptz not null default now(),
  celebration_claimed_at timestamptz,
  primary key (user_id, sku),
  foreign key (source_receipt_id, sku) references private.play_support_receipts (id, sku)
);

create table private.play_support_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  selected_sku text check (selected_sku in ('supporter_bronze', 'supporter_silver', 'supporter_gold')),
  visible boolean not null default true
);

create table private.play_support_inbox (
  token_hash bytea primary key check (octet_length(token_hash) = 32),
  package_name text not null check (package_name in ('pl.kcswh.arcadepoker', 'pl.kcswh.arcadepoker.stage')),
  token_key_version integer,
  token_nonce bytea check (octet_length(token_nonce) = 12),
  token_ciphertext bytea check (octet_length(token_ciphertext) between 1 and 8192),
  token_tag bytea check (octet_length(token_tag) = 16),
  last_message_id text check (length(last_message_id) <= 128),
  last_event_at timestamptz,
  ack_deadline_at timestamptz,
  next_check_at timestamptz,
  lease_until timestamptz,
  generation bigint not null default 0 check (generation >= 0),
  failure_count integer not null default 0 check (failure_count >= 0),
  last_checked_at timestamptz,
  event_revision bigint not null default 0,
  claimed_event_revision bigint not null default 0,
  support_reason text check (support_reason in (
    'REAL_STAGE_PURCHASE', 'UNBOUND', 'MISMATCH', 'ACCOUNT_INACTIVE', 'DUPLICATE_SKU', 'INELIGIBLE')),
  support_opened_at timestamptz,
  support_operator text,
  support_accepted_at timestamptz,
  verified_void_order_id text check (pg_catalog.length(verified_void_order_id) between 1 and 128),
  void_hint_order_id text check (pg_catalog.length(void_hint_order_id) between 1 and 128),
  void_without_receipt boolean not null default false,
  check (
    (token_key_version is null and token_nonce is null and token_ciphertext is null and token_tag is null)
    or (token_key_version is not null and token_key_version > 0 and token_nonce is not null
        and token_ciphertext is not null and token_tag is not null)
  ),
  check (next_check_at is null or token_ciphertext is not null),
  constraint play_support_incident_evidence check (
    (support_reason is null) = (support_opened_at is null)
    and (support_operator is null) = (support_accepted_at is null)
    and (support_accepted_at is null or support_opened_at is not null))
);
create index play_support_inbox_due_idx
  on private.play_support_inbox (next_check_at, token_hash) where next_check_at is not null;
create index play_support_stage_incident_gate on private.play_support_inbox (support_opened_at)
  where support_reason = 'REAL_STAGE_PURCHASE';

create table private.play_support_reconcile_cursor (
  package_name text primary key check (package_name in ('pl.kcswh.arcadepoker', 'pl.kcswh.arcadepoker.stage')),
  checked_through timestamptz not null,
  window_end timestamptz,
  page_token text check (length(page_token) <= 4096),
  check (window_end is null or window_end >= checked_through),
  check (page_token is null or window_end is not null)
);

revoke all on table private.play_support_bindings, private.play_support_intents,
  private.play_support_receipts, private.play_support_entitlements, private.play_support_preferences,
  private.play_support_inbox, private.play_support_reconcile_cursor
  from public, anon, authenticated, service_role, play_support_writer, arcade_ws_runtime;

alter table private.play_support_bindings enable row level security;
alter table private.play_support_intents enable row level security;
alter table private.play_support_receipts enable row level security;
alter table private.play_support_entitlements enable row level security;
alter table private.play_support_preferences enable row level security;
alter table private.play_support_inbox enable row level security;
alter table private.play_support_reconcile_cursor enable row level security;

create function private.play_support_account_exists(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from auth.users u where u.id = p_user_id);
$$;
revoke all on function private.play_support_account_exists(uuid)
  from public, anon, authenticated, service_role, play_support_writer, arcade_ws_runtime;
grant execute on function private.play_support_account_exists(uuid) to play_support_owner;

grant select (old_user_id, request_id, lease_generation, phase, status, lease_until),
  update (lease_until) on public.account_deletion_requests to play_support_owner;
create policy play_support_lease_read on public.account_deletion_requests
  for select to play_support_owner using (true);
create policy play_support_lease_lock on public.account_deletion_requests
  for update to play_support_owner using (true) with check (false);
create policy play_support_no_lease_write on public.account_deletion_requests
  as restrictive for update to play_support_owner using (true) with check (false);

grant select (user_id, public_profile_blocked) on public.user_profiles to play_support_owner;
create policy play_support_visible_profile on public.user_profiles
  for select to play_support_owner using (public_profile_blocked is false);

grant play_support_owner to current_user with inherit false, set true;
grant usage, create on schema private, arcade_ws_api, arcade_play_api to play_support_owner;

alter table private.play_support_bindings owner to play_support_owner;
alter table private.play_support_intents owner to play_support_owner;
alter table private.play_support_receipts owner to play_support_owner;
alter table private.play_support_entitlements owner to play_support_owner;
alter table private.play_support_preferences owner to play_support_owner;
alter table private.play_support_inbox owner to play_support_owner;
alter table private.play_support_reconcile_cursor owner to play_support_owner;
$schema$;

 declare
   previous_role text := pg_catalog.current_setting('role');
 begin
   perform pg_catalog.set_config('role', 'play_support_owner', true);

   execute $routines$
create function private.play_support_lock_receipt(p_receipt_id uuid, p_generation bigint)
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
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception using message = 'play_support_read_committed_required';
  end if;

  select r.binding_id, b.user_id into expected_binding, expected_owner
  from private.play_support_receipts r
  left join private.play_support_bindings b on b.id = r.binding_id
  where r.id = p_receipt_id;
  if not found then return null; end if;

  if expected_owner is not null then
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

  perform 1 from private.play_support_inbox i
  where i.token_hash = receipt.token_hash and i.package_name = receipt.package_name
    and i.generation = p_generation and i.lease_until > pg_catalog.clock_timestamp()
  for update;
  if not found then return null; end if;

  return receipt;
end;
$$;

create function private.play_support_grant_receipt(p_receipt_id uuid, p_generation bigint)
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
     receipt.environment <> 'production' or receipt.is_test then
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

create function private.play_support_revoke_receipt(p_receipt_id uuid, p_generation bigint)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  receipt private.play_support_receipts;
  removed_owner uuid;
begin
  receipt := private.play_support_lock_receipt(p_receipt_id, p_generation);
  if receipt.id is null then return 'STALE'; end if;
  if receipt.provider_state not in ('CANCELLED', 'VOID', 'REVOKED') then return 'INELIGIBLE'; end if;

  delete from private.play_support_entitlements e
    where e.source_receipt_id = receipt.id returning e.user_id into removed_owner;
  if removed_owner is not null then
    update private.play_support_preferences set selected_sku = null
    where user_id = removed_owner and selected_sku = receipt.sku;
  end if;

  update private.play_support_receipts set
    fulfilment = case when fulfilment = 'GRANTED' then 'REMOVED' else fulfilment end,
    ack_state = case when ack_state = 'DUE' then 'NOT_ELIGIBLE' else ack_state end
  where id = receipt.id;

  return case when removed_owner is null then 'ALREADY_ABSENT' else 'REVOKED' end;
end;
$$;

create function private.play_support_delete_account(
  p_user_id uuid,
  p_request_id uuid,
  p_lease_generation bigint
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception using message = 'play_support_read_committed_required';
  end if;

  if p_user_id is null then
    raise exception using message = 'deletion_lease_lost';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('account-lifecycle:' || p_user_id::text, 0)
  );

  perform 1
  from public.account_deletion_requests d
  where d.old_user_id = p_user_id
    and d.request_id = p_request_id
    and d.lease_generation = p_lease_generation
    and d.phase = 'cleanup'
    and d.status = 'PROCESSING'
    and d.lease_until > pg_catalog.clock_timestamp()
  for update;
  if not found then
    raise exception using message = 'deletion_lease_lost';
  end if;

  perform 1 from private.play_support_bindings b
    where b.user_id = p_user_id order by b.id for update;

  update private.play_support_intents i set state = 'CLOSED',
    closed_at = pg_catalog.clock_timestamp(), close_reason = 'SUPPORT'
  where i.binding_id in (select b.id from private.play_support_bindings b where b.user_id = p_user_id)
    and i.state <> 'CLOSED';

  update private.play_support_receipts r set
    fulfilment = case
      when r.fulfilment = 'GRANTED' then 'REMOVED'
      when r.fulfilment = 'NOT_GRANTED' and r.provider_state = 'PURCHASED' then 'UNGRANTABLE'
      else r.fulfilment
    end,
    ack_state = case when r.ack_state = 'DUE' then 'NOT_ELIGIBLE' else r.ack_state end,
    support_required_at = case
      when r.ack_state in ('DUE', 'IN_FLIGHT', 'UNCERTAIN')
        or (r.provider_state = 'PURCHASED' and r.fulfilment = 'NOT_GRANTED')
      then coalesce(r.support_required_at, pg_catalog.clock_timestamp())
      else r.support_required_at
    end
  where r.binding_id in (select b.id from private.play_support_bindings b where b.user_id = p_user_id)
    and (r.fulfilment = 'GRANTED' or r.ack_state in ('DUE', 'IN_FLIGHT', 'UNCERTAIN')
      or (r.provider_state = 'PURCHASED' and r.fulfilment = 'NOT_GRANTED'));

  delete from private.play_support_entitlements e where e.user_id = p_user_id;
  delete from private.play_support_preferences p where p.user_id = p_user_id;
  update private.play_support_bindings b set user_id = null where b.user_id = p_user_id;
end;
$$;

create function private.play_support_ack_eligible(p_receipt private.play_support_receipts)
returns boolean
language sql stable
set search_path = ''
as $eligible$
  select p_receipt.provider_state = 'PURCHASED'
    and p_receipt.fulfilment = 'GRANTED'
    and p_receipt.environment = 'production'
    and not p_receipt.is_test
    and not exists (select 1 from private.play_support_inbox i where i.token_hash = p_receipt.token_hash
      and (i.verified_void_order_id is not null or i.void_hint_order_id is not null))
    and exists (
      select 1 from private.play_support_bindings b
      join private.play_support_entitlements e
        on e.user_id = b.user_id and e.source_receipt_id = p_receipt.id
      where b.id = p_receipt.binding_id
        and private.play_support_account_exists(b.user_id)
        and not exists (
          select 1 from public.account_deletion_requests d where d.old_user_id = b.user_id
        )
    );
$eligible$;

create function arcade_ws_api.play_support_public_projection(p_user_ids uuid[])
returns table (user_id uuid, badge_sku text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.user_id, badge.sku
  from (
    select distinct candidate
    from pg_catalog.unnest(case
      when pg_catalog.array_ndims(p_user_ids) = 1 and pg_catalog.cardinality(p_user_ids) <= 10
      then p_user_ids else '{}'::uuid[] end
    ) as ids(candidate)
    where candidate is not null
  ) as wanted
  join public.user_profiles p on p.user_id = wanted.candidate
  left join private.play_support_preferences pref on pref.user_id = p.user_id
  cross join lateral (
    select e.sku
    from private.play_support_entitlements e
    where e.user_id = p.user_id
    order by (e.sku is not distinct from pref.selected_sku) desc,
      case e.sku when 'supporter_gold' then 3 when 'supporter_silver' then 2 else 1 end desc, e.sku
    limit 1
  ) badge
  where p.public_profile_blocked is false and coalesce(pref.visible, true)
    and private.play_support_account_exists(p.user_id)
    and not exists (
      select 1 from public.account_deletion_requests d where d.old_user_id = p.user_id
    );
$$;

create function arcade_ws_api.account_lifecycle_status(p_user_id uuid)
returns table (present boolean, deleting boolean)
language sql stable security definer
set search_path = ''
as $probe$
  select private.play_support_account_exists(p_user_id),
    exists (select 1 from public.account_deletion_requests d where d.old_user_id = p_user_id);
$probe$;

create function arcade_play_api.play_support_begin_ack(p_receipt_id uuid, p_generation bigint)
returns uuid
language plpgsql security definer
set search_path = ''
as $begin_ack$
declare
  receipt private.play_support_receipts;
  attempt_id uuid;
begin
  receipt := private.play_support_lock_receipt(p_receipt_id, p_generation);
  if receipt.id is null or receipt.ack_state is distinct from 'DUE' then return null; end if;
  if private.play_support_ack_eligible(receipt) is not true then
    update private.play_support_receipts
      set ack_state = 'NOT_ELIGIBLE',
          support_required_at = coalesce(support_required_at, pg_catalog.clock_timestamp())
    where id = receipt.id;
    return null;
  end if;

  attempt_id := pg_catalog.gen_random_uuid();
  update private.play_support_receipts
    set ack_state = 'IN_FLIGHT', ack_attempt_id = attempt_id,
        ack_started_at = pg_catalog.clock_timestamp()
  where id = receipt.id;
  return attempt_id;
end;
$begin_ack$;

create function arcade_play_api.play_support_recover_ack(p_receipt_id uuid, p_generation bigint)
returns uuid
language plpgsql security definer
set search_path = ''
as $recover_ack$
declare
  receipt private.play_support_receipts;
begin
  receipt := private.play_support_lock_receipt(p_receipt_id, p_generation);
  if receipt.id is null or receipt.ack_state not in ('IN_FLIGHT', 'UNCERTAIN') then
    return null;
  end if;
  return receipt.ack_attempt_id;
end;
$recover_ack$;

create function arcade_play_api.play_support_finish_ack(
  p_receipt_id uuid, p_generation bigint, p_attempt_id uuid, p_outcome text
)
returns text
language plpgsql security definer
set search_path = ''
as $finish_ack$
declare
  receipt private.play_support_receipts;
  new_state text;
begin
  if p_outcome is null or p_outcome not in ('CONFIRMED', 'UNCERTAIN', 'NOT_ACKNOWLEDGED') then
    raise exception 'invalid play support acknowledgement outcome';
  end if;
  receipt := private.play_support_lock_receipt(p_receipt_id, p_generation);
  if receipt.id is null or p_attempt_id is null or receipt.ack_attempt_id is distinct from p_attempt_id then
    return 'STALE';
  end if;
  if receipt.ack_state = 'CONFIRMED' then return 'CONFIRMED'; end if;
  if receipt.ack_state not in ('IN_FLIGHT', 'UNCERTAIN') then return 'STALE'; end if;

  if p_outcome = 'CONFIRMED' then
    new_state := 'CONFIRMED';
  elsif p_outcome = 'UNCERTAIN' then
    new_state := 'UNCERTAIN';
  elsif private.play_support_ack_eligible(receipt) then
    new_state := 'DUE';
  else
    new_state := 'NOT_ELIGIBLE';
  end if;

  update private.play_support_receipts set ack_state = new_state,
    ack_confirmed_at = case when new_state = 'CONFIRMED' then pg_catalog.clock_timestamp() else ack_confirmed_at end,
    support_required_at = case when new_state = 'NOT_ELIGIBLE'
      then coalesce(support_required_at, pg_catalog.clock_timestamp()) else support_required_at end
  where id = receipt.id;
  return new_state;
end;
$finish_ack$;

create function arcade_play_api.play_support_claim_inbox(p_package_name text, p_token_hash bytea)
returns table (
  token_hash bytea, generation bigint, lease_until timestamptz, failure_count integer,
  token_key_version integer, token_nonce bytea, token_ciphertext bytea, token_tag bytea
)
language plpgsql security definer
set search_path = ''
as $claim$
declare
  claimed_at timestamptz := pg_catalog.clock_timestamp();
begin
  if p_package_name is distinct from 'pl.kcswh.arcadepoker'
    or (p_token_hash is not null and pg_catalog.octet_length(p_token_hash) <> 32) then
    return;
  end if;

  return query
    with candidate as (
      select i.token_hash from private.play_support_inbox i
      where i.package_name = p_package_name
        and (p_token_hash is null or i.token_hash = p_token_hash)
        and i.next_check_at <= claimed_at
        and (i.lease_until is null or i.lease_until <= claimed_at)
        and i.token_ciphertext is not null
      order by
        case when i.ack_deadline_at = '-infinity'::timestamptz
          or (i.ack_deadline_at > claimed_at and i.ack_deadline_at <= claimed_at + interval '24 hours')
          then i.ack_deadline_at end nulls last,
        i.next_check_at, i.token_hash
      limit 1
      for update skip locked
    )
    update private.play_support_inbox i
    set generation = i.generation + 1, claimed_event_revision = i.event_revision,
        lease_until = claimed_at + interval '30 seconds'
    from candidate
    where i.token_hash = candidate.token_hash
    returning i.token_hash, i.generation, i.lease_until, i.failure_count,
      i.token_key_version, i.token_nonce, i.token_ciphertext, i.token_tag;
end;
$claim$;

create function arcade_play_api.play_support_reschedule_inbox(
  p_package_name text, p_token_hash bytea, p_generation bigint,
  p_next_check_at timestamptz, p_failed boolean
)
returns boolean
language plpgsql security definer
set search_path = ''
as $reschedule$
begin
  if p_package_name is distinct from 'pl.kcswh.arcadepoker'
    or p_next_check_at is null or not pg_catalog.isfinite(p_next_check_at) or p_failed is null then
    return false;
  end if;

  update private.play_support_inbox i
  set next_check_at = greatest(p_next_check_at, pg_catalog.clock_timestamp()),
      last_checked_at = pg_catalog.clock_timestamp(),
      lease_until = null,
      failure_count = case
        when not p_failed then 0
        when i.failure_count < 2147483647 then i.failure_count + 1
        else i.failure_count
      end
  where i.token_hash = p_token_hash and i.package_name = p_package_name
    and i.generation = p_generation and i.lease_until > pg_catalog.clock_timestamp();
  return found;
end;
$reschedule$;

create function arcade_play_api.play_support_enqueue_inbox(
  p_package_name text, p_token_hash bytea, p_key_version integer, p_nonce bytea,
  p_ciphertext bytea, p_tag bytea, p_message_id text, p_event_at timestamptz
)
returns boolean
language plpgsql security definer
set search_path = ''
as $enqueue$
begin
  if p_package_name is distinct from 'pl.kcswh.arcadepoker'
    or pg_catalog.octet_length(p_token_hash) is distinct from 32
    or p_key_version is null or p_key_version <= 0
    or pg_catalog.octet_length(p_nonce) is distinct from 12
    or p_ciphertext is null or pg_catalog.octet_length(p_ciphertext) not between 1 and 8192
    or pg_catalog.octet_length(p_tag) is distinct from 16
    or (p_event_at is null) <> (p_message_id is null)
    or (p_event_at is not null and (not pg_catalog.isfinite(p_event_at)
      or p_event_at > pg_catalog.clock_timestamp() + interval '5 minutes'
      or pg_catalog.length(p_message_id) not between 1 and 128 or pg_catalog.btrim(p_message_id) = '')) then
    return false;
  end if;

  insert into private.play_support_inbox as i
    (token_hash, package_name, token_key_version, token_nonce, token_ciphertext,
     token_tag, last_message_id, last_event_at, event_revision, next_check_at)
  values (p_token_hash, p_package_name, p_key_version, p_nonce, p_ciphertext,
    p_tag, p_message_id, p_event_at,
    case when p_event_at is not null then 1 else 0 end, pg_catalog.clock_timestamp())
  on conflict (token_hash) do update set
    token_key_version = case when i.token_ciphertext is null or excluded.token_key_version > i.token_key_version
      then excluded.token_key_version else i.token_key_version end,
    token_nonce = case when i.token_ciphertext is null or excluded.token_key_version > i.token_key_version
      then excluded.token_nonce else i.token_nonce end,
    token_ciphertext = case when i.token_ciphertext is null or excluded.token_key_version > i.token_key_version
      then excluded.token_ciphertext else i.token_ciphertext end,
    token_tag = case when i.token_ciphertext is null or excluded.token_key_version > i.token_key_version
      then excluded.token_tag else i.token_tag end,
    last_message_id = coalesce(excluded.last_message_id, i.last_message_id),
    last_event_at = greatest(i.last_event_at, excluded.last_event_at),
    event_revision = case when excluded.last_message_id is not null
        and excluded.last_message_id is distinct from i.last_message_id
      then i.event_revision + 1 else i.event_revision end,
    next_check_at = case
      when i.next_check_at is null and i.lease_until is null
        and excluded.last_message_id is not null
        and excluded.last_message_id is distinct from i.last_message_id
      then excluded.next_check_at else i.next_check_at end
  where i.package_name = excluded.package_name;
  return found;
end;
$enqueue$;

create function arcade_play_api.play_support_complete_inbox(p_receipt_id uuid, p_generation bigint)
returns boolean
language plpgsql security definer
set search_path = ''
as $complete$
declare
  receipt private.play_support_receipts;
  completed boolean;
begin
  receipt := private.play_support_lock_receipt(p_receipt_id, p_generation);
  if receipt.id is null or not (
    (receipt.provider_state = 'PURCHASED' and receipt.fulfilment = 'GRANTED' and receipt.ack_state = 'CONFIRMED')
    or (receipt.provider_state in ('CANCELLED', 'VOID', 'REVOKED') and receipt.fulfilment <> 'GRANTED'
      and receipt.ack_state not in ('IN_FLIGHT', 'UNCERTAIN'))
  ) then return false; end if;

  update private.play_support_inbox i
  set ack_deadline_at = null,
    next_check_at = case when i.event_revision <> i.claimed_event_revision then pg_catalog.clock_timestamp() end,
    lease_until = null, failure_count = 0, last_checked_at = pg_catalog.clock_timestamp()
  where i.token_hash = receipt.token_hash and i.package_name = receipt.package_name
    and i.generation = p_generation and i.lease_until > pg_catalog.clock_timestamp()
  returning i.event_revision = i.claimed_event_revision into completed;
  return coalesce(completed, false);
end;
$complete$;

create function arcade_play_api.play_support_inbox_is_complete(
  p_package_name text, p_token_hash bytea, p_message_id text
) returns boolean
language sql stable security definer
set search_path = ''
return p_package_name = 'pl.kcswh.arcadepoker' and exists (
  select 1
  from private.play_support_inbox i
  join private.play_support_receipts r
    on r.package_name = i.package_name and r.token_hash = i.token_hash
  where i.package_name = p_package_name and i.token_hash = p_token_hash
    and i.last_message_id = p_message_id
    and i.next_check_at is null and i.lease_until is null
    and i.event_revision = i.claimed_event_revision
    and (
      (r.provider_state = 'PURCHASED' and r.fulfilment = 'GRANTED' and r.ack_state = 'CONFIRMED')
      or (r.provider_state in ('CANCELLED', 'VOID', 'REVOKED') and r.fulfilment <> 'GRANTED'
        and r.ack_state not in ('IN_FLIGHT', 'UNCERTAIN'))
    )
);

create function arcade_play_api.play_support_apply_purchase(
  p_package_name text, p_token_hash bytea, p_generation bigint, p_binding_id text,
  p_sku text, p_state text, p_is_test boolean, p_order_id text,
  p_completed_at timestamptz, p_acknowledged boolean
)
returns table (outcome text, receipt_id uuid)
language plpgsql security definer
set search_path = ''
as $apply_purchase$
declare
  purchase private.play_support_receipts;
  prior_id uuid;
  expected_environment text;
  expected_owner uuid;
  locked_owner uuid;
begin
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'play_support_read_committed_required';
  end if;
  p_order_id := nullif(pg_catalog.btrim(p_order_id), '');
  expected_environment := case p_package_name
    when 'pl.kcswh.arcadepoker' then 'production'
  end;
  if expected_environment is null or p_is_test is distinct from false
    or p_token_hash is null or pg_catalog.octet_length(p_token_hash) <> 32
    or p_sku is null or p_sku not in ('supporter_bronze', 'supporter_silver', 'supporter_gold')
    or p_state is null or p_state not in ('PENDING', 'PURCHASED', 'CANCELLED')
    or p_acknowledged is null or (p_state = 'PENDING' and p_acknowledged)
    or pg_catalog.length(p_order_id) > 128 then
    return query select 'MISMATCH'::text, null::uuid;
    return;
  end if;

  select r.id into prior_id from private.play_support_receipts r where r.token_hash = p_token_hash;
  if prior_id is not null then
    purchase := private.play_support_lock_receipt(prior_id, p_generation);
    if purchase.id is null then
      return query select 'STALE'::text, null::uuid;
      return;
    end if;
    if exists (select 1 from private.play_support_inbox i where i.token_hash = p_token_hash
      and (i.verified_void_order_id is not null or i.void_hint_order_id is not null)) then
      return query select 'STALE'::text, null::uuid;
      return;
    end if;
    if purchase.package_name <> p_package_name or purchase.binding_id is distinct from p_binding_id
      or purchase.sku <> p_sku or purchase.is_test <> p_is_test
      or (purchase.order_id is not null and p_order_id is not null and purchase.order_id <> p_order_id) then
      return query select 'MISMATCH'::text, null::uuid;
      return;
    end if;
    if purchase.provider_state in ('CANCELLED', 'VOID', 'REVOKED') then
      return query select 'TERMINAL'::text, purchase.id;
      return;
    end if;
    if purchase.provider_state = 'PURCHASED' and p_state = 'CANCELLED' then
      return query select 'VOID_UNRESOLVED'::text, purchase.id;
      return;
    end if;
    if purchase.provider_state = 'PURCHASED' and p_state = 'PENDING' then
      return query select 'STALE_OBSERVATION'::text, purchase.id;
      return;
    end if;

    update private.play_support_receipts r set
      provider_state = p_state, order_id = coalesce(r.order_id, p_order_id),
      completed_at = coalesce(r.completed_at, p_completed_at),
      ack_state = case when p_state = 'PURCHASED' and p_acknowledged then 'CONFIRMED' else r.ack_state end,
      ack_confirmed_at = case when p_state = 'PURCHASED' and p_acknowledged
        then coalesce(r.ack_confirmed_at, pg_catalog.clock_timestamp()) else r.ack_confirmed_at end
    where r.id = purchase.id
    returning r.* into purchase;
  else
    select b.user_id into expected_owner from private.play_support_bindings b
    where b.id = p_binding_id and b.environment = expected_environment;
    if not found then
      return query select 'UNBOUND'::text, null::uuid;
      return;
    end if;
    if expected_owner is not null then
      perform pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended('account-lifecycle:' || expected_owner::text, 0)
      );
    end if;
    select b.user_id into locked_owner from private.play_support_bindings b
    where b.id = p_binding_id and b.environment = expected_environment for no key update;
    if not found or locked_owner is distinct from expected_owner then
      return query select 'STALE'::text, null::uuid;
      return;
    end if;
    perform 1 from private.play_support_inbox i where i.token_hash = p_token_hash
      and i.package_name = p_package_name and i.generation = p_generation
      and i.lease_until > pg_catalog.clock_timestamp() for update;
    if not found then
      return query select 'STALE'::text, null::uuid;
      return;
    end if;

    if exists (select 1 from private.play_support_receipts r where r.token_hash = p_token_hash) then
      return query select 'STALE'::text, null::uuid;
      return;
    end if;
    if exists (select 1 from private.play_support_inbox i where i.token_hash = p_token_hash
      and (i.verified_void_order_id is not null or i.void_hint_order_id is not null)) then
      return query select 'STALE'::text, null::uuid;
      return;
    end if;
    insert into private.play_support_receipts as r
      (package_name, token_hash, binding_id, sku, provider_state, is_test,
       order_id, completed_at, ack_state, ack_confirmed_at)
    values (p_package_name, p_token_hash, p_binding_id, p_sku, p_state, p_is_test,
      p_order_id, p_completed_at,
      case when p_state = 'PURCHASED' and p_acknowledged then 'CONFIRMED' else 'NOT_ELIGIBLE' end,
      case when p_state = 'PURCHASED' and p_acknowledged then pg_catalog.clock_timestamp() end)
    returning r.* into purchase;
  end if;

  if p_state = 'PURCHASED' then
    update private.play_support_inbox i
    set ack_deadline_at = case when purchase.ack_state = 'CONFIRMED' then null
      else least(i.ack_deadline_at,
        case when pg_catalog.isfinite(purchase.completed_at)
          then purchase.completed_at + interval '3 days'
          else '-infinity'::timestamptz end)
      end
    where i.token_hash = p_token_hash and i.package_name = p_package_name
      and i.generation = p_generation and i.lease_until > pg_catalog.clock_timestamp();

    if purchase.order_id is null and purchase.fulfilment = 'NOT_GRANTED' then
      return query select 'NEEDS_ORDER_PROOF'::text, purchase.id;
      return;
    end if;
    return query select private.play_support_grant_receipt(purchase.id, p_generation), purchase.id;
  elsif p_state = 'CANCELLED' then
    return query select private.play_support_revoke_receipt(purchase.id, p_generation), purchase.id;
  else
    return query select 'PENDING'::text, purchase.id;
  end if;
end;
$apply_purchase$;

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

  insert into private.play_support_bindings(id, environment, user_id)
  values (pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', ''), 'production', p_user_id)
  on conflict (environment, user_id) do nothing;

  select b.id into binding from private.play_support_bindings b
    where b.environment = 'production' and b.user_id = p_user_id for update;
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

  if slot.reservation_expires_at <= checked_at then
    update private.play_support_intents i set state = 'CLOSED', closed_at = checked_at,
      close_reason = 'RESERVATION_EXPIRED' where i.id = slot.id;
    slot.id := null;
  end if;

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

create function arcade_play_api.play_support_restore_binding(p_user_id uuid)
returns text
language plpgsql security definer
set search_path = ''
as $restore$
declare
  binding text;
begin
  if p_user_id is null or pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    return null;
  end if;
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('account-lifecycle:' || p_user_id::text, 0)
  );
  if not private.play_support_account_exists(p_user_id) or exists (
    select 1 from public.account_deletion_requests d where d.old_user_id = p_user_id
  ) then
    return null;
  end if;
  select b.id into binding from private.play_support_bindings b
    where b.environment = 'production' and b.user_id = p_user_id;
  return binding;
end;
$restore$;

create function arcade_play_api.play_support_record_incident(
  p_package text, p_hash bytea, p_generation bigint, p_reason text, p_binding text
) returns boolean
language plpgsql security definer set search_path = ''
as $incident$
begin
  if p_package is distinct from 'pl.kcswh.arcadepoker'
    or p_generation is null
    or p_reason is null or p_reason not in (
      'UNBOUND', 'MISMATCH', 'ACCOUNT_INACTIVE', 'DUPLICATE_SKU', 'INELIGIBLE'
    ) then return false; end if;

  update private.play_support_inbox i
  set support_reason = p_reason,
      support_opened_at = case when i.support_reason = p_reason then i.support_opened_at else pg_catalog.clock_timestamp() end,
      support_operator = case when i.support_reason = p_reason then i.support_operator end,
      support_accepted_at = case when i.support_reason = p_reason then i.support_accepted_at end
  where i.package_name = p_package and i.token_hash = p_hash
    and i.generation = p_generation and i.lease_until > pg_catalog.clock_timestamp()
    and i.support_reason is distinct from 'REAL_STAGE_PURCHASE';
  return found;
end;
$incident$;

-- Historical name kept for shared JS compatibility (play-support-work-store.mjs).
create function arcade_play_api.play_support_stage_checkout_safe()
returns boolean
language sql stable security definer set search_path = ''
return not exists (
  select 1 from private.play_support_inbox where support_reason = 'REAL_STAGE_PURCHASE'
);

create function arcade_play_api.play_support_record_verified_void(p_package text, p_hash bytea, p_order text)
returns boolean
language plpgsql security definer set search_path = ''
as $record$
begin
  if p_package is distinct from 'pl.kcswh.arcadepoker'
    or p_order is null or pg_catalog.length(p_order) not between 1 and 128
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
    and (i.verified_void_order_id is null or i.verified_void_order_id = p_order)
    and (i.void_hint_order_id is null or i.void_hint_order_id = p_order);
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
    work.token_nonce, work.token_ciphertext, work.token_tag,
    case when i.verified_void_order_id is not null then true when i.void_hint_order_id is not null then null else false end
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
  if p_package is distinct from 'pl.kcswh.arcadepoker' then
    return query select 'STALE'::text, null::uuid, false;
    return;
  end if;
  select i.verified_void_order_id into verified_order from private.play_support_inbox i
    where i.package_name = p_package and i.token_hash = p_hash and i.generation = p_generation
      and i.lease_until > pg_catalog.clock_timestamp();
  if not found then return query select 'STALE'::text, null::uuid, false; return; end if;
  if verified_order is null then return query select 'NO_VOID'::text, null::uuid, false; return; end if;

  select r.id into known_id from private.play_support_receipts r
    where r.package_name = p_package and r.token_hash = p_hash;
  if known_id is null then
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
  receipt := private.play_support_lock_receipt(known_id, p_generation);
  if receipt.id is null then return query select 'STALE'::text, null::uuid, false; return; end if;
  if receipt.order_id is distinct from verified_order and not (
    receipt.order_id is null and receipt.provider_state in ('PENDING', 'UNKNOWN', 'CANCELLED')
    and receipt.fulfilment = 'NOT_GRANTED' and receipt.ack_state = 'NOT_ELIGIBLE'
  ) then
    return query select 'VOID_UNRESOLVED'::text, null::uuid, false; return;
  end if;

  update private.play_support_receipts r
    set provider_state = case when r.provider_state = 'REVOKED' then 'REVOKED' else 'VOID' end,
        order_id = coalesce(r.order_id, verified_order),
        refund_observed_at = coalesce(r.refund_observed_at, pg_catalog.clock_timestamp())
    where r.id = receipt.id;
  return query select private.play_support_revoke_receipt(receipt.id, p_generation), receipt.id,
    receipt.ack_state in ('IN_FLIGHT', 'UNCERTAIN');
end;
$apply$;

create function arcade_play_api.play_support_record_void_hint(p_package text, p_hash bytea, p_order text)
returns boolean language plpgsql security definer set search_path = ''
as $hint$
begin
  if p_package is distinct from 'pl.kcswh.arcadepoker'
    or p_order is null or pg_catalog.length(p_order) not between 1 and 128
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
return p_package = 'pl.kcswh.arcadepoker' and exists (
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
  if p_package is distinct from 'pl.kcswh.arcadepoker' then return; end if;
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
  if p_package is distinct from 'pl.kcswh.arcadepoker' or p_checked is null or p_end is null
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

create function private.play_support_owner_projection(p_user_id uuid)
returns jsonb
language sql stable security definer set search_path = ''
as $owner$
  select pg_catalog.jsonb_build_object(
    'owned', coalesce((
      select pg_catalog.array_agg(pg_catalog.split_part(e.sku, '_', 2) order by e.sku)
      from private.play_support_entitlements e where e.user_id = p_user_id
    ), '{}'::text[]),
    'selected', pg_catalog.split_part(pref.selected_sku, '_', 2),
    'visible', coalesce(pref.visible, true),
    'celebration', (
      select pg_catalog.jsonb_build_object(
        'tier', pg_catalog.split_part(e.sku, '_', 2),
        'event', e.grant_event_id::text
      )
      from private.play_support_entitlements e
      where e.user_id = p_user_id
        and e.celebration_claimed_at is null
        and e.granted_at >= pg_catalog.now() - interval '10 minutes'
      order by e.granted_at desc, e.grant_event_id desc
      limit 1
    )
  )
  from (values (p_user_id)) as target(user_id)
  left join private.play_support_preferences pref using (user_id);
$owner$;

create function private.play_support_public_badge(p_user_id uuid)
returns text
language sql stable security definer set search_path = ''
as $badge$
  select pg_catalog.split_part(badge_sku, '_', 2)
  from arcade_ws_api.play_support_public_projection(array[p_user_id]);
$badge$;

create function private.play_support_set_preference(
  p_user_id uuid, p_select boolean, p_sku text, p_visible boolean
) returns text
language plpgsql security definer set search_path = ''
as $preference$
begin
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed'
    or p_user_id is null or p_select is null then return 'invalid_request'; end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('account-lifecycle:' || p_user_id::text, 0)
  );
  if not private.play_support_account_exists(p_user_id)
    or exists (select 1 from public.account_deletion_requests d where d.old_user_id = p_user_id)
  then return 'inactive'; end if;

  if p_select and p_sku is not null and (
    p_sku not in ('supporter_bronze', 'supporter_silver', 'supporter_gold')
    or not exists (
      select 1 from private.play_support_entitlements e where e.user_id = p_user_id and e.sku = p_sku
    )
  ) then return 'invalid_badge'; end if;

  insert into private.play_support_preferences as pref (user_id, selected_sku, visible)
  values (p_user_id, case when p_select then p_sku end, coalesce(p_visible, true))
  on conflict (user_id) do update set
    selected_sku = case when p_select then excluded.selected_sku else pref.selected_sku end,
    visible = coalesce(p_visible, pref.visible);
  return 'ok';
end;
$preference$;

create function private.play_support_claim_celebration(p_user_id uuid, p_event text)
returns text
language plpgsql security definer set search_path = ''
as $claim_cel$
declare
  v_event_id uuid;
  v_tier text;
begin
  if p_user_id is null or p_event is null
    or p_event !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
  then return null; end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('account-lifecycle:' || p_user_id::text, 0)
  );
  if not private.play_support_account_exists(p_user_id)
    or exists (select 1 from public.account_deletion_requests d where d.old_user_id = p_user_id)
  then return null; end if;

  v_event_id := p_event::uuid;
  update private.play_support_entitlements e
  set celebration_claimed_at = pg_catalog.clock_timestamp()
  where e.user_id = p_user_id
    and e.grant_event_id = v_event_id
    and e.celebration_claimed_at is null
    and e.granted_at >= pg_catalog.now() - interval '10 minutes'
  returning pg_catalog.split_part(e.sku, '_', 2) into v_tier;

  return v_tier;
end;
$claim_cel$;

revoke all on function
  private.play_support_lock_receipt(uuid, bigint),
  private.play_support_grant_receipt(uuid, bigint),
  private.play_support_revoke_receipt(uuid, bigint),
  private.play_support_delete_account(uuid, uuid, bigint),
  private.play_support_ack_eligible(private.play_support_receipts),
  private.play_support_owner_projection(uuid),
  private.play_support_public_badge(uuid),
  private.play_support_set_preference(uuid, boolean, text, boolean),
  private.play_support_claim_celebration(uuid, text),
  arcade_ws_api.play_support_public_projection(uuid[]),
  arcade_ws_api.account_lifecycle_status(uuid),
  arcade_play_api.play_support_begin_ack(uuid, bigint),
  arcade_play_api.play_support_recover_ack(uuid, bigint),
  arcade_play_api.play_support_finish_ack(uuid, bigint, uuid, text),
  arcade_play_api.play_support_claim_inbox(text, bytea),
  arcade_play_api.play_support_reschedule_inbox(text, bytea, bigint, timestamptz, boolean),
  arcade_play_api.play_support_enqueue_inbox(text, bytea, integer, bytea, bytea, bytea, text, timestamptz),
  arcade_play_api.play_support_complete_inbox(uuid, bigint),
  arcade_play_api.play_support_inbox_is_complete(text, bytea, text),
  arcade_play_api.play_support_apply_purchase(text, bytea, bigint, text, text, text, boolean, text, timestamptz, boolean),
  arcade_play_api.play_support_checkout(uuid, text, uuid, bytea),
  arcade_play_api.play_support_restore_binding(uuid),
  arcade_play_api.play_support_record_incident(text, bytea, bigint, text, text),
  arcade_play_api.play_support_stage_checkout_safe(),
  arcade_play_api.play_support_record_verified_void(text, bytea, text),
  arcade_play_api.play_support_claim_with_void(text, bytea),
  arcade_play_api.play_support_apply_verified_void(text, bytea, bigint),
  arcade_play_api.play_support_record_void_hint(text, bytea, text),
  arcade_play_api.play_support_void_complete(text, bytea, text),
  arcade_play_api.play_support_void_cursor(text),
  arcade_play_api.play_support_advance_void_cursor(text, timestamptz, timestamptz, text, timestamptz, text, boolean)
  from public, anon, authenticated, service_role, play_support_writer, arcade_ws_runtime;

grant execute on function private.play_support_delete_account(uuid, uuid, bigint) to postgres;

grant execute on function
  private.play_support_owner_projection(uuid),
  private.play_support_public_badge(uuid),
  private.play_support_set_preference(uuid, boolean, text, boolean),
  private.play_support_claim_celebration(uuid, text)
  to service_role;

grant execute on function
  arcade_ws_api.play_support_public_projection(uuid[]),
  arcade_ws_api.account_lifecycle_status(uuid)
  to arcade_ws_runtime;

grant execute on function
  arcade_play_api.play_support_begin_ack(uuid, bigint),
  arcade_play_api.play_support_recover_ack(uuid, bigint),
  arcade_play_api.play_support_finish_ack(uuid, bigint, uuid, text),
  arcade_play_api.play_support_claim_inbox(text, bytea),
  arcade_play_api.play_support_reschedule_inbox(text, bytea, bigint, timestamptz, boolean),
  arcade_play_api.play_support_enqueue_inbox(text, bytea, integer, bytea, bytea, bytea, text, timestamptz),
  arcade_play_api.play_support_complete_inbox(uuid, bigint),
  arcade_play_api.play_support_inbox_is_complete(text, bytea, text),
  arcade_play_api.play_support_apply_purchase(text, bytea, bigint, text, text, text, boolean, text, timestamptz, boolean),
  arcade_play_api.play_support_checkout(uuid, text, uuid, bytea),
  arcade_play_api.play_support_restore_binding(uuid),
  arcade_play_api.play_support_record_incident(text, bytea, bigint, text, text),
  arcade_play_api.play_support_stage_checkout_safe(),
  arcade_play_api.play_support_record_verified_void(text, bytea, text),
  arcade_play_api.play_support_claim_with_void(text, bytea),
  arcade_play_api.play_support_apply_verified_void(text, bytea, bigint),
  arcade_play_api.play_support_record_void_hint(text, bytea, text),
  arcade_play_api.play_support_void_complete(text, bytea, text),
  arcade_play_api.play_support_void_cursor(text),
  arcade_play_api.play_support_advance_void_cursor(text, timestamptz, timestamptz, text, timestamptz, text, boolean)
  to play_support_writer;
$routines$;

   perform pg_catalog.set_config('role', previous_role, true);
 end;

 execute $cleanup$
revoke create on schema private, arcade_ws_api, arcade_play_api from play_support_owner;
revoke play_support_owner from current_user granted by current_user;
$cleanup$;

 -- Post-apply security and schema boundary verification.
 if (select pg_catalog.count(*) from pg_catalog.pg_roles r
     where r.rolname in ('play_support_owner','arcade_ws_runtime','play_support_writer')
       and not (r.rolcanlogin or r.rolsuper or r.rolbypassrls or r.rolinherit
         or r.rolcreaterole or r.rolcreatedb or r.rolreplication)) <> 3
 then raise exception 'Play support roles contract mismatch'; end if;

 if exists (
   select 1 from pg_catalog.pg_auth_members m
   where m.member in ('play_support_owner'::regrole, 'arcade_ws_runtime'::regrole, 'play_support_writer'::regrole)
     or (m.roleid in ('play_support_owner'::regrole, 'arcade_ws_runtime'::regrole, 'play_support_writer'::regrole)
       and (m.member <> current_user::regrole or m.set_option or m.inherit_option or not m.admin_option))
 ) or pg_catalog.has_schema_privilege('play_support_owner', 'private', 'CREATE')
   or pg_catalog.has_schema_privilege('play_support_owner', 'arcade_ws_api', 'CREATE')
   or pg_catalog.has_schema_privilege('play_support_owner', 'arcade_play_api', 'CREATE')
   or pg_catalog.has_schema_privilege('arcade_ws_runtime', 'private', 'USAGE,CREATE')
   or pg_catalog.has_schema_privilege('arcade_ws_runtime', 'auth', 'USAGE,CREATE')
   or pg_catalog.has_schema_privilege('arcade_ws_runtime', 'arcade_play_api', 'USAGE,CREATE')
   or pg_catalog.has_schema_privilege('arcade_ws_runtime', 'arcade_ws_api', 'CREATE')
   or pg_catalog.has_schema_privilege('play_support_writer', 'private', 'USAGE,CREATE')
   or pg_catalog.has_schema_privilege('play_support_writer', 'auth', 'USAGE,CREATE')
   or pg_catalog.has_schema_privilege('play_support_writer', 'arcade_ws_api', 'USAGE,CREATE')
   or pg_catalog.has_schema_privilege('play_support_writer', 'arcade_play_api', 'CREATE')
   or pg_catalog.has_any_column_privilege('arcade_ws_runtime', 'auth.users', 'SELECT')
   or pg_catalog.has_any_column_privilege('arcade_ws_runtime', 'public.account_deletion_requests', 'SELECT')
 then raise exception 'Unexpected play support role membership or schema privilege'; end if;

 if exists (
   select 1 from pg_catalog.pg_namespace n
   cross join lateral pg_catalog.aclexplode(coalesce(n.nspacl, pg_catalog.acldefault('n', n.nspowner))) a
   where (n.oid = 'arcade_ws_api'::regnamespace
       and (a.grantee not in (n.nspowner, 'play_support_owner'::regrole, 'arcade_ws_runtime'::regrole)
         or (a.grantee <> n.nspowner and (a.privilege_type <> 'USAGE' or a.is_grantable))))
     or (n.oid = 'arcade_play_api'::regnamespace
       and (a.grantee not in (n.nspowner, 'play_support_owner'::regrole, 'play_support_writer'::regrole)
         or (a.grantee <> n.nspowner and (a.privilege_type <> 'USAGE' or a.is_grantable))))
 ) then raise exception 'Unexpected play support API schema privilege'; end if;

 if (select pg_catalog.count(*) from pg_catalog.pg_class c
     where c.relnamespace = 'private'::regnamespace and c.relname ~ '^play_support_'
       and c.relkind = 'r' and c.relowner = 'play_support_owner'::regrole and c.relrowsecurity) <> 7
 then raise exception 'Play support table owner/RLS mismatch'; end if;

 if exists(select 1 from private.play_support_bindings)
 or exists(select 1 from private.play_support_intents)
 or exists(select 1 from private.play_support_receipts)
 or exists(select 1 from private.play_support_entitlements)
 or exists(select 1 from private.play_support_preferences)
 or exists(select 1 from private.play_support_inbox)
 or exists(select 1 from private.play_support_reconcile_cursor)
 then raise exception 'Play support tables not empty'; end if;

 if exists (
   select 1 from pg_catalog.pg_class c,
     (values('public'),('anon'),('authenticated'),('service_role'),('play_support_writer'),('arcade_ws_runtime')) r(role)
   where c.relnamespace = 'private'::regnamespace and c.relname ~ '^play_support_' and c.relkind = 'r'
     and (pg_catalog.has_table_privilege(r.role, c.oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
       or pg_catalog.has_any_column_privilege(r.role, c.oid, 'SELECT,INSERT,UPDATE,REFERENCES'))
 ) then raise exception 'Play support table privileges mismatch'; end if;

 if (select pg_catalog.count(*) from pg_catalog.pg_proc p where p.pronamespace = 'arcade_play_api'::regnamespace) <> 20
 or (select pg_catalog.count(*) from pg_catalog.pg_proc p where p.pronamespace = 'arcade_ws_api'::regnamespace) <> 2
 or (select pg_catalog.count(*) from pg_catalog.pg_proc p where p.pronamespace = 'private'::regnamespace and p.proname ~ '^play_support_') <> 10
 then raise exception 'Play support routine count mismatch'; end if;

 if exists (
   select 1 from pg_catalog.pg_proc p
   cross join lateral pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) a
   where p.pronamespace = 'arcade_play_api'::regnamespace
     and (p.proowner <> 'play_support_owner'::regrole or not p.prosecdef
       or not coalesce(p.proconfig @> array['search_path=""'], false)
       or not pg_catalog.has_function_privilege('play_support_writer', p.oid, 'EXECUTE')
       or a.grantee not in (p.proowner, 'play_support_writer'::regrole)
       or (a.grantee = 'play_support_writer'::regrole and a.is_grantable))
 ) or exists (
   select 1 from pg_catalog.pg_proc p
   cross join lateral pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) a
   where p.pronamespace = 'arcade_ws_api'::regnamespace
     and (p.proowner <> 'play_support_owner'::regrole or not p.prosecdef
       or not coalesce(p.proconfig @> array['search_path=""'], false)
       or not pg_catalog.has_function_privilege('arcade_ws_runtime', p.oid, 'EXECUTE')
       or a.grantee not in (p.proowner, 'arcade_ws_runtime'::regrole)
       or (a.grantee = 'arcade_ws_runtime'::regrole and a.is_grantable))
 ) or exists (
   select 1 from pg_catalog.pg_proc p
   cross join lateral pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) a
   where p.pronamespace = 'private'::regnamespace and p.proname ~ '^play_support_'
     and (not coalesce(p.proconfig @> array['search_path=""'], false)
       or (p.oid = 'private.play_support_account_exists(uuid)'::regprocedure
         and (p.proowner <> 'postgres'::regrole or not p.prosecdef
           or not pg_catalog.has_function_privilege('play_support_owner', p.oid, 'EXECUTE')
           or a.grantee not in (p.proowner, 'play_support_owner'::regrole)
           or (a.grantee = 'play_support_owner'::regrole and a.is_grantable)))
       or (p.oid = 'private.play_support_delete_account(uuid,uuid,bigint)'::regprocedure
         and (p.proowner <> 'play_support_owner'::regrole or not p.prosecdef
           or not pg_catalog.has_function_privilege('postgres', p.oid, 'EXECUTE')
           or a.grantee not in (p.proowner, 'postgres'::regrole)
           or (a.grantee = 'postgres'::regrole and a.is_grantable)))
       or (p.oid in (
           'private.play_support_owner_projection(uuid)'::regprocedure,
           'private.play_support_public_badge(uuid)'::regprocedure,
           'private.play_support_set_preference(uuid,boolean,text,boolean)'::regprocedure,
           'private.play_support_claim_celebration(uuid,text)'::regprocedure)
         and (p.proowner <> 'play_support_owner'::regrole or not p.prosecdef
           or not pg_catalog.has_function_privilege('service_role', p.oid, 'EXECUTE')
           or a.grantee not in (p.proowner, 'service_role'::regrole)
           or (a.grantee = 'service_role'::regrole and a.is_grantable)))
       or (p.oid in (
           'private.play_support_lock_receipt(uuid,bigint)'::regprocedure,
           'private.play_support_ack_eligible(private.play_support_receipts)'::regprocedure)
         and (p.proowner <> 'play_support_owner'::regrole or p.prosecdef
           or a.grantee <> p.proowner))
       or (p.oid in (
           'private.play_support_grant_receipt(uuid,bigint)'::regprocedure,
           'private.play_support_revoke_receipt(uuid,bigint)'::regprocedure)
         and (p.proowner <> 'play_support_owner'::regrole or not p.prosecdef
           or a.grantee <> p.proowner)))
 ) then raise exception 'Play support routine privileges mismatch'; end if;

 if (select pg_catalog.count(*) from pg_catalog.pg_policy
     where (polrelid = 'public.account_deletion_requests'::regclass
         and polname in ('play_support_lease_read','play_support_lease_lock','play_support_no_lease_write'))
       or (polrelid = 'public.user_profiles'::regclass
         and polname = 'play_support_visible_profile')) <> 4
   or not pg_catalog.has_column_privilege('play_support_owner', 'public.account_deletion_requests', 'lease_until', 'UPDATE')
   or pg_catalog.has_column_privilege('play_support_owner', 'public.account_deletion_requests', 'request_id', 'UPDATE')
   or pg_catalog.has_table_privilege('play_support_owner', 'public.account_deletion_requests', 'INSERT,DELETE,TRUNCATE,REFERENCES,TRIGGER')
   or not pg_catalog.has_column_privilege('play_support_owner', 'public.user_profiles', 'public_profile_blocked', 'SELECT')
   or pg_catalog.has_table_privilege('play_support_owner', 'public.user_profiles', 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
 then raise exception 'Play support external table policy/privilege mismatch'; end if;

 for stat in select * from pg_stat_xact_user_tables where schemaname<>'supabase_migrations' loop
  delta:=array[stat.n_tup_ins-coalesce((stats_before->stat.relid::text->>0)::bigint,0),stat.n_tup_upd-coalesce((stats_before->stat.relid::text->>1)::bigint,0),stat.n_tup_del-coalesce((stats_before->stat.relid::text->>2)::bigint,0)];
  if delta is distinct from (array[0,0,0]::bigint[]) then raise exception 'Unexpected data DML: %.%',stat.schemaname,stat.relname; end if;
 end loop;

 insert into supabase_migrations.schema_migrations(version,name,statements)
 values('20261210120000','play_support_production',array['source_sha256='||source_hash]);
end $contract$;
commit;
