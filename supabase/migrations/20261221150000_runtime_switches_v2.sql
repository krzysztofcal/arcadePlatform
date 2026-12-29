-- #1324 runtime feature switches v2: allowlist 4 switches and seed initial rows (env ceilings stay authoritative).
alter table private.feature_switches
  drop constraint if exists feature_switches_name_check,
  add constraint feature_switches_name_check
    check (name in ('poker_table_photos', 'play_sales', 'xp_leaderboard', 'public_profiles'));

with inserted as (
  insert into private.feature_switches(name, enabled)
  values
    ('play_sales', true),
    ('xp_leaderboard', true),
    ('public_profiles', true)
  on conflict (name) do nothing
  returning *
)
insert into private.feature_switch_history(name, revision, enabled, changed_at, reason)
select name, revision, enabled, changed_at, 'Initial environment ceiling'
from inserted
on conflict (name, revision) do nothing;
