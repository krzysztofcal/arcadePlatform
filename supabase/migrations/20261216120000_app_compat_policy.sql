-- #1554: dormant emergency version gate for the Android app. Additive only.
-- min_supported_version_code stays NULL (gate off). Only the OWNER sets it, after a GO, in an emergency.
create schema if not exists private;
grant usage on schema private to service_role;
create table private.app_compat_policy (
 singleton boolean primary key default true check(singleton),
 min_supported_version_code integer check(min_supported_version_code is null or min_supported_version_code between 1 and 2100000000),
 updated_at timestamptz not null default statement_timestamp()
);
insert into private.app_compat_policy(singleton,min_supported_version_code) values(true,null);
alter table private.app_compat_policy enable row level security;
revoke all on private.app_compat_policy from public,anon,authenticated;
grant select on private.app_compat_policy to service_role;
