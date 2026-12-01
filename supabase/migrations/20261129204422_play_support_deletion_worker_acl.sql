-- WS account deletion uses the existing postgres connection. The separate
-- arcade_ws_runtime projection login and billing writer gain no cleanup access.
grant play_support_owner to current_user with inherit false, set true;
set local role play_support_owner;
grant execute on function private.play_support_delete_account(uuid, uuid, bigint) to postgres;
reset role;
revoke play_support_owner from current_user granted by current_user;

do $boundary$
declare
  cleanup constant regprocedure := 'private.play_support_delete_account(uuid,uuid,bigint)'::regprocedure;
begin
  if not pg_catalog.has_schema_privilege('postgres', 'private', 'USAGE')
    or not pg_catalog.has_function_privilege('postgres', cleanup, 'EXECUTE')
    or exists (
      select 1 from pg_catalog.pg_proc p
      cross join lateral pg_catalog.aclexplode(p.proacl) a
      where p.oid = cleanup and (a.grantee not in (p.proowner, 'postgres'::regrole)
        or (a.grantee = 'postgres'::regrole and a.is_grantable))
    )
    or exists (
      select 1 from pg_catalog.pg_roles r
      where r.rolname in ('anon', 'authenticated', 'service_role', 'play_support_writer', 'arcade_ws_runtime')
        and pg_catalog.has_function_privilege(r.oid, cleanup, 'EXECUTE')
    ) then
    raise exception 'unexpected play support account cleanup access';
  end if;
end;
$boundary$;
