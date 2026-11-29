-- Keep verified purchase completion and deadline changes in the same transaction.
-- Preserve the original installed function signatures and ACLs.
grant play_support_owner to current_user with inherit false, set true;
grant create on schema arcade_play_api to play_support_owner;

do $install$
declare
  previous_role text := pg_catalog.current_setting('role');
  definition text;
  apply_marker constant text := 'if p_state = ''PURCHASED'' then';
  claim_marker constant text := 'order by i.next_check_at, i.token_hash';
  completion_marker constant text := 'set next_check_at = case';
begin
  perform pg_catalog.set_config('role', 'play_support_owner', true);

  select pg_catalog.pg_get_functiondef(
    'arcade_play_api.play_support_apply_purchase(text,bytea,bigint,text,text,text,boolean,text,timestamptz,boolean)'::regprocedure)
  into definition;
  if definition is null or pg_catalog.length(definition) - pg_catalog.length(pg_catalog.replace(
    definition, apply_marker, '')) <> pg_catalog.length(apply_marker) then
    raise exception 'unexpected play support purchase definition';
  end if;
  execute pg_catalog.replace(definition, apply_marker, apply_marker || $deadline$
      update private.play_support_inbox i
      set ack_deadline_at = case when purchase.ack_state = 'CONFIRMED' then null
        else least(i.ack_deadline_at,
          case when pg_catalog.isfinite(purchase.completed_at)
            then purchase.completed_at + case when purchase.is_test then interval '3 minutes' else interval '3 days' end
            else pg_catalog.clock_timestamp() end)
        end
      where i.token_hash = p_token_hash and i.package_name = p_package_name
        and i.generation = p_generation and i.lease_until > pg_catalog.clock_timestamp();
$deadline$);

  select pg_catalog.pg_get_functiondef('arcade_play_api.play_support_claim_inbox(text,bytea)'::regprocedure)
    into definition;
  if definition is null or pg_catalog.length(definition) - pg_catalog.length(pg_catalog.replace(
    definition, claim_marker, '')) <> pg_catalog.length(claim_marker) then
    raise exception 'unexpected play support claim definition';
  end if;
  execute pg_catalog.replace(definition, claim_marker, $order$order by
    case when i.ack_deadline_at <= claimed_at + interval '2 minutes' then i.ack_deadline_at end nulls last,
    i.next_check_at, i.token_hash$order$);

  select pg_catalog.pg_get_functiondef('arcade_play_api.play_support_complete_inbox(uuid,bigint)'::regprocedure)
    into definition;
  if definition is null or pg_catalog.length(definition) - pg_catalog.length(pg_catalog.replace(
    definition, completion_marker, '')) <> pg_catalog.length(completion_marker) then
    raise exception 'unexpected play support completion definition';
  end if;
  execute pg_catalog.replace(definition, completion_marker, 'set ack_deadline_at = null, next_check_at = case');

  perform pg_catalog.set_config('role', previous_role, true);
end;
$install$;

revoke create on schema arcade_play_api from play_support_owner;
revoke play_support_owner from current_user granted by current_user;
