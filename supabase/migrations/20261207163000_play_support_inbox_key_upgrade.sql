-- Allow monotonic key-version upgrades on existing inbox entries so restores
-- encrypted under a newer keyring version can replace undecryptable envelopes.
grant play_support_owner to current_user with inherit false, set true;
grant create on schema arcade_play_api to play_support_owner;

do $install$
declare
  previous_role text := pg_catalog.current_setting('role');
begin
  perform pg_catalog.set_config('role', 'play_support_owner', true);

  create or replace function arcade_play_api.play_support_enqueue_inbox(
    p_package_name text, p_token_hash bytea, p_key_version integer, p_nonce bytea,
    p_ciphertext bytea, p_tag bytea, p_message_id text, p_event_at timestamptz
  )
  returns boolean
  language plpgsql security definer
  set search_path = ''
  as $enqueue$
  begin
    if p_package_name is null or p_package_name not in ('pl.kcswh.arcadepoker', 'pl.kcswh.arcadepoker.stage')
      or pg_catalog.octet_length(p_token_hash) is distinct from 32
      or p_key_version is null or p_key_version <= 0
      or pg_catalog.octet_length(p_nonce) is distinct from 12
      or p_ciphertext is null or pg_catalog.octet_length(p_ciphertext) not between 1 and 8192
      or pg_catalog.octet_length(p_tag) is distinct from 16
      or (p_event_at is null) <> (p_message_id is null)
      or (p_event_at is not null and (not pg_catalog.isfinite(p_event_at)
        or p_event_at > pg_catalog.clock_timestamp() + interval '5 minutes'
        or pg_catalog.length(p_message_id) not between 1 and 128 or pg_catalog.btrim(p_message_id) = '')) then
      return false;
    end if;

    insert into private.play_support_inbox as i
      (token_hash, package_name, token_key_version, token_nonce, token_ciphertext,
       token_tag, last_message_id, last_event_at, event_revision, next_check_at)
    values (p_token_hash, p_package_name, p_key_version, p_nonce, p_ciphertext,
      p_tag, p_message_id, p_event_at,
      case when p_event_at is not null then 1 else 0 end, pg_catalog.clock_timestamp())
    on conflict (token_hash) do update set
      token_key_version = case when i.token_ciphertext is null or excluded.token_key_version > i.token_key_version
        then excluded.token_key_version else i.token_key_version end,
      token_nonce = case when i.token_ciphertext is null or excluded.token_key_version > i.token_key_version
        then excluded.token_nonce else i.token_nonce end,
      token_ciphertext = case when i.token_ciphertext is null or excluded.token_key_version > i.token_key_version
        then excluded.token_ciphertext else i.token_ciphertext end,
      token_tag = case when i.token_ciphertext is null or excluded.token_key_version > i.token_key_version
        then excluded.token_tag else i.token_tag end,
      last_message_id = coalesce(excluded.last_message_id, i.last_message_id),
      last_event_at = greatest(i.last_event_at, excluded.last_event_at),
      event_revision = case when excluded.last_message_id is not null
          and excluded.last_message_id is distinct from i.last_message_id
        then i.event_revision + 1 else i.event_revision end,
      next_check_at = case
        -- The provider timestamp is diagnostic only. Distinct authenticated
        -- messages trigger re-reads even if dated the same or out of order.
        -- Do not bypass an existing retry deadline or touch a live claim.
        when i.next_check_at is null and i.lease_until is null
          and excluded.last_message_id is not null
          and excluded.last_message_id is distinct from i.last_message_id
        then excluded.next_check_at else i.next_check_at end
    where i.package_name = excluded.package_name;
    return found;
  end;
  $enqueue$;

  revoke all on function arcade_play_api.play_support_enqueue_inbox(text, bytea, integer, bytea, bytea, bytea, text, timestamptz)
    from public, anon, authenticated, service_role;
  grant execute on function arcade_play_api.play_support_enqueue_inbox(text, bytea, integer, bytea, bytea, bytea, text, timestamptz)
    to play_support_writer;

  if exists (
    select 1 from pg_catalog.pg_proc p
    cross join lateral pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) a
    where p.oid = 'arcade_play_api.play_support_enqueue_inbox(text,bytea,integer,bytea,bytea,bytea,text,timestamptz)'::regprocedure
      and (p.proowner <> 'play_support_owner'::regrole or not p.prosecdef
        or not coalesce(p.proconfig @> array['search_path=""'], false)
        or not pg_catalog.has_function_privilege('play_support_writer', p.oid, 'EXECUTE')
        or a.grantee not in (p.proowner, 'play_support_writer'::regrole)
        or (a.grantee = 'play_support_writer'::regrole and a.is_grantable))
  ) then
    raise exception 'unexpected play support enqueue privilege';
  end if;

  perform pg_catalog.set_config('role', previous_role, true);
end;
$install$;

revoke create on schema arcade_play_api from play_support_owner;
revoke play_support_owner from current_user granted by current_user;
