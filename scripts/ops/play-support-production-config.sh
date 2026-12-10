#!/usr/bin/env bash
# One-time Play Support Production configuration (#1285 T029). OWNER only, under a separate GO.
# Run from Termux in the repository checkout (linked to the playkcswh Netlify site):
#   ( read -rsp 'Production admin DB URL: ' PROD_DB_ADMIN_URL || exit 1; echo; export PROD_DB_ADMIN_URL
#     exec bash scripts/ops/play-support-production-config.sh )
# Refuses when Play Support values already exist. Before the first WWW release only, a failed or partial
# run may be redone with --replace-before-release (regenerates everything). After the release, never rerun.
# Billing secrets are stored with Functions scope only (plan.md). Netlify offers scopes only on Pro and
# Enterprise; on another plan the script stops unless --production-build-visible-exception is given, which is
# allowed only after the OWNER has recorded that Production exception on #1285.
# Generates the token keyring, signing key and writer password locally, validates the complete set with the
# T026 configuration gate, then stores it in the Netlify Production context and enables the writer login.
# Prints only names, OK and STOP lines.
set -euo pipefail
cd "$(dirname "$0")/../.."

site_id=f7e19a84-28f7-41f7-978a-f3b4552a404d
project_ref=otbqfijerkieoxwpxjnm
system_id=7575202818581710058
project=arcade-hub-stage-1100
vps=root@91.98.174.191
ctx=(--context production)
ssh_opts=(-o StrictHostKeyChecking=yes -o ForwardAgent=no -o ClearAllForwardings=yes)
names=(PLAY_SUPPORT_TOKEN_KEYRING PLAY_SUPPORT_CAPABILITY_SIGNING_KEY PLAY_SUPPORT_DB_CA
  PLAY_SUPPORT_PUSH_SUBSCRIPTION PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT PLAY_SUPPORT_PUBLISHER_CREDENTIALS PLAY_SUPPORT_DB_URL)
replace=0; exception=0
for arg in "$@"; do
  case "$arg" in
    --replace-before-release) replace=1 ;;
    --production-build-visible-exception) exception=1 ;;
    *) echo "STOP: unknown option $arg"; exit 1 ;;
  esac
done

stop() { echo "STOP: $*"; exit 1; }
# Reads one value from the single authoritative Production env snapshot (never from a failed CLI call).
val() { node -e 'const e=JSON.parse(process.env.SNAPSHOT); const v=e[process.argv[1]]; process.stdout.write(typeof v==="string"?v:"")' "$1"; }

# 1. Identity and preconditions. Nothing is written before all of them pass.
[ -n "${PROD_DB_ADMIN_URL:-}" ] || stop "set PROD_DB_ADMIN_URL in this session first"
linked=$(node -e 'try{process.stdout.write(require("./.netlify/state.json").siteId||"")}catch{}')
[ "$linked" = "$site_id" ] && [ "${NETLIFY_SITE_ID:-$site_id}" = "$site_id" ] || stop "checkout is not linked to the playkcswh site"
SNAPSHOT=$(netlify env:list --json "${ctx[@]}" 2>/dev/null) || stop "cannot read the Production environment"
export SNAPSHOT
node -e 'JSON.parse(process.env.SNAPSHOT)' 2>/dev/null || stop "unexpected Production environment listing"
for name in UPSTASH_REDIS_REST_URL UPSTASH_REDIS_REST_TOKEN XP_REDIS_ENV XP_KEY_NS XP_REDIS_VERSION SUPABASE_DB_URL; do
  [ -n "$(val "$name")" ] || stop "missing $name"
  echo "present $name"
done
[ -z "$(val PLAY_SUPPORT_PRODUCTION_SALES_ENABLED)" ] || stop "sales flag is set; unset it first"
# SUPABASE_URL is a shared application variable: validated and preserved, never written here.
supabase_url=$(val SUPABASE_URL); [ -n "$supabase_url" ] || supabase_url=$(val SUPABASE_URL_V2)
[ "${supabase_url%/}" = "https://$project_ref.supabase.co" ] || stop "shared SUPABASE_URL is missing or not the Production project; fix it separately"
echo "present SUPABASE_URL (shared, unchanged)"
# Functions-only scope needs a Netlify plan with scopes (Pro or Enterprise).
plan=$(netlify api getSite --data "{\"site_id\":\"$site_id\"}" 2>/dev/null | node -e 'let s="";process.stdin.on("data",c=>s+=c).on("end",()=>{try{process.stdout.write(JSON.parse(s).account_slug||"")}catch{}})')
[ -n "$plan" ] && plan=$(netlify api listAccountsForUser 2>/dev/null | ACCOUNT="$plan" node -e 'let s="";process.stdin.on("data",c=>s+=c).on("end",()=>{try{const a=JSON.parse(s).find(x=>x.slug===process.env.ACCOUNT);process.stdout.write(a?.type_name||"")}catch{}})')
[ -n "$plan" ] || stop "cannot read the Netlify plan"
scope=(--scope functions)
case "$plan" in
  Pro*|Business*|Enterprise*) echo "OK Netlify plan $plan supports Functions-only scope" ;;
  *) [ "$exception" = 1 ] || stop "Netlify plan $plan cannot restrict variables to Functions; Billing secrets would be build-visible. Needs an OWNER decision (see the setup procedure)"
     scope=(); echo "NOTICE: recorded OWNER Production exception: Billing secrets stored with all scopes (plan $plan)" ;;
esac
if [ "$replace" = 0 ]; then
  for name in "${names[@]}"; do [ -z "$(val "$name")" ] || stop "$name already set; see the rerun rule"; done
fi
db_user=$(val SUPABASE_DB_URL | sed -E 's#^[a-z]+://([^:@/]+)[:@].*$#\1#')
host=$(val SUPABASE_DB_URL | sed -E 's#^.*@([^:/]+):.*$#\1#')
[ "$db_user" = "postgres.$project_ref" ] || stop "Production DB URL is not bound to project $project_ref"
case "$host" in
  aws-0-eu-west-3.pooler.supabase.com|aws-1-eu-west-3.pooler.supabase.com) ;;
  *) stop "Production pooler host not recognised" ;;
esac
db_state=$(psql "$PROD_DB_ADMIN_URL" -X -A -t -q -v ON_ERROR_STOP=1 \
  -c "select (select system_identifier::text from pg_control_system()) || '|' || coalesce((select rolcanlogin::text from pg_roles where rolname='play_support_writer'),'missing')") \
  || stop "cannot read the Production database identity"
case "$db_state" in
  "$system_id|false"|"$system_id|f") ;;
  "$system_id|true"|"$system_id|t") [ "$replace" = 1 ] || stop "play_support_writer already has login; see the rerun rule" ;;
  "$system_id|missing") stop "play_support_writer missing; apply the T025 migration first" ;;
  *) stop "admin connection is not the Production database" ;;
esac

backup=~/.play-support/production-token-keyring.json
[ ! -e "$backup" ] || [ "$replace" = 1 ] || stop "$backup already exists"
key=$(openssl rand -base64 32)
password=$(openssl rand -hex 32)
signing=$(openssl rand -base64 32)
# assemble <publisher-json>: prints the complete new value set as JSON (in memory only).
assemble() {
  writer_url="postgresql://play_support_writer.${project_ref}:${password}@${host}:6543/postgres"
  KEYRING="{\"activeVersion\":1,\"keys\":{\"1\":\"$key\"}}" SIGNING="$signing" PUBLISHER="$1" WRITER_URL="$writer_url" PROJECT="$project" node -e '
  import("./netlify/functions/_shared/play-support-stage-ca.mjs").then(m => process.stdout.write(JSON.stringify({
    PLAY_SUPPORT_TOKEN_KEYRING: process.env.KEYRING, PLAY_SUPPORT_CAPABILITY_SIGNING_KEY: process.env.SIGNING,
    PLAY_SUPPORT_DB_CA: m.PLAY_SUPPORT_STAGE_CA,
    PLAY_SUPPORT_PUSH_SUBSCRIPTION: `projects/${process.env.PROJECT}/subscriptions/play-support-production-rtdn`,
    PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT: `play-support-push-production@${process.env.PROJECT}.iam.gserviceaccount.com`,
    PLAY_SUPPORT_PUBLISHER_CREDENTIALS: process.env.PUBLISHER, PLAY_SUPPORT_DB_URL: process.env.WRITER_URL })))'
  unset writer_url
}
# gate: validates SNAPSHOT plus NEW with the T026 configuration gate (exit status only).
gate() {
  node --input-type=module -e '
  import { hasPlaySupportProductionConfig } from "./netlify/functions/_shared/play-support-production-runtime.mjs";
  const env = { ...JSON.parse(process.env.SNAPSHOT), ...JSON.parse(process.env.NEW) };
  delete env.PLAY_SUPPORT_PRODUCTION_SALES_ENABLED;
  process.exit(hasPlaySupportProductionConfig(env) ? 0 : 1);'
}
# Pre-check with a throwaway local credential, so no Publisher key is created for a configuration that would fail.
probe=$(openssl genrsa 2048 2>/dev/null | node -e 'let k="";process.stdin.on("data",c=>k+=c).on("end",()=>process.stdout.write(JSON.stringify({type:"service_account",
  project_id:process.argv[1],private_key_id:"probe",private_key:k,client_email:`play-support-production@${process.argv[1]}.iam.gserviceaccount.com`,
  client_id:"0",token_uri:"https://oauth2.googleapis.com/token"})))' "$project")
NEW=$(assemble "$probe"); export NEW
unset probe
gate || stop "configuration fails the T026 gate (checked before creating any key)"

# 2. Publisher key: created on the VPS by the OWNER-only gcloud route, passed through memory, never printed.
# Each run creates a new key; delete unused keys of play-support-production in Google Cloud afterwards.
publisher=$(ssh "${ssh_opts[@]}" "$vps" "umask 077; f=\$(mktemp); trap 'rm -f \"\$f\"' EXIT; /usr/bin/env -i HOME=/root \
PATH=/usr/bin:/bin CLOUDSDK_CONFIG=/root/.config/gcloud /root/google-cloud-sdk/bin/gcloud --project=$project iam \
service-accounts keys create \"\$f\" --iam-account=play-support-production@$project.iam.gserviceaccount.com >/dev/null 2>&1 \
&& cat \"\$f\"") || true
case "$publisher" in
  '{'*'"client_email": "play-support-production@'*) ;;
  *) stop "Publisher key state unknown (no complete key returned). Before any rerun, list the keys read-only over the VPS route: gcloud iam service-accounts keys list --managed-by=user --iam-account=play-support-production@$project.iam.gserviceaccount.com" ;;
esac

key_id=$(PUBLISHER="$publisher" node -e 'process.stdout.write(JSON.parse(process.env.PUBLISHER).private_key_id||"")')
stop_after_key() { echo "STOP: $*"; echo "Unused Publisher key $key_id: delete it under a separate GO (gcloud iam service-accounts keys delete $key_id --iam-account=play-support-production@$project.iam.gserviceaccount.com)"; exit 1; }

# 3. Final validation with the real credential, before any write.
NEW=$(assemble "$publisher"); export NEW
unset publisher
gate || stop_after_key "assembled configuration fails the T026 gate"
echo "OK configuration validated"

# 4. Writes: Netlify Production values, keyring backup (never overwritten), then the writer login.
umask 077
mkdir -p ~/.play-support || stop_after_key "cannot create ~/.play-support"
if [ "$replace" = 1 ] && [ -e "$backup" ]; then mv "$backup" "$backup.$(date +%s).replaced" || stop_after_key "cannot keep the old keyring backup"; fi
printf '{"activeVersion":1,"keys":{"1":"%s"}}\n' "$key" > "$backup" || stop_after_key "cannot write the keyring backup"
unset key
for name in "${names[@]}"; do
  netlify env:set "$name" "$(node -e 'process.stdout.write(JSON.parse(process.env.NEW)[process.argv[1]])' "$name")" "${ctx[@]}" "${scope[@]}" >/dev/null \
    || stop_after_key "could not store $name; rerun with --replace-before-release before the release"
  echo "OK $name"
done
printf "alter role play_support_writer login password '%s';\n" "$password" |
  psql "$PROD_DB_ADMIN_URL" -X -q -v ON_ERROR_STOP=1 -f - || stop_after_key "writer login not enabled; rerun with --replace-before-release"
unset password signing NEW SNAPSHOT
echo "OK writer login"
echo "DONE: Production configuration stored; sales flag unset. Keep $backup private."
