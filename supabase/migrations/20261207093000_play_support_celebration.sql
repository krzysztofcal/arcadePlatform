-- Only the existing server-side profile principal may call these routines.
-- Netlify derives the owner UUID from the verified JWT, never from PATCH input.
grant play_support_owner to current_user with inherit false, set true;
grant create on schema private to play_support_owner;

do $install$
declare
  previous_role text := pg_catalog.current_setting('role');
begin
  perform pg_catalog.set_config('role', 'play_support_owner', true);

  create or replace function private.play_support_owner_projection(p_user_id uuid)
  returns jsonb
  language sql stable security definer set search_path = ''
  as $owner$
    select pg_catalog.jsonb_build_object(
      'owned', coalesce((
        select pg_catalog.array_agg(pg_catalog.split_part(e.sku, '_', 2) order by e.sku)
        from private.play_support_entitlements e where e.user_id = p_user_id
      ), '{}'::text[]),
      'selected', pg_catalog.split_part(pref.selected_sku, '_', 2),
      'visible', coalesce(pref.visible, true),
      'celebration', (
        select pg_catalog.jsonb_build_object(
          'tier', pg_catalog.split_part(e.sku, '_', 2),
          'event', e.grant_event_id::text
        )
        from private.play_support_entitlements e
        where e.user_id = p_user_id
          and e.celebration_claimed_at is null
          and e.granted_at >= pg_catalog.now() - interval '10 minutes'
        order by e.granted_at desc, e.grant_event_id desc
        limit 1
      )
    )
    from (values (p_user_id)) as target(user_id)
    left join private.play_support_preferences pref using (user_id);
  $owner$;

  create function private.play_support_claim_celebration(p_user_id uuid, p_event text)
  returns text
  language plpgsql security definer set search_path = ''
  as $claim$
  declare
    v_event_id uuid;
    v_tier text;
  begin
    if p_user_id is null or p_event is null
      or p_event !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
    then return null; end if;

    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended('account-lifecycle:' || p_user_id::text, 0)
    );
    if not private.play_support_account_exists(p_user_id)
      or exists (select 1 from public.account_deletion_requests d where d.old_user_id = p_user_id)
    then return null; end if;

    v_event_id := p_event::uuid;
    update private.play_support_entitlements e
    set celebration_claimed_at = pg_catalog.clock_timestamp()
    where e.user_id = p_user_id
      and e.grant_event_id = v_event_id
      and e.celebration_claimed_at is null
      and e.granted_at >= pg_catalog.now() - interval '10 minutes'
    returning pg_catalog.split_part(e.sku, '_', 2) into v_tier;

    return v_tier;
  end;
  $claim$;

  revoke all on function private.play_support_owner_projection(uuid),
    private.play_support_claim_celebration(uuid, text)
    from public, anon, authenticated, service_role;
  grant execute on function private.play_support_owner_projection(uuid),
    private.play_support_claim_celebration(uuid, text)
    to service_role;
  perform pg_catalog.set_config('role', previous_role, true);
end;
$install$;

revoke create on schema private from play_support_owner;
revoke play_support_owner from current_user granted by current_user;
