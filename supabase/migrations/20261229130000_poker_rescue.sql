-- PROMO_BONUS requires a campaign claim. Rescue uses its own counter.
alter type public.chips_tx_type add value if not exists 'POKER_RESCUE_BONUS';

-- Keep the latest UTC counter independently of ledger archival.
create table private.poker_rescue_claims (
  user_id uuid primary key references auth.users(id) on delete cascade,
  claimed_at timestamptz not null,
  daily_count smallint not null check (daily_count between 1 and 3)
);
alter table private.poker_rescue_claims enable row level security;
revoke all on private.poker_rescue_claims from public, anon, authenticated, service_role;
grant select, insert, update on private.poker_rescue_claims to service_role;

-- Also cover pending releases and anomalous nonzero inactive seats.
create index poker_rescue_pending_seats_idx on public.poker_seats (user_id)
  where status is distinct from 'INACTIVE' or stack is distinct from 0 or leave_after_hand is not false;

alter table private.feature_switches
  drop constraint if exists feature_switches_name_check,
  add constraint feature_switches_name_check
    check (name in ('poker_table_photos', 'play_sales', 'xp_leaderboard', 'public_profiles', 'facebook_photo', 'photo_signin_offer', 'poker_table_3d', 'poker_referrals', 'poker_rescue'));

with inserted as (
  insert into private.feature_switches(name, enabled)
  values ('poker_rescue', false)
  on conflict (name) do nothing
  returning *
)
insert into private.feature_switch_history(name, revision, enabled, changed_at, reason)
select name, revision, enabled, changed_at, 'Initial disabled state'
from inserted
on conflict (name, revision) do nothing;
