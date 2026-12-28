-- #1676 runtime feature switch poker_table_3d (3D view of the poker table), seeded disabled.
-- photo_signin_offer stays allowed: its row already exists on Stage (#1646, 20261227190000).
alter table private.feature_switches
  drop constraint if exists feature_switches_name_check,
  add constraint feature_switches_name_check
    check (name in ('poker_table_photos', 'play_sales', 'xp_leaderboard', 'public_profiles', 'facebook_photo', 'photo_signin_offer', 'poker_table_3d'));

with inserted as (
  insert into private.feature_switches(name, enabled)
  values ('poker_table_3d', false)
  on conflict (name) do nothing
  returning *
)
insert into private.feature_switch_history(name, revision, enabled, changed_at, reason)
select name, revision, enabled, changed_at, 'Initial disabled state'
from inserted
on conflict (name, revision) do nothing;
