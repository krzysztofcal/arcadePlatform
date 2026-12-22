-- #1646 runtime feature switch: allowlist facebook_photo and seed disabled (env ceiling googlePhotoEnabled stays authoritative).
alter table private.feature_switches
  drop constraint if exists feature_switches_name_check,
  add constraint feature_switches_name_check
    check (name in ('poker_table_photos', 'play_sales', 'xp_leaderboard', 'public_profiles', 'facebook_photo'));

with inserted as (
  insert into private.feature_switches(name, enabled)
  values ('facebook_photo', false)
  on conflict (name) do nothing
  returning *
)
insert into private.feature_switch_history(name, revision, enabled, changed_at, reason)
select name, revision, enabled, changed_at, 'Initial disabled state'
from inserted
on conflict (name, revision) do nothing;
