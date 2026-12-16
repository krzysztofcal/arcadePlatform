-- #803: Poker achievements. Additive only. OFF until the OWNER enables them (settings.enabled).
create schema if not exists private;
grant usage on schema private to service_role;

create table private.poker_achievement_settings (
 singleton boolean primary key default true check (singleton),
 enabled boolean not null default false
);
insert into private.poker_achievement_settings(singleton) values (true);

create table private.poker_achievement_catalog (
 code text primary key check (code ~ '^[a-z0-9_]{3,40}$'),
 kind text not null check (kind in ('wins','showdown_wins','hands_played','rank_win','royal_flush','high_card_win','big_pot','bankroll')),
 threshold integer not null check (threshold between 1 and 100000000),
 hidden boolean not null default false,
 public boolean not null default true,
 sort integer not null,
 icon text not null check (length(icon) between 1 and 8),
 name_en text not null, name_pl text not null, desc_en text not null, desc_pl text not null,
 enabled boolean not null default true
);
-- threshold: count for wins/showdown_wins/hands_played; hand category for rank_win (7 full house, 8 quads, 9 straight flush);
-- big blinds for big_pot; CH for bankroll. Bankroll achievements are private (public = false).
insert into private.poker_achievement_catalog(code,kind,threshold,hidden,public,sort,icon,name_en,name_pl,desc_en,desc_pl) values
 ('first_win','wins',1,false,true,10,'🏆','First win','Pierwsza wygrana','Win your first pot.','Wygraj pierwszą pulę.'),
 ('wins_10','wins',10,false,true,20,'🥉','Winner','Zwycięzca','Win at least one pot in 10 hands.','Wygraj co najmniej jedną pulę w 10 rozdaniach.'),
 ('wins_100','wins',100,false,true,30,'🥇','Pot collector','Kolekcjoner pul','Win at least one pot in 100 hands.','Wygraj co najmniej jedną pulę w 100 rozdaniach.'),
 ('first_showdown_win','showdown_wins',1,false,true,40,'🃏','Show them','Karty na stół','Win a pot at showdown.','Wygraj pulę w showdownie.'),
 ('hands_10','hands_played',10,false,true,50,'🎲','Getting started','Na rozgrzewkę','Play 10 hands.','Rozegraj 10 rozdań.'),
 ('hands_100','hands_played',100,false,true,60,'♠️','Regular','Stały bywalec','Play 100 hands.','Rozegraj 100 rozdań.'),
 ('hands_1000','hands_played',1000,false,true,70,'🎖️','Veteran','Weteran','Play 1,000 hands.','Rozegraj 1000 rozdań.'),
 ('full_house','rank_win',7,false,true,80,'🏠','Full house','Full','Win at showdown with a full house.','Wygraj w showdownie fullem.'),
 ('quads','rank_win',8,false,true,90,'🍀','Four of a kind','Kareta','Win at showdown with four of a kind.','Wygraj w showdownie karetą.'),
 ('straight_flush','rank_win',9,false,true,100,'🌈','Straight flush','Poker','Win at showdown with a straight flush.','Wygraj w showdownie pokerem.'),
 ('royal_flush','royal_flush',1,true,true,110,'👑','Royal flush','Poker królewski','Win at showdown with a royal flush.','Wygraj w showdownie pokerem królewskim.'),
 ('high_card_win','high_card_win',1,true,true,120,'🎭','Nothing but nerve','Same nerwy','Win at showdown with just a high card.','Wygraj w showdownie samą wysoką kartą.'),
 ('big_pot','big_pot',50,false,true,130,'💰','Big pot','Duża pula','Take at least 50 big blinds from a single pot.','Zgarnij co najmniej 50 big blindów z jednej puli.'),
 ('bankroll_5k','bankroll',5000,false,false,140,'💎','5,000 CH bankroll','Bankroll 5000 CH','Open achievements with at least 5,000 CH in your account.','Otwórz osiągnięcia, mając co najmniej 5000 CH na koncie.'),
 ('bankroll_10k','bankroll',10000,false,false,150,'💠','10,000 CH bankroll','Bankroll 10 000 CH','Open achievements with at least 10,000 CH in your account.','Otwórz osiągnięcia, mając co najmniej 10 000 CH na koncie.');

create table public.poker_player_stats (
 user_id uuid primary key references auth.users(id) on delete cascade,
 hands_played integer not null default 0 check (hands_played >= 0),
 wins integer not null default 0 check (wins >= 0),
 showdown_wins integer not null default 0 check (showdown_wins >= 0),
 updated_at timestamptz not null default now()
);

create table public.poker_player_achievements (
 user_id uuid not null references auth.users(id) on delete cascade,
 code text not null,
 unlocked_at timestamptz not null,
 seen_at timestamptz,
 table_id uuid,
 hand_id text,
 primary key (user_id, code)
);

create table public.poker_achievement_hands (
 user_id uuid not null references auth.users(id) on delete cascade,
 table_id uuid not null,
 hand_id text not null check (length(hand_id) between 1 and 200),
 day date not null,
 primary key (user_id, table_id, hand_id)
);

-- The per-hand trim deletes this user's rows older than yesterday; index it so the cost does not grow with play.
create index poker_achievement_hands_user_day_idx on public.poker_achievement_hands (user_id, day);

alter table private.poker_achievement_settings enable row level security;
alter table private.poker_achievement_catalog enable row level security;
alter table public.poker_player_stats enable row level security;
alter table public.poker_player_achievements enable row level security;
alter table public.poker_achievement_hands enable row level security;
revoke all on private.poker_achievement_settings, private.poker_achievement_catalog, public.poker_player_stats,
 public.poker_player_achievements, public.poker_achievement_hands from public, anon, authenticated;
grant select on private.poker_achievement_settings, private.poker_achievement_catalog to service_role;
grant select, insert, update, delete on public.poker_player_stats, public.poker_player_achievements, public.poker_achievement_hands to service_role;

-- Called by the WS server once per (user, settled hand) for players with a manual action. Idempotent per hand.
-- Returns the number of newly unlocked achievements. unlocked_at = the hand's settlement time.
create or replace function private.poker_achievement_record_hand(
 p_user uuid, p_table uuid, p_hand text, p_settled_at timestamptz, p_won boolean, p_showdown_win boolean,
 p_category integer, p_royal boolean, p_pot_share bigint, p_big_blind integer)
returns integer language plpgsql set search_path = '' as $$
declare
 v_at timestamptz := coalesce(p_settled_at, now());
 v_day date := (v_at at time zone 'utc')::date;
 v_played integer; v_wins integer; v_showdowns integer;
 v_rows integer := 0;
begin
 if not coalesce((select enabled from private.poker_achievement_settings where singleton), false) then
  return 0;
 end if;
 insert into public.poker_achievement_hands(user_id, table_id, hand_id, day)
 values (p_user, p_table, p_hand, v_day)
 on conflict (user_id, table_id, hand_id) do nothing;
 if not found then
  return 0;
 end if;
 delete from public.poker_achievement_hands where user_id = p_user and day < v_day - 1;
 insert into public.poker_player_stats as s(user_id, hands_played, wins, showdown_wins)
 values (p_user, 1, case when p_won then 1 else 0 end, case when p_showdown_win then 1 else 0 end)
 on conflict (user_id) do update set
  hands_played = s.hands_played + 1,
  wins = s.wins + case when p_won then 1 else 0 end,
  showdown_wins = s.showdown_wins + case when p_showdown_win then 1 else 0 end,
  updated_at = now()
 returning hands_played, wins, showdown_wins into v_played, v_wins, v_showdowns;
 insert into public.poker_player_achievements(user_id, code, unlocked_at, table_id, hand_id)
 select p_user, c.code, v_at, p_table, p_hand
 from private.poker_achievement_catalog c
 where c.enabled and (
  (c.kind = 'hands_played' and v_played >= c.threshold)
  or (c.kind = 'wins' and v_wins >= c.threshold)
  or (c.kind = 'showdown_wins' and v_showdowns >= c.threshold)
  or (c.kind = 'rank_win' and p_showdown_win and (p_category = c.threshold or (p_royal and c.threshold = 9)))
  or (c.kind = 'royal_flush' and p_showdown_win and p_royal)
  or (c.kind = 'high_card_win' and p_showdown_win and p_category = 1)
  or (c.kind = 'big_pot' and p_won and p_big_blind > 0 and p_pot_share >= c.threshold::bigint * p_big_blind)
 )
 on conflict (user_id, code) do nothing;
 get diagnostics v_rows = row_count;
 return v_rows;
end;
$$;

revoke all on function private.poker_achievement_record_hand(uuid, uuid, text, timestamptz, boolean, boolean, integer, boolean, bigint, integer) from public, anon, authenticated;
grant execute on function private.poker_achievement_record_hand(uuid, uuid, text, timestamptz, boolean, boolean, integer, boolean, bigint, integer) to service_role;
