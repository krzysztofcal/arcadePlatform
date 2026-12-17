-- Optional presentation only. The existing environment ceiling remains authoritative.
create table private.feature_switches (
  name text primary key check (name in ('poker_table_photos')),
  enabled boolean not null,
  revision bigint not null default 1 check (revision > 0),
  changed_at timestamptz not null default clock_timestamp()
);
create table private.feature_switch_history (
  name text not null,
  revision bigint not null,
  enabled boolean not null,
  reason text not null check (length(btrim(reason)) between 1 and 200),
  changed_by name not null default session_user,
  changed_at timestamptz not null,
  primary key(name, revision)
);
revoke all on private.feature_switches, private.feature_switch_history from public, anon, authenticated, service_role;
grant select(name, enabled) on private.feature_switches to service_role;
alter table private.feature_switches enable row level security;
alter table private.feature_switch_history enable row level security;
create policy feature_switch_reader on private.feature_switches for select to service_role using (true);

-- Preserve current behaviour in both environments. Never turns on a disabled build.
with initial as (
  insert into private.feature_switches(name, enabled) values ('poker_table_photos', true)
  returning *
)
insert into private.feature_switch_history(name, revision, enabled, changed_at, reason)
select name, revision, enabled, changed_at, 'Initial environment ceiling' from initial;

-- Called by the database owner only in the approved SQL session. No service RPC.
create function private.set_feature_switch(p_name text, p_expected bigint, p_enabled boolean, p_reason text)
returns bigint language plpgsql security invoker set search_path = pg_catalog as $$
declare updated private.feature_switches%rowtype;
begin
  update private.feature_switches
     set enabled = p_enabled, revision = revision + 1, changed_at = clock_timestamp()
   where name = p_name and revision = p_expected and enabled <> p_enabled
   returning * into updated;
  if not found then raise exception 'Unknown switch, stale revision or no change'; end if;
  insert into private.feature_switch_history(name, revision, enabled, changed_at, reason)
  values (updated.name, updated.revision, updated.enabled, updated.changed_at, p_reason);
  return updated.revision;
end;
$$;
revoke all on function private.set_feature_switch(text,bigint,boolean,text) from public, anon, authenticated, service_role;
