-- #1610 Keep the existing master switch and Classic settings. No new API tables.
alter table private.tournament_settings
  add column classic_enabled boolean not null default true,
  add column special_enabled boolean not null default false,
  add column special_cycle_minutes integer not null default 20 check (special_cycle_minutes in (15,20)),
  add column special_registration_minutes integer not null default 5 check (special_registration_minutes between 1 and 15);
alter table public.poker_tournaments drop constraint poker_tournaments_kind_check,
  add constraint poker_tournaments_kind_check check (kind in ('SIT_AND_GO','SPECIAL'));
