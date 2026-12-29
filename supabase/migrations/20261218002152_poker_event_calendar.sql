-- #1609 Private operator configuration. The empty calendar publishes no events.
alter table public.poker_tournaments drop constraint poker_tournaments_kind_check,
  add constraint poker_tournaments_kind_check check (
    kind in ('SIT_AND_GO','SPECIAL') or kind ~ '^CUP_[A-Z0-9_]{1,24}$'
  );

create function private.valid_poker_calendar(items jsonb) returns boolean
language plpgsql stable set search_path = pg_catalog as $$
declare
  item jsonb;
  ids text[] := '{}';
  first_at timestamp;
begin
  if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) > 4 then return false; end if;
  for item in select value from jsonb_array_elements(items) loop
    if not coalesce((
      jsonb_typeof(item) = 'object'
      and item->>'kind' ~ '^CUP_[A-Z0-9_]{1,24}$'
      and not (item->>'kind' = any(ids))
      and jsonb_typeof(item->'enabled') = 'boolean'
      and jsonb_typeof(item->'name') = 'string' and length(trim(item->>'name')) between 1 and 36
      and item->>'theme' in ('christmas','midnight','royal','champions')
      and item->>'repeat' in ('once','daily','weekly')
      and item->>'start' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T([01][0-9]|2[0-3]):[0-5][0-9]$'
      and exists (select 1 from pg_timezone_names where name = item->>'zone')
      and jsonb_typeof(item->'entryCh') = 'number' and item->>'entryCh' ~ '^[0-9]+$'
      and (item->>'entryCh')::int between 100 and 5000
      and jsonb_typeof(item->'firstPercent') = 'number' and item->>'firstPercent' ~ '^[0-9]+$'
      and (item->>'firstPercent')::int between 50 and 95
      and jsonb_typeof(item->'registrationMinutes') = 'number' and item->>'registrationMinutes' ~ '^[0-9]+$'
      and (item->>'registrationMinutes')::int between 1 and 720
      and item->'qualifyingDays' in ('0'::jsonb, '30'::jsonb)
      and (item->>'theme' <> 'champions' or item->'qualifyingDays' = '30'::jsonb)
    ), false) then return false; end if;
    first_at := (item->>'start')::timestamp;
    if item ? 'until' and not coalesce(item->>'until' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
       and (item->>'until')::date >= first_at::date, false) then return false; end if;
    ids := array_append(ids, item->>'kind');
  end loop;
  return true;
end;
$$;
revoke all on function private.valid_poker_calendar(jsonb) from public, anon, authenticated;
alter table private.tournament_settings add column event_calendar jsonb not null default '[]'::jsonb
  check (private.valid_poker_calendar(event_calendar));
