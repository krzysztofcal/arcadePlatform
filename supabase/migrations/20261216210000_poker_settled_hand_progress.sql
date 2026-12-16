-- One database round trip per settled hand for daily missions (#798) and achievements (#803).
-- Before: ~6 statements per feature per hand (~16 ms network each, Nuremberg <-> Paris). After: one call.
-- Additive: the existing per-feature functions are reused unchanged; nothing is enabled here.
--
-- p_facts: [{ "userId", "mission": {"won","showdown","net"}, "achievement": {"won","showdownWin","category","royal","potShare"} }]
-- computed by the WS server from the settled state (pure, no I/O). The function decides who counts
-- (a manual 'human' accepted action in this hand and an active USER chips account), reads the big blind once,
-- and records each feature in its own subtransaction, so a failure of one feature affects neither the other
-- nor the caller: errors are caught here and returned, never raised.
create or replace function private.poker_record_settled_hand(
 p_table uuid, p_hand text, p_settled_at timestamptz, p_facts jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare
 v_bb integer;
 v_fact jsonb;
 v_user uuid;
 v_counted integer := 0;
 v_mission integer := 0;
 v_achievement integer := 0;
 v_errors text[] := array[]::text[];
begin
 if p_table is null or p_hand is null or jsonb_typeof(p_facts) is distinct from 'array' then
  return jsonb_build_object('counted', 0, 'errors', array['invalid_input']);
 end if;
 begin
  select case when (t.stakes->>'bb') ~ '^[1-9][0-9]{0,8}$' then (t.stakes->>'bb')::integer else 0 end
    into v_bb from public.poker_tables t where t.id = p_table;
  v_bb := coalesce(v_bb, 0);
  for v_fact in select value from jsonb_array_elements(p_facts) loop
   if coalesce(v_fact->>'userId', '') !~ '^[0-9a-fA-F-]{36}$' then continue; end if;
   v_user := (v_fact->>'userId')::uuid;
   if not exists (
     select 1 from public.poker_actions a
      where a.table_id = p_table and a.hand_id = p_hand and a.user_id = v_user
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
      v_user, p_table, p_hand,
      coalesce((v_fact->'mission'->>'won')::boolean, false),
      coalesce((v_fact->'mission'->>'showdown')::boolean, false),
      coalesce((v_fact->'mission'->>'net')::bigint, 0),
      v_bb), 0);
   exception when others or query_canceled then
    v_errors := v_errors || ('mission:' || sqlstate);
   end;
   begin
    v_achievement := v_achievement + coalesce(private.poker_achievement_record_hand(
      v_user, p_table, p_hand, p_settled_at,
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

revoke all on function private.poker_record_settled_hand(uuid, text, timestamptz, jsonb) from public, anon, authenticated;
grant execute on function private.poker_record_settled_hand(uuid, text, timestamptz, jsonb) to service_role;
