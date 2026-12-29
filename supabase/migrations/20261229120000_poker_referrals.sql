-- #1595 invite a player. Everything is off after installation: no invitations, no awards, no wallet changes.
-- Invitations are the runtime switch poker_referrals. Awards are private.referral_settings.grants, on purpose
-- outside the switches because they move CH.
create table private.referral_settings (
  singleton boolean primary key default true check (singleton),
  grants boolean not null default false
);
insert into private.referral_settings default values;

create table private.referral_codes (
  inviter uuid primary key references auth.users(id) on delete cascade,
  code text not null unique check (code ~ '^[A-Za-z0-9_-]{22}$'),
  revoked boolean not null default false
);

create table private.referral_intents (
  digest text primary key check (digest ~ '^[a-f0-9]{64}$'),
  code text not null references private.referral_codes(code) on delete cascade,
  email_commitment text,
  issued_at timestamptz not null default clock_timestamp(),
  expires_at timestamptz not null default (clock_timestamp() + interval '24 hours')
);
create index referral_intent_expiry on private.referral_intents(expires_at);
create index referral_intent_code on private.referral_intents(code);

-- One row per invited account. A qualified pair takes one of the five monthly slots at once and keeps it until it is
-- paid or disqualified. Deleting the invited account never frees a paid slot.
create table private.referral_pairs (
  id uuid primary key default gen_random_uuid(),
  inviter uuid references auth.users(id) on delete set null,
  invitee uuid unique references auth.users(id) on delete set null,
  ticket_hash text unique,
  account_created timestamptz not null,
  verified_at timestamptz not null,
  bound_at timestamptz not null default clock_timestamp(),
  deadline timestamptz not null,
  check_at timestamptz not null default now(),
  state text not null default 'tracking' check (state in ('tracking','qualified','held','paid','capped','expired','disqualified')),
  qualified_at timestamptz,
  month_utc date,
  slot smallint check (slot between 1 and 5),
  inviter_tx uuid unique,
  invitee_tx uuid unique,
  inviter_read boolean not null default false,
  invitee_read boolean not null default false,
  paid_at timestamptz,
  check (inviter <> invitee),
  check (deadline > account_created and verified_at < deadline),
  check (state not in ('qualified','held','paid','capped') or
    (qualified_at is not null and qualified_at < deadline
     and month_utc is not null and month_utc = date_trunc('month',qualified_at at time zone 'UTC')::date)),
  check ((slot is not null) = (state in ('qualified','held','paid'))),
  check ((state='paid' and inviter_tx is not null and invitee_tx is not null and inviter_tx <> invitee_tx and paid_at is not null)
    or (state <> 'paid' and inviter_tx is null and invitee_tx is null and paid_at is null)),
  unique (inviter, month_utc, slot)
);
create index referral_due on private.referral_pairs(check_at,id) where state in ('tracking','qualified');
create index referral_owner on private.referral_pairs(inviter,state);

create table private.referral_hands (
  pair_id uuid not null references private.referral_pairs(id) on delete cascade,
  table_id uuid not null,
  hand_id text not null,
  settled_at timestamptz not null default now(),
  primary key (pair_id,table_id,hand_id)
);

-- Clear proof of play on identity removal without changing an existing ledger receipt.
create function private.referral_unlink() returns trigger language plpgsql
security definer set search_path = '' as $$
begin
  if new.inviter is null or new.invitee is null then
    delete from private.referral_hands where pair_id = new.id;
    new.ticket_hash := null;
    if new.state <> 'paid' then
      new.state := 'disqualified';
      new.slot := null;
    end if;
  end if;
  return new;
end;
$$;
revoke all on function private.referral_unlink() from public, anon, authenticated;
create trigger referral_unlink before update of inviter,invitee on private.referral_pairs
for each row execute function private.referral_unlink();

alter table private.referral_settings enable row level security;
alter table private.referral_codes enable row level security;
alter table private.referral_intents enable row level security;
alter table private.referral_pairs enable row level security;
alter table private.referral_hands enable row level security;
revoke all on private.referral_settings, private.referral_codes, private.referral_intents,
  private.referral_pairs, private.referral_hands from public, anon, authenticated, service_role;
grant select on private.referral_settings to service_role;
grant select,insert on private.referral_codes to service_role;
grant select,insert,update,delete on private.referral_intents to service_role;
grant select,insert,delete on private.referral_hands to service_role;
grant select,insert,update on private.referral_pairs to service_role;

-- Called at settlement for a player who really acted in the hand. Stores at most the first ten hands of an open
-- invitation. The history of actions is deleted after a short time, so it cannot be the evidence.
create function private.referral_record_hand(p_user uuid, p_table uuid, p_hand text) returns integer
language plpgsql set search_path = '' set lock_timeout = '200ms' as $$
declare v_rows integer;
begin
  insert into private.referral_hands(pair_id,table_id,hand_id)
  select p.id,p_table,p_hand from private.referral_pairs p
  where p.invitee=p_user and p.state='tracking' and now()<p.deadline
    and (select count(*) from private.referral_hands h where h.pair_id=p.id)<10
  on conflict do nothing;
  get diagnostics v_rows = row_count;
  return v_rows;
end;
$$;
revoke all on function private.referral_record_hand(uuid,uuid,text) from public, anon, authenticated;
grant execute on function private.referral_record_hand(uuid,uuid,text) to service_role;

-- Same function as in 20261221120000 plus the referral block.
create or replace function private.poker_record_settled_hand(p_input_text text)
returns jsonb language plpgsql set search_path = '' as $$
declare
 p_input jsonb;
 v_table uuid;
 v_hand text;
 v_settled_at timestamptz;
 v_has_mission boolean;
 v_has_achievement boolean;
 v_chars text[];
 v_xmas_facts jsonb := '[]'::jsonb;
 v_xmas_fact jsonb;
 v_xmas integer := 0;
 v_bb_text text;
 v_bb_num numeric;
 v_bb integer := 0;
 v_fact jsonb;
 v_user uuid;
 v_counted integer := 0;
 v_mission integer := 0;
 v_achievement integer := 0;
 v_referral integer := 0;
 v_errors text[] := array[]::text[];
begin
 begin
  -- Text in, parsed here inside the protected block: a malformed payload is reported, never raised.
  p_input := p_input_text::jsonb;
  v_table := (p_input->>'tableId')::uuid;
  v_hand := p_input->>'handId';
  if v_table is null or v_hand is null or length(v_hand) not between 1 and 200
     or jsonb_typeof(p_input->'facts') is distinct from 'array' then
   return jsonb_build_object('counted', 0, 'errors', array['invalid_input']);
  end if;
  -- A positive whole number written as 10, "10", "10.0", "010", "+10" or "1e1" (stakes are written by
  -- calculateCanonicalPokerStakes as integers); anything else means "no valid big blind".
  -- Production stores stakes as a JSON string inside jsonb ("{\"sb\":1,\"bb\":2}"); accept both shapes.
  select case when jsonb_typeof(t.stakes) = 'string' then (t.stakes #>> '{}')::jsonb else t.stakes end ->> 'bb'
    into v_bb_text from public.poker_tables t where t.id = v_table;
  if v_bb_text ~ '^\s*\+?([0-9]+(\.[0-9]*)?|\.[0-9]+)([eE][+-]?0*[0-9]{1,3})?\s*$' then
   begin
    v_bb_num := btrim(v_bb_text)::numeric;
    if v_bb_num > 0 and v_bb_num = trunc(v_bb_num) and v_bb_num <= 2147483647 then v_bb := v_bb_num::integer; end if;
   exception when others then v_bb := 0;
   end;
  end if;
  -- A feature whose migration is not applied yet is skipped up front (no per-player exceptions).
  v_has_mission := to_regprocedure('private.poker_mission_record_hand(uuid,uuid,text,boolean,boolean,bigint,integer)') is not null;
  v_has_achievement := to_regprocedure('private.poker_achievement_record_hand(uuid,uuid,text,timestamptz,boolean,boolean,integer,boolean,bigint,integer)') is not null;
  for v_fact in select value from jsonb_array_elements(p_input->'facts') loop
   -- Each participant in its own block: an error while checking one player never undoes another player's writes.
   begin
   if coalesce(v_fact->>'userId', '') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then continue; end if;
   v_user := (v_fact->>'userId')::uuid;
   if not exists (
     select 1 from public.poker_actions a
      where a.table_id = v_table and a.hand_id = v_hand and a.user_id = v_user
        and a.action_type in ('FOLD', 'CHECK', 'CALL', 'BET', 'RAISE', 'ALL_IN')
        and a.meta->>'source' = 'human') then
    continue;
   end if;
   if not exists (
     select 1 from public.chips_accounts c
      where c.user_id = v_user and c.account_type = 'USER' and c.status = 'active') then
    continue;
   end if;
   v_counted := v_counted + 1;
   if v_has_mission then begin
    v_mission := v_mission + coalesce(private.poker_mission_record_hand(
      v_user, v_table, v_hand,
      coalesce((v_fact->'mission'->>'won')::boolean, false),
      coalesce((v_fact->'mission'->>'showdown')::boolean, false),
      coalesce((v_fact->'mission'->>'net')::bigint, 0),
      v_bb), 0);
   exception when others or query_canceled then
    v_errors := v_errors || ('mission:' || sqlstate);
   end; end if;
   if v_has_achievement then begin
    -- The settlement time only matters for achievements; a bad value never affects missions.
    v_settled_at := coalesce((p_input->>'settledAt')::timestamptz, now());
    v_achievement := v_achievement + coalesce(private.poker_achievement_record_hand(
      v_user, v_table, v_hand, v_settled_at,
      coalesce((v_fact->'achievement'->>'won')::boolean, false),
      coalesce((v_fact->'achievement'->>'showdownWin')::boolean, false),
      coalesce((v_fact->'achievement'->>'category')::integer, 0),
      coalesce((v_fact->'achievement'->>'royal')::boolean, false),
      coalesce((v_fact->'achievement'->>'potShare')::bigint, 0),
      v_bb), 0);
   exception when others or query_canceled then
    v_errors := v_errors || ('achievement:' || sqlstate);
   end; end if;
   -- #1595: one durable hand of an invited player. Never blocks or fails the settlement (own block, short lock wait).
   begin
    v_referral := v_referral + private.referral_record_hand(v_user, v_table, v_hand);
   exception when others or query_canceled then
    v_errors := v_errors || ('referral:' || sqlstate);
   end;
   -- #1635: only collect counted players who played with a Christmas character; they are recorded after the loop
   -- in one protected block, so a Christmas error never touches missions or regular achievements and an ordinary
   -- hand (or any hand after the event) opens no extra subtransaction.
   if jsonb_typeof(v_fact->'achievement'->'christmas') = 'array'
      and jsonb_array_length(v_fact->'achievement'->'christmas') > 0 then
    v_xmas_facts := v_xmas_facts || jsonb_build_array(jsonb_build_object('u', v_user, 'c', v_fact->'achievement'->'christmas'));
   end if;
   exception when others or query_canceled then
    v_errors := v_errors || ('participant:' || sqlstate);
   end;
  end loop;
  if jsonb_array_length(v_xmas_facts) > 0 then begin
   if to_regprocedure('private.poker_achievement_unlock_christmas(uuid,uuid,text,timestamptz,text[])') is not null then
    v_settled_at := coalesce((p_input->>'settledAt')::timestamptz, now());
    for v_xmas_fact in select value from jsonb_array_elements(v_xmas_facts) loop
     select array(select jsonb_array_elements_text(v_xmas_fact->'c')) into v_chars;
     v_xmas := v_xmas + coalesce(private.poker_achievement_unlock_christmas(
       (v_xmas_fact->>'u')::uuid, v_table, v_hand, v_settled_at, v_chars), 0);
    end loop;
    v_achievement := v_achievement + v_xmas;
   end if;
  exception when others or query_canceled then
   v_errors := v_errors || ('christmas:' || sqlstate);
  end; end if;
 exception when others or query_canceled then
  -- The whole block was rolled back: nothing it recorded survives, so report zero.
  v_counted := 0; v_mission := 0; v_achievement := 0; v_referral := 0;
  v_errors := v_errors || ('outer:' || sqlstate);
 end;
 return jsonb_build_object('counted', v_counted, 'missions', v_mission, 'achievements', v_achievement, 'referrals', v_referral, 'errors', v_errors);
end;
$$;

revoke all on function private.poker_record_settled_hand(text) from public, anon, authenticated;
grant execute on function private.poker_record_settled_hand(text) to service_role;

alter table private.feature_switches
  drop constraint if exists feature_switches_name_check,
  add constraint feature_switches_name_check
    check (name in ('poker_table_photos', 'play_sales', 'xp_leaderboard', 'public_profiles', 'facebook_photo', 'photo_signin_offer', 'poker_table_3d', 'poker_referrals'));

with inserted as (
  insert into private.feature_switches(name, enabled)
  values ('poker_referrals', false)
  on conflict (name) do nothing
  returning *
)
insert into private.feature_switch_history(name, revision, enabled, changed_at, reason)
select name, revision, enabled, changed_at, 'Initial disabled state'
from inserted
on conflict (name, revision) do nothing;
