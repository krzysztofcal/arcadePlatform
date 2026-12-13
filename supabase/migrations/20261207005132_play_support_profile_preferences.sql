-- Only the existing server-side profile principal may call these routines.
-- Netlify derives the owner UUID from the verified JWT, never from PATCH input.
grant play_support_owner to current_user with inherit false, set true;
grant create on schema private to play_support_owner;

do $install$
declare
  previous_role text := pg_catalog.current_setting('role');
begin
  perform pg_catalog.set_config('role', 'play_support_owner', true);

  create function private.play_support_owner_projection(p_user_id uuid)
  returns jsonb
  language sql stable security definer set search_path = ''
  as $owner$
    select pg_catalog.jsonb_build_object(
      'owned', coalesce((
        select pg_catalog.array_agg(pg_catalog.split_part(e.sku, '_', 2) order by e.sku)
        from private.play_support_entitlements e where e.user_id = p_user_id
      ), '{}'::text[]),
      'selected', pg_catalog.split_part(pref.selected_sku, '_', 2),
      'visible', coalesce(pref.visible, true)
    )
    from (values (p_user_id)) as target(user_id)
    left join private.play_support_preferences pref using (user_id);
  $owner$;

  create function private.play_support_public_badge(p_user_id uuid)
  returns text
  language sql stable security definer set search_path = ''
  as $badge$
    select pg_catalog.split_part(badge_sku, '_', 2)
    from arcade_ws_api.play_support_public_projection(array[p_user_id]);
  $badge$;

  -- NULL visibility keeps the current value. The separate selection flag
  -- distinguishes an omitted selection from an explicit reset to automatic.
  create function private.play_support_set_preference(
    p_user_id uuid, p_select boolean, p_sku text, p_visible boolean
  ) returns text
  language plpgsql security definer set search_path = ''
  as $preference$
  begin
    if pg_catalog.current_setting('transaction_isolation') <> 'read committed'
      or p_user_id is null or p_select is null then return 'invalid_request'; end if;

    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended('account-lifecycle:' || p_user_id::text, 0)
    );
    if not private.play_support_account_exists(p_user_id)
      or exists (select 1 from public.account_deletion_requests d where d.old_user_id = p_user_id)
    then return 'inactive'; end if;

    if p_select and p_sku is not null and (
      p_sku not in ('supporter_bronze', 'supporter_silver', 'supporter_gold')
      or not exists (
        select 1 from private.play_support_entitlements e where e.user_id = p_user_id and e.sku = p_sku
      )
    ) then return 'invalid_badge'; end if;

    insert into private.play_support_preferences as pref (user_id, selected_sku, visible)
    values (p_user_id, case when p_select then p_sku end, coalesce(p_visible, true))
    on conflict (user_id) do update set
      selected_sku = case when p_select then excluded.selected_sku else pref.selected_sku end,
      visible = coalesce(p_visible, pref.visible);
    return 'ok';
  end;
  $preference$;

  revoke all on function private.play_support_owner_projection(uuid),
    private.play_support_public_badge(uuid), private.play_support_set_preference(uuid, boolean, text, boolean)
    from public, anon, authenticated, service_role;
  grant execute on function private.play_support_owner_projection(uuid),
    private.play_support_public_badge(uuid), private.play_support_set_preference(uuid, boolean, text, boolean)
    to service_role;
  perform pg_catalog.set_config('role', previous_role, true);
end;
$install$;

revoke create on schema private from play_support_owner;
revoke play_support_owner from current_user granted by current_user;
