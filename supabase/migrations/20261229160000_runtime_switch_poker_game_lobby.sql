-- #1708 runtime feature switch poker_game_lobby (game-like poker lobby), seeded disabled.
alter table private.feature_switches
  drop constraint if exists feature_switches_name_check,
  add constraint feature_switches_name_check
    check (name in ('poker_table_photos', 'play_sales', 'xp_leaderboard', 'public_profiles', 'facebook_photo', 'photo_signin_offer', 'poker_table_3d', 'poker_referrals', 'poker_rescue', 'poker_game_lobby'));

with inserted as (
  insert into private.feature_switches(name, enabled)
  values ('poker_game_lobby', false)
  on conflict (name) do nothing
  returning *
)
insert into private.feature_switch_history(name, revision, enabled, changed_at, reason)
select name, revision, enabled, changed_at, 'Initial disabled state'
from inserted
on conflict (name, revision) do nothing;
