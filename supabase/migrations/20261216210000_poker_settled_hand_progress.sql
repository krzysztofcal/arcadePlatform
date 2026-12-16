-- One database round trip per settled hand for daily missions (#798) and achievements (#803).
-- Before: ~6 statements per feature per hand (~16 ms network each, Nuremberg <-> Paris). After: one call.
-- Additive: the existing per-feature functions are reused unchanged; nothing is enabled here.

-- Settings for the WS cache, tolerant of a feature whose migration is not applied yet (no 42P01), plus whether the
-- recording function can be called directly (exists and is executable by the caller).
create or replace function private.poker_settled_hand_progress_settings()
returns jsonb language plpgsql set search_path = '' as $$
declare
 v_mission boolean := false;
 v_achievement boolean := false;
begin
 if to_regclass('private.poker_mission_settings') is not null then
  execute 'select coalesce((select enabled from private.poker_mission_settings where singleton), false)' into v_mission;
 end if;
 if to_regclass('private.poker_achievement_settings') is not null then
  execute 'select coalesce((select enabled from private.poker_achievement_settings where singleton), false)' into v_achievement;
 end if;
 return jsonb_build_object(
  'missions', v_mission,
  'achievements', v_achievement,
  'callable', to_regprocedure('private.poker_record_settled_hand(jsonb)') is not null
    and has_function_privilege('private.poker_record_settled_hand(jsonb)', 'execute'));
end;
$$;

-- p_input: { "tableId", "handId", "settledAt", "facts": [{ "userId",
--   "mission": {"won","showdown","net"}, "achievement": {"won","showdownWin","category","royal","potShare"} }] }
-- computed by the WS server from the settled state (pure, no I/O). Every cast happens inside the protected block,
-- so the call itself cannot fail on its input. The function decides who counts (a manual 'human' accepted action
-- in this hand and an active USER chips account), reads the big blind once, and records each feature in its own
-- subtransaction; errors are returned, never raised.
create or replace function private.poker_record_settled_hand(p_input jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare
 v_table uuid;
 v_hand text;
 v_settled_at timestamptz;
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
  v_table := (p_input->>'tableId')::uuid;
  v_hand := p_input->>'handId';
  v_settled_at := coalesce((p_input->>'settledAt')::timestamptz, now());
  if v_table is null or v_hand is null or length(v_hand) not between 1 and 200
     or jsonb_typeof(p_input->'facts') is distinct from 'array' then
   return jsonb_build_object('counted', 0, 'errors', array['invalid_input']);
  end if;
  -- Same interpretation as the former WS helper: a positive whole number (e.g. 10, "10", "10.0", "010").
  select t.stakes->>'bb' into v_bb_text from public.poker_tables t where t.id = v_table;
  if v_bb_text ~ '^\s*[0-9]+(\.[0-9]+)?\s*$' then
   v_bb_num := v_bb_text::numeric;
   if v_bb_num > 0 and v_bb_num = trunc(v_bb_num) and v_bb_num <= 2147483647 then v_bb := v_bb_num::integer; end if;
  end if;
  for v_fact in select value from jsonb_array_elements(p_input->'facts') loop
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
   begin
    v_mission := v_mission + coalesce(private.poker_mission_record_hand(
      v_user, v_table, v_hand,
      coalesce((v_fact->'mission'->>'won')::boolean, false),
      coalesce((v_fact->'mission'->>'showdown')::boolean, false),
      coalesce((v_fact->'mission'->>'net')::bigint, 0),
      v_bb), 0);
   exception when others or query_canceled then
    v_errors := v_errors || ('mission:' || sqlstate);
   end;
   begin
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
   end;
  end loop;
 exception when others or query_canceled then
  v_errors := v_errors || ('outer:' || sqlstate);
 end;
 return jsonb_build_object('counted', v_counted, 'missions', v_mission, 'achievements', v_achievement, 'errors', v_errors);
end;
$$;

revoke all on function private.poker_settled_hand_progress_settings() from public, anon, authenticated;
revoke all on function private.poker_record_settled_hand(jsonb) from public, anon, authenticated;
grant execute on function private.poker_settled_hand_progress_settings() to service_role;
grant execute on function private.poker_record_settled_hand(jsonb) to service_role;
