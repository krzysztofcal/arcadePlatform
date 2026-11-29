-- Scoped Stage restore authorization. No binding is created on restore.
grant play_support_owner to current_user with inherit false, set true;
grant create on schema arcade_play_api to play_support_owner;

do $install$
declare
  previous_role text := pg_catalog.current_setting('role');
begin
  perform pg_catalog.set_config('role', 'play_support_owner', true);

  create function arcade_play_api.play_support_restore_binding(p_user_id uuid)
  returns text
  language plpgsql security definer
  set search_path = ''
  as $restore$
  declare
    binding text;
  begin
    if p_user_id is null or pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
      return null;
    end if;
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended('account-lifecycle:' || p_user_id::text, 0)
    );
    if not private.play_support_account_exists(p_user_id) or exists (
      select 1 from public.account_deletion_requests d where d.old_user_id = p_user_id
    ) then
      return null;
    end if;
    select b.id into binding from private.play_support_bindings b
      where b.environment = 'stage' and b.user_id = p_user_id;
    return binding;
  end;
  $restore$;

  revoke all on function arcade_play_api.play_support_restore_binding(uuid)
    from public, anon, authenticated, service_role;
  grant execute on function arcade_play_api.play_support_restore_binding(uuid) to play_support_writer;

  if exists (
    select 1 from pg_catalog.pg_proc p
    cross join lateral pg_catalog.aclexplode(p.proacl) a
    where p.oid = 'arcade_play_api.play_support_restore_binding(uuid)'::regprocedure
      and (a.grantee not in ('play_support_owner'::regrole, 'play_support_writer'::regrole)
        or (a.grantee = 'play_support_writer'::regrole and a.is_grantable))
  ) then
    raise exception 'unexpected play support restore privilege';
  end if;
  perform pg_catalog.set_config('role', previous_role, true);
end;
$install$;

revoke create on schema arcade_play_api from play_support_owner;
revoke play_support_owner from current_user granted by current_user;
