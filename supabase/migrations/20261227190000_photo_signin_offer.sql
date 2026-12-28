-- An answer silences only the sign-in prompt. It never grants permission to use a photo.
create table if not exists private.profile_photo_offer_answers (
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('google', 'facebook')),
  primary key (user_id, provider)
);
alter table private.profile_photo_offer_answers enable row level security;
revoke all on private.profile_photo_offer_answers from public, anon, authenticated, service_role;
grant select, insert on private.profile_photo_offer_answers to service_role;

alter table private.feature_switches
  drop constraint if exists feature_switches_name_check,
  add constraint feature_switches_name_check
    check (name in ('poker_table_photos', 'play_sales', 'xp_leaderboard', 'public_profiles', 'facebook_photo', 'photo_signin_offer'));

with inserted as (
  insert into private.feature_switches(name, enabled)
  values ('photo_signin_offer', false)
  on conflict (name) do nothing
  returning *
)
insert into private.feature_switch_history(name, revision, enabled, changed_at, reason)
select name, revision, enabled, changed_at, 'Initial disabled state'
from inserted
on conflict (name, revision) do nothing;
