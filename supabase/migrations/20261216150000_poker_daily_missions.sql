-- #798: Poker daily missions. Additive only. Missions stay OFF until the OWNER enables them (settings.enabled).
create schema if not exists private;
grant usage on schema private to service_role;

create table private.poker_mission_settings (
 singleton boolean primary key default true check (singleton),
 enabled boolean not null default false,
 all_bonus integer not null default 100 check (all_bonus between 0 and 1000),
 daily_cap integer not null default 400 check (daily_cap between 0 and 5000)
);
insert into private.poker_mission_settings(singleton) values (true);

create table private.poker_mission_catalog (
 code text primary key check (code ~ '^[a-z0-9_]{3,40}$'),
 kind text not null check (kind in ('hands_played','hands_won','showdowns','big_pot')),
 difficulty text not null check (difficulty in ('easy','medium','hard')),
 target integer not null check (target between 1 and 100),
 param integer not null default 0 check (param between 0 and 1000),
 reward integer not null check (reward between 1 and 1000),
 enabled boolean not null default true
);
-- param = minimum net win in big blinds (big_pot only).
insert into private.poker_mission_catalog(code,kind,difficulty,target,param,reward) values
 ('play_5','hands_played','easy',5,0,50),
 ('play_12','hands_played','medium',12,0,100),
 ('play_25','hands_played','hard',25,0,150),
 ('win_2','hands_won','easy',2,0,50),
 ('win_4','hands_won','medium',4,0,100),
 ('win_7','hands_won','hard',7,0,150),
 ('showdown_2','showdowns','easy',2,0,50),
 ('showdown_4','showdowns','medium',4,0,100),
 ('showdown_6','showdowns','hard',6,0,150),
 ('big_pot_20','big_pot','medium',1,20,100),
 ('big_pot_50','big_pot','hard',1,50,150);

create table public.poker_mission_days (
 user_id uuid not null references auth.users(id) on delete cascade,
 day date not null,
 slot smallint not null check (slot between 1 and 3),
 code text not null,
 kind text not null,
 difficulty text not null,
 target integer not null check (target > 0),
 param integer not null default 0,
 reward integer not null check (reward > 0),
 progress integer not null default 0 check (progress >= 0 and progress <= target),
 completed_at timestamptz,
 claimed_at timestamptz,
 transaction_id uuid,
 primary key (user_id, day, slot)
);

create table public.poker_mission_hands (
 user_id uuid not null references auth.users(id) on delete cascade,
 table_id uuid not null,
 hand_id text not null check (length(hand_id) between 1 and 200),
 day date not null,
 primary key (user_id, table_id, hand_id)
);

create table public.poker_mission_all_claims (
 user_id uuid not null references auth.users(id) on delete cascade,
 day date not null,
 reward integer not null check (reward > 0),
 transaction_id uuid not null,
 claimed_at timestamptz not null default now(),
 primary key (user_id, day)
);

alter table private.poker_mission_settings enable row level security;
alter table private.poker_mission_catalog enable row level security;
alter table public.poker_mission_days enable row level security;
alter table public.poker_mission_hands enable row level security;
alter table public.poker_mission_all_claims enable row level security;
revoke all on private.poker_mission_settings, private.poker_mission_catalog,
 public.poker_mission_days, public.poker_mission_hands, public.poker_mission_all_claims from public, anon, authenticated;
grant select on private.poker_mission_settings, private.poker_mission_catalog to service_role;
grant select, insert, update, delete on public.poker_mission_days, public.poker_mission_hands, public.poker_mission_all_claims to service_role;

-- Deterministic per (user, day): one easy, one medium, one hard mission of distinct kinds.
-- Also trims this user's rows older than 30 days (bounded, per user).
create or replace function private.poker_mission_assign(p_user uuid, p_day date)
returns void language plpgsql set search_path = '' as $$
declare
 used text[] := array[]::text[];
 d text;
 s smallint := 0;
 r record;
begin
 if exists (select 1 from public.poker_mission_days where user_id = p_user and day = p_day) then
  return;
 end if;
 delete from public.poker_mission_days where user_id = p_user and day < p_day - 30;
 foreach d in array array['easy','medium','hard'] loop
  s := s + 1;
  select c.code, c.kind, c.target, c.param, c.reward into r
  from private.poker_mission_catalog c
  where c.enabled and c.difficulty = d and not (c.kind = any(used))
  order by md5(p_user::text || ':' || p_day::text || ':' || c.code)
  limit 1;
  if found then
   insert into public.poker_mission_days(user_id, day, slot, code, kind, difficulty, target, param, reward)
   values (p_user, p_day, s, r.code, r.kind, d, r.target, r.param, r.reward)
   on conflict (user_id, day, slot) do nothing;
   used := used || r.kind;
  end if;
 end loop;
end;
$$;

-- Called by the WS server once per (user, settled hand) for players with a voluntary action.
-- Returns the number of missions advanced. Idempotent per (user, table, hand).
create or replace function private.poker_mission_record_hand(
 p_user uuid, p_table uuid, p_hand text, p_won boolean, p_showdown boolean, p_net bigint, p_big_blind integer)
returns integer language plpgsql set search_path = '' as $$
declare
 v_day date := (now() at time zone 'utc')::date;
 v_rows integer := 0;
begin
 if not coalesce((select enabled from private.poker_mission_settings where singleton), false) then
  return 0;
 end if;
 insert into public.poker_mission_hands(user_id, table_id, hand_id, day)
 values (p_user, p_table, p_hand, v_day)
 on conflict (user_id, table_id, hand_id) do nothing;
 if not found then
  return 0;
 end if;
 delete from public.poker_mission_hands where user_id = p_user and day < v_day - 1;
 perform private.poker_mission_assign(p_user, v_day);
 update public.poker_mission_days d
 set progress = d.progress + 1,
     completed_at = case when d.progress + 1 >= d.target then coalesce(d.completed_at, now()) else d.completed_at end
 where d.user_id = p_user and d.day = v_day and d.progress < d.target
   and (d.kind = 'hands_played'
     or (d.kind = 'hands_won' and p_won)
     or (d.kind = 'showdowns' and p_showdown)
     or (d.kind = 'big_pot' and p_big_blind > 0 and p_net >= d.param::bigint * p_big_blind));
 get diagnostics v_rows = row_count;
 return v_rows;
end;
$$;

revoke all on function private.poker_mission_assign(uuid, date) from public, anon, authenticated;
revoke all on function private.poker_mission_record_hand(uuid, uuid, text, boolean, boolean, bigint, integer) from public, anon, authenticated;
grant execute on function private.poker_mission_assign(uuid, date) to service_role;
grant execute on function private.poker_mission_record_hand(uuid, uuid, text, boolean, boolean, bigint, integer) to service_role;
