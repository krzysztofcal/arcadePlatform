-- #1312: one monotonic revision of the owner-visible profile, so the client can order answers from overlapping
-- reads and writes. Additive: old clients ignore the field; existing rows start at 1.
alter table public.user_profiles
  add column if not exists profile_revision bigint not null default 1 check (profile_revision >= 1);

-- Every change of an owner-visible field bumps the revision, whichever code path writes it (profile PATCH, Google
-- photo, moderation, account deletion). A writer that sets profile_revision itself (supporter badge preferences,
-- which live outside this table) keeps its own value.
create or replace function private.user_profiles_bump_revision()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.profile_revision is distinct from old.profile_revision then
    if new.profile_revision is null or new.profile_revision <= old.profile_revision then
      new.profile_revision := old.profile_revision + 1;
    end if;
    return new;
  end if;
  if (new.handle, new.display_name, new.avatar_key, new.avatar_variant, new.avatar_revision,
      new.google_photo_suppressed, new.leaderboard_visible, new.public_profile_blocked)
     is distinct from
     (old.handle, old.display_name, old.avatar_key, old.avatar_variant, old.avatar_revision,
      old.google_photo_suppressed, old.leaderboard_visible, old.public_profile_blocked) then
    new.profile_revision := old.profile_revision + 1;
  end if;
  return new;
end;
$$;

revoke all on function private.user_profiles_bump_revision() from public, anon, authenticated;

drop trigger if exists user_profiles_bump_revision_trg on public.user_profiles;
create trigger user_profiles_bump_revision_trg
before update on public.user_profiles
for each row execute function private.user_profiles_bump_revision();
