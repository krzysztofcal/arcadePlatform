-- #1595. No activation or wallet changes. Direct DB connections only.
create table private.referral_settings (
  singleton boolean primary key default true check (singleton),
  admissions boolean not null default false,
  grants boolean not null default false
);
insert into private.referral_settings default values;

-- Track the policy independently of the sweep and payment clocks. No writes
-- to Terms or their receipts. Snapshot only the policy in force at installation.
create table private.referral_terms_history (
  revision bigint generated always as identity primary key,
  effective_at timestamptz not null default clock_timestamp(),
  observed_at timestamptz,
  version text,
  active boolean not null
);
alter table private.referral_terms_history enable row level security;
revoke all on private.referral_terms_history from public, anon, authenticated, service_role;
grant select, update(observed_at) on private.referral_terms_history to service_role;
create function private.referral_terms_changed() returns trigger language plpgsql
security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    insert into private.referral_terms_history(active) values(false);
  elsif tg_op = 'INSERT' or new.version is distinct from old.version or new.active is distinct from old.active then
    insert into private.referral_terms_history(version,active) values(new.version,new.active);
  end if;
  return null;
end;
$$;
revoke all on function private.referral_terms_changed() from public, anon, authenticated;
create trigger referral_terms_changed after insert or update or delete on private.profile_terms_policy
for each row execute function private.referral_terms_changed();
insert into private.referral_terms_history(version,active)
  select version,active from private.profile_terms_policy where singleton;

create table private.referral_codes (
  inviter uuid primary key references auth.users(id) on delete cascade,
  code text not null unique check (code ~ '^[A-Za-z0-9_-]{22}$'),
  revoked boolean not null default false
);

create table private.referral_intents (
  digest text primary key check (digest ~ '^[a-f0-9]{64}$'),
  code text not null references private.referral_codes(code) on delete cascade,
  email_commitment text,
  issued_at timestamptz not null default clock_timestamp(),
  expires_at timestamptz not null default (clock_timestamp() + interval '24 hours')
);
create index referral_intent_expiry on private.referral_intents(expires_at);
create index referral_intent_code on private.referral_intents(code);

-- A paid row is also the month slot and receipt. Deleting the invitee never frees a slot.
create table private.referral_pairs (
  id uuid primary key default gen_random_uuid(),
  inviter uuid references auth.users(id) on delete set null,
  invitee uuid unique references auth.users(id) on delete set null,
  ticket_hash text unique,
  account_created timestamptz not null,
  verified_at timestamptz not null,
  bound_at timestamptz not null default clock_timestamp(),
  deadline timestamptz not null,
  evidence_through timestamptz,
  check_at timestamptz not null default now(),
  state text not null default 'tracking' check (state in ('tracking','qualified','paid','capped','expired','disqualified','held')),
  qualified_at timestamptz,
  month_utc date,
  slot smallint,
  inviter_tx uuid unique,
  invitee_tx uuid unique,
  qualifying_terms text,
  inviter_read boolean not null default false,
  invitee_read boolean not null default false,
  paid_at timestamptz,
  check (inviter <> invitee),
  check (deadline > account_created and verified_at < deadline),
  check (state not in ('qualified','paid','capped') or
    (qualified_at is not null and qualified_at < deadline and month_utc is not null
     and month_utc = date_trunc('month',qualified_at at time zone 'UTC')::date)),
  check ((state='paid' and slot is not null and slot between 1 and 5
    and inviter_tx is not null and invitee_tx is not null and inviter_tx <> invitee_tx and paid_at is not null)
    or (state <> 'paid' and slot is null and inviter_tx is null and invitee_tx is null and paid_at is null)),
  unique (inviter, month_utc, slot)
);
create index referral_due on private.referral_pairs(check_at,id) where state in ('tracking','qualified');
create index referral_owner on private.referral_pairs(inviter,state,qualified_at);
create table private.referral_hands (
  pair_id uuid not null references private.referral_pairs(id) on delete cascade,
  table_id uuid not null,
  hand_id text not null,
  settled_at timestamptz not null,
  primary key (pair_id,table_id,hand_id)
);

-- Clear proof of play on identity removal without changing an existing ledger receipt.
create function private.referral_unlink() returns trigger language plpgsql
security definer set search_path = '' as $$
begin
  if new.inviter is null or new.invitee is null then
    delete from private.referral_hands where pair_id = new.id;
    new.ticket_hash := null;
    if new.state <> 'paid' then new.state := 'disqualified'; end if;
  end if;
  return new;
end;
$$;
revoke all on function private.referral_unlink() from public, anon, authenticated;
create trigger referral_unlink before update of inviter,invitee on private.referral_pairs
for each row execute function private.referral_unlink();

alter table private.referral_settings enable row level security;
alter table private.referral_codes enable row level security;
alter table private.referral_intents enable row level security;
alter table private.referral_pairs enable row level security;
alter table private.referral_hands enable row level security;
revoke all on private.referral_settings, private.referral_codes, private.referral_intents,
  private.referral_pairs, private.referral_hands from public, anon, authenticated, service_role;
grant select on private.referral_settings to service_role;
grant select,insert on private.referral_codes to service_role;
grant select,insert,delete on private.referral_intents, private.referral_hands to service_role;
grant select,insert,update on private.referral_pairs to service_role;

-- Match only deliberate human actions, independent of opponents.
create index poker_referral_actions on public.poker_actions(user_id,created_at,table_id,hand_id)
 where user_id is not null and action_type in ('FOLD','CHECK','CALL','BET','RAISE','ALL_IN')
 and meta->>'source' = 'human';
