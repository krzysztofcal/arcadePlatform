-- #797 Scheduled Sit & Go tournaments. Additive. OFF until the OWNER enables private.tournament_settings.enabled.
-- Money: entry fees go USER/bot bankroll -> ESCROW POKER_TOURNAMENT:<id>; prizes go back out of that escrow.
-- Tournament tables never get a POKER_TABLE:<id> escrow, so cash-table buy-in/cash-out cannot touch them.

alter type public.chips_tx_type add value if not exists 'TOURNAMENT_ENTRY';
alter type public.chips_tx_type add value if not exists 'TOURNAMENT_REFUND';
alter type public.chips_tx_type add value if not exists 'TOURNAMENT_PRIZE';

create schema if not exists private;
grant usage on schema private to service_role;

alter table public.poker_tables drop constraint poker_tables_lifecycle_kind_chk;
alter table public.poker_tables add constraint poker_tables_lifecycle_kind_chk
  check (lifecycle_kind in ('STANDARD', 'CONTINUOUS_BOT', 'TOURNAMENT'));
alter table public.poker_tables drop constraint poker_tables_managed_profile_chk;
alter table public.poker_tables add constraint poker_tables_managed_profile_chk check (
  (lifecycle_kind in ('STANDARD', 'TOURNAMENT') and managed_profile_key is null)
  or (lifecycle_kind = 'CONTINUOUS_BOT' and managed_profile_key is not null)
);

create table private.tournament_settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false,
  cycle_minutes integer not null default 10 check (cycle_minutes between 1 and 1440),
  registration_minutes integer not null default 5 check (registration_minutes between 1 and 60),
  start_grace_seconds integer not null default 120 check (start_grace_seconds between 10 and 900),
  rules_template jsonb not null,
  updated_at timestamptz not null default now()
);
insert into private.tournament_settings(singleton, rules_template) values (true, '{
  "entryCh": 100, "seats": 6, "startingStack": 1500, "prizeSplitBps": [6500, 3500],
  "levelSeconds": 180, "timeLimitSeconds": 2400,
  "levels": [
    {"sb":10,"bb":20},{"sb":15,"bb":30},{"sb":20,"bb":40},{"sb":30,"bb":60},{"sb":40,"bb":80},
    {"sb":60,"bb":120},{"sb":80,"bb":160},{"sb":100,"bb":200},{"sb":150,"bb":300},{"sb":200,"bb":400},
    {"sb":300,"bb":600},{"sb":400,"bb":800},{"sb":600,"bb":1200},{"sb":800,"bb":1600},{"sb":1000,"bb":2000}
  ]
}'::jsonb);

-- Written by the WS server when a release hold starts or ends; registration (Netlify) refuses while paused.
create table private.tournament_runtime (
  singleton boolean primary key default true check (singleton),
  registration_paused boolean not null default false,
  paused_reason text,
  updated_at timestamptz not null default now()
);
insert into private.tournament_runtime(singleton) values (true);

create table public.poker_tournaments (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'SIT_AND_GO' check (kind = 'SIT_AND_GO'),
  slot_at timestamptz not null,
  table_index integer not null default 0 check (table_index >= 0),
  registration_opens_at timestamptz not null,
  state text not null default 'REGISTERING'
    check (state in ('SCHEDULED', 'REGISTERING', 'RUNNING', 'FINISHING', 'FINISHED', 'CANCELLED')),
  rules jsonb not null,
  table_id uuid references public.poker_tables(id) on delete restrict,
  result jsonb,
  started_at timestamptz,
  finished_at timestamptz,
  table_closed_at timestamptz,
  cancel_reason text,
  created_at timestamptz not null default now(),
  check (registration_opens_at < slot_at),
  -- Whole seconds, so the value survives a JavaScript Date round trip unchanged.
  check (slot_at = date_trunc('second', slot_at)),
  unique (kind, slot_at, table_index),
  unique (id, kind, slot_at)
);
-- The rules snapshot never changes; a stored result can only be written once (an identical rewrite is a no-op).
create or replace function private.poker_tournaments_guard()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.rules is distinct from old.rules then
    raise exception 'tournament_rules_immutable' using errcode = '23514';
  end if;
  if old.result is not null and new.result is distinct from old.result then
    raise exception 'tournament_result_immutable' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function private.poker_tournaments_guard() from public, anon, authenticated;
create trigger poker_tournaments_guard_trg before update on public.poker_tournaments
  for each row execute function private.poker_tournaments_guard();

create index poker_tournaments_open_idx on public.poker_tournaments (state, slot_at)
  where state in ('SCHEDULED', 'REGISTERING', 'RUNNING', 'FINISHING');

create table public.poker_tournament_entries (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null,
  kind text not null,
  slot_at timestamptz not null,
  participant_id uuid not null default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  bot_id text,
  is_bot boolean not null default false,
  attempt integer not null default 1 check (attempt >= 1),
  state text not null default 'ACTIVE' check (state in ('ACTIVE', 'REFUNDED')),
  entry_tx_key text not null unique,
  refund_tx_key text unique,
  seat_no integer check (seat_no between 1 and 9),
  start_stack bigint check (start_stack > 0),
  place integer check (place >= 1),
  shared_places integer check (shared_places >= 1),
  eliminated_hand_id text,
  prize_ch bigint check (prize_ch >= 0),
  prize_tx_key text unique,
  account_deleted boolean not null default false,
  created_at timestamptz not null default now(),
  foreign key (tournament_id, kind, slot_at) references public.poker_tournaments(id, kind, slot_at) on delete restrict,
  check ((is_bot and bot_id is not null and user_id is null) or (not is_bot and bot_id is null)),
  unique (tournament_id, participant_id)
);
-- One active registration per person per slot, across the slot's parallel tables.
create unique index poker_tournament_entries_one_active_per_slot
  on public.poker_tournament_entries (kind, slot_at, user_id) where state = 'ACTIVE' and not is_bot;
create unique index poker_tournament_entries_seat
  on public.poker_tournament_entries (tournament_id, seat_no) where state = 'ACTIVE' and seat_no is not null;
create index poker_tournament_entries_user_idx on public.poker_tournament_entries (user_id, created_at desc) where user_id is not null;

-- Idempotent client requests: a repeated request key returns the stored result and never starts a new attempt.
create table public.poker_tournament_requests (
  user_id uuid not null references auth.users(id) on delete cascade,
  request_key text not null check (length(request_key) between 8 and 128),
  operation text not null check (operation in ('register', 'unregister')),
  entry_id uuid,
  result jsonb not null,
  created_at timestamptz not null default now(),
  primary key (user_id, request_key)
);

alter table private.tournament_settings enable row level security;
alter table private.tournament_runtime enable row level security;
alter table public.poker_tournaments enable row level security;
alter table public.poker_tournament_entries enable row level security;
alter table public.poker_tournament_requests enable row level security;
revoke all on private.tournament_settings, private.tournament_runtime, public.poker_tournaments, public.poker_tournament_entries,
  public.poker_tournament_requests from public, anon, authenticated;
grant select on private.tournament_settings to service_role;
grant select, update on private.tournament_runtime to service_role;
grant select, insert, update on public.poker_tournaments, public.poker_tournament_entries to service_role;
grant select, insert, delete on public.poker_tournament_requests to service_role;
