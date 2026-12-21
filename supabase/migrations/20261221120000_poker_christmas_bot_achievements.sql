-- #1635: Christmas 2026 bot character achievements. Additive only; requires separate Stage apply and Production equivalent.
alter table private.poker_achievement_catalog drop constraint if exists poker_achievement_catalog_kind_check;
alter table private.poker_achievement_catalog add constraint poker_achievement_catalog_kind_check
  check (kind in ('wins','showdown_wins','hands_played','rank_win','royal_flush','high_card_win','big_pot','bankroll','christmas_bot'));

insert into private.poker_achievement_catalog(code,kind,threshold,hidden,public,sort,icon,name_en,name_pl,desc_en,desc_pl) values
 ('xmas26_santa','christmas_bot',1,false,true,160,'🎅','Played with Santa','Granie z Mikołajem','Play a settled hand at a table with Santa Claus (Christmas 2026).','Rozegraj zakończone rozdanie przy stole ze Świętym Mikołajem (Święta 2026).'),
 ('xmas26_rudolph','christmas_bot',2,false,true,170,'🦌','Played with Rudolph','Granie z Rudolfem','Play a settled hand at a table with Rudolph (Christmas 2026).','Rozegraj zakończone rozdanie przy stole z Rudolfem (Święta 2026).'),
 ('xmas26_elf','christmas_bot',3,false,true,180,'🧝','Played with the Elf','Granie z Elfem','Play a settled hand at a table with Elf Helper (Christmas 2026).','Rozegraj zakończone rozdanie przy stole z Elfem Pomocnikiem (Święta 2026).')
on conflict (code) do nothing;

create or replace function private.poker_achievement_unlock_christmas(
 p_user uuid, p_table uuid, p_hand text, p_at timestamptz, p_chars text[])
returns integer language plpgsql security definer set search_path = '' as $$
declare
 v_at timestamptz := coalesce(p_at, now());
 v_rows integer := 0;
begin
 if not coalesce((select enabled from private.poker_achievement_settings where singleton), false) then
  return 0;
 end if;
 if v_at < '2026-11-30 23:00:00+00'::timestamptz or v_at >= '2027-01-06 23:00:00+00'::timestamptz then
  return 0;
 end if;
 if p_chars is null or array_length(p_chars, 1) is null then
  return 0;
 end if;
 insert into public.poker_player_achievements(user_id, code, unlocked_at, table_id, hand_id)
 select p_user, c.code, v_at, p_table, p_hand
 from private.poker_achievement_catalog c
 where c.enabled
   and c.kind = 'christmas_bot'
   and c.code = any(
     array(
       select 'xmas26_' || ch
       from unnest(p_chars) as ch
       where ch in ('santa', 'rudolph', 'elf')
     )
   )
 on conflict (user_id, code) do nothing;
 get diagnostics v_rows = row_count;
 return v_rows;
end;
$$;

revoke all on function private.poker_achievement_unlock_christmas(uuid, uuid, text, timestamptz, text[]) from public, anon, authenticated;
grant execute on function private.poker_achievement_unlock_christmas(uuid, uuid, text, timestamptz, text[]) to service_role;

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
  v_counted := 0; v_mission := 0; v_achievement := 0;
  v_errors := v_errors || ('outer:' || sqlstate);
 end;
 return jsonb_build_object('counted', v_counted, 'missions', v_mission, 'achievements', v_achievement, 'errors', v_errors);
end;
$$;

revoke all on function private.poker_record_settled_hand(text) from public, anon, authenticated;
grant execute on function private.poker_record_settled_hand(text) to service_role;
