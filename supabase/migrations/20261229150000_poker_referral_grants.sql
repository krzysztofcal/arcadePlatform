-- #1595 OWNER GO 2026-12-29: turn on invitation awards (1,000 CH inviter, 500 CH new player).
-- Stop: a forward migration that sets grants=false. Qualified pairs then wait and nothing is reversed.
do $$
begin
  update private.referral_settings set grants = true where singleton;
  if not found then raise exception 'referral_settings row missing'; end if;
end;
$$;
