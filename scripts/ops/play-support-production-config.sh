#!/usr/bin/env bash
# One-time Play Support Production configuration (#1285 T029). OWNER only, under a separate GO.
# Run from Termux in the repository checkout:
#   read -rsp 'Production admin DB URL: ' PROD_DB_ADMIN_URL; echo; export PROD_DB_ADMIN_URL
#   bash scripts/ops/play-support-production-config.sh; unset PROD_DB_ADMIN_URL
# Generates the token keyring, signing key and writer password locally, stores every value in the
# Netlify Production context and enables the writer login. Prints only names, OK and STOP lines.
set -euo pipefail
cd "$(dirname "$0")/../.."

project=arcade-hub-stage-1100
vps=root@91.98.174.191
ctx=(--context production)
ssh_opts=(-o StrictHostKeyChecking=yes -o ForwardAgent=no -o ClearAllForwardings=yes)

stop() { echo "STOP: $*"; exit 1; }
get() { netlify env:get "$1" "${ctx[@]}" 2>/dev/null || true; }
put() { [ -n "$2" ] || stop "empty value for $1"; netlify env:set "$1" "$2" "${ctx[@]}" >/dev/null; echo "OK $1"; }

# 1. Preconditions. Nothing is written before all of them pass.
[ -n "${PROD_DB_ADMIN_URL:-}" ] || stop "set PROD_DB_ADMIN_URL in this session first"
for name in UPSTASH_REDIS_REST_URL UPSTASH_REDIS_REST_TOKEN XP_REDIS_ENV XP_KEY_NS SUPABASE_DB_URL; do
  [ -n "$(get "$name")" ] || stop "missing $name"
  echo "present $name"
done
[ "$(get XP_REDIS_ENV)" = prod ] && [ "$(get XP_KEY_NS)" = kcswh:prod:xp:v3 ] || stop "XP Redis is not the Production namespace"
[ -z "$(get PLAY_SUPPORT_PRODUCTION_SALES_ENABLED)" ] || stop "sales flag is set; unset it first"
host=$(get SUPABASE_DB_URL | sed -E 's#^.*@([^:/]+):.*$#\1#')
case "$host" in
  aws-0-eu-west-3.pooler.supabase.com|aws-1-eu-west-3.pooler.supabase.com) ;;
  *) stop "Production pooler host not recognised" ;;
esac

# 2. Publisher key: created on the VPS by the OWNER-only gcloud route, passed through memory, never printed.
# Each run creates a new key; delete unused keys of play-support-production in Google Cloud afterwards.
publisher=$(ssh "${ssh_opts[@]}" "$vps" "umask 077; f=\$(mktemp); /usr/bin/env -i HOME=/root PATH=/usr/bin:/bin \
CLOUDSDK_CONFIG=/root/.config/gcloud /root/google-cloud-sdk/bin/gcloud --project=$project iam service-accounts keys create \
\"\$f\" --iam-account=play-support-production@$project.iam.gserviceaccount.com >/dev/null 2>&1 && cat \"\$f\"; rm -f \"\$f\"") || true
case "$publisher" in
  '{'*'"client_email": "play-support-production@'*) ;;
  *) stop "Publisher key not created" ;;
esac

# 3. Generated and fixed values, stored in the Netlify Production context.
umask 077
mkdir -p ~/.play-support
key=$(openssl rand -base64 32)
put PLAY_SUPPORT_TOKEN_KEYRING "{\"activeVersion\":1,\"keys\":{\"1\":\"$key\"}}"
printf '{"activeVersion":1,"keys":{"1":"%s"}}\n' "$key" > ~/.play-support/production-token-keyring.json
unset key
put PLAY_SUPPORT_CAPABILITY_SIGNING_KEY "$(openssl rand -base64 32)"
put PLAY_SUPPORT_DB_CA "$(node -e "import('./netlify/functions/_shared/play-support-stage-ca.mjs').then(m => process.stdout.write(m.PLAY_SUPPORT_STAGE_CA))")"
put SUPABASE_URL https://otbqfijerkieoxwpxjnm.supabase.co
put PLAY_SUPPORT_PUSH_SUBSCRIPTION "projects/$project/subscriptions/play-support-production-rtdn"
put PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT "play-support-push-production@$project.iam.gserviceaccount.com"
put PLAY_SUPPORT_PUBLISHER_CREDENTIALS "$publisher"
unset publisher

# 4. Writer login and connection. The password goes to psql on stdin, not on the command line.
password=$(openssl rand -hex 32)
printf "alter role play_support_writer login password '%s';\n" "$password" |
  psql "$PROD_DB_ADMIN_URL" -X -q -v ON_ERROR_STOP=1 -f - || stop "writer login not enabled"
echo "OK writer login"
writer_url="postgresql://play_support_writer.otbqfijerkieoxwpxjnm:${password}@${host}:6543/postgres"
put PLAY_SUPPORT_DB_URL "$writer_url"
unset password writer_url

echo "DONE: Production configuration stored; sales flag unset. Keep ~/.play-support/production-token-keyring.json private."
