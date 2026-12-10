# Play Support Production setup and deployment (#1285 T029)

Exact OWNER commands for [the Production runbook](play-support-production.md), steps 2–5. Each block is one Termux paste and needs its own OWNER GO. Agents prepare and verify read-only; they never see secret values. Decisions (OWNER, 2026-12-10): Google Cloud project `arcade-hub-stage-1100`, writer through the eu-west-3 pooler on port 6543, secrets generated and stored by script without printing.

Prerequisites on the phone: Termux with `netlify` (linked to the `playkcswh` site), `psql`, `openssl`, `node`, and the OWNER-only root SSH route to the VPS gcloud from #1466. Run everything from the repository checkout on `main`.

## A. Database apply (runbook step 2)
Follow [`operations.md` → Production apply](operations.md#production-apply-play-support--billing-schema) exactly, including its STOP rule.

## B. Google Cloud resources (runbook step 3, part 1)
Creates, or verifies if they already exist, the Production RTDN topic, a pull-only subscription (push is enabled later, in E), the push identity and the Publisher service account, all in `arcade-hub-stage-1100`. Safe to rerun after a partial failure: each step creates only what is missing, and the final readback must show the exact names. No keys are created here.

```sh
ssh -o StrictHostKeyChecking=yes -o ForwardAgent=no -o ClearAllForwardings=yes root@91.98.174.191 'set -eu; umask 077; g(){ /usr/bin/env -i HOME=/root PATH=/usr/bin:/bin CLOUDSDK_CONFIG=/root/.config/gcloud /root/google-cloud-sdk/bin/gcloud --project=arcade-hub-stage-1100 "$@"; }; P=arcade-hub-stage-1100; T=play-support-production-rtdn; N=$(g projects describe $P --format="value(projectNumber)"); g pubsub topics describe $T >/dev/null 2>&1 || g pubsub topics create $T; g pubsub topics add-iam-policy-binding $T --member=serviceAccount:google-play-developer-notifications@system.gserviceaccount.com --role=roles/pubsub.publisher >/dev/null; g iam service-accounts describe play-support-push-production@$P.iam.gserviceaccount.com >/dev/null 2>&1 || g iam service-accounts create play-support-push-production --display-name="Play support Production RTDN push"; g iam service-accounts add-iam-policy-binding play-support-push-production@$P.iam.gserviceaccount.com --member=serviceAccount:service-$N@gcp-sa-pubsub.iam.gserviceaccount.com --role=roles/iam.serviceAccountTokenCreator >/dev/null; g pubsub subscriptions describe $T >/dev/null 2>&1 || g pubsub subscriptions create $T --topic=$T --ack-deadline=30 --message-retention-duration=7d; g iam service-accounts describe play-support-production@$P.iam.gserviceaccount.com >/dev/null 2>&1 || g iam service-accounts create play-support-production --display-name="Play support Production publisher"; g pubsub subscriptions describe $T --format="value(name,topic,pushConfig.pushEndpoint)"'
```
Expect exactly `projects/arcade-hub-stage-1100/subscriptions/play-support-production-rtdn`, `projects/arcade-hub-stage-1100/topics/play-support-production-rtdn` and an empty push endpoint. Anything else: STOP and report; do not continue.

**Play Console access (separate OWNER GO, before granting):**
1. Decide H-1 first. Acknowledging purchases needs **Manage orders and subscriptions**; if Play Console shows that this permission also allows refunds, record the OWNER decision to accept it (or stop here).
2. Then, under that GO, in **Play Console → Users and permissions**, invite `play-support-production@arcade-hub-stage-1100.iam.gserviceaccount.com` with app-level access to **Arcade Poker** only: View app information, View financial data, Manage orders and subscriptions. No account-wide permissions.

## C. Netlify Production configuration and writer login (runbook step 3, part 2)
One paste runs [`scripts/ops/play-support-production-config.sh`](../scripts/ops/play-support-production-config.sh) in a subshell, so its exit status is the result. The admin connection is read without echo and disappears with the subshell:

```sh
( read -rsp 'Production admin DB URL: ' PROD_DB_ADMIN_URL || exit 1; echo; export PROD_DB_ADMIN_URL; exec bash scripts/ops/play-support-production-config.sh )
```
The script checks every precondition before writing anything: the linked site, the existing Production Redis and DB settings, the Production XP namespace, the sales flag unset, the shared `SUPABASE_URL` already set to the Production project (validated and left unchanged), the Netlify plan, a recognised eu-west-3 pooler host and a newly created Publisher key. It then generates the token keyring, capability signing key and writer password locally, stores the Billing values in the **Production** context with **Functions scope only**, enables the writer login (password passed to `psql` on stdin) and prints only names, `OK` and `STOP` lines. Expect six `present …` lines, `present SUPABASE_URL (shared, unchanged)`, the plan line, an `OK` line per value, `OK writer login` and `DONE`.

**Functions-only scope and the Netlify plan (OWNER decision before C).** `plan.md` forbids build-visible Billing secrets in Production. Netlify offers variable scopes only on Pro and Enterprise; on the current Personal plan every variable is visible to builds as well as Functions, so the script stops with `Netlify plan Personal cannot restrict variables to Functions`. Before running C, the OWNER chooses one:
- upgrade the team to a plan with scopes, and the script stores each Billing secret with Functions scope only; or
- record an explicit **Production** exception on #1285 (build-visible Billing secrets, accepted risk; the #1356 Stage exception does not carry over), then run the script with `--production-build-visible-exception`, which stores them with all scopes and prints a notice.

The 4 KB aggregate environment limit applies to legacy Lambda compatibility mode. Arcade's functions moved to the current Netlify runtime in [#1401](https://github.com/krzysztofcal/arcadePlatform/pull/1401), where [Netlify removed that limit](https://www.netlify.com/changelog/2026-06-12-serverless-functions-env-var-size-limit-removed/). The OWNER [accepted Production build visibility on Personal](https://github.com/krzysztofcal/arcadePlatform/issues/1285#issuecomment-7600022796). Use the exception flag under the separate configuration GO. Verify scheduled recovery on the first published Production deploy as described in step E.

The script refuses when any Play Support value already exists. Only before the WWW release in D, a failed or partial run may be redone with `--replace-before-release` (it regenerates the keyring, signing key, writer password and Publisher key, and keeps the old keyring backup as `.replaced`). The script validates everything with a throwaway local credential before it creates a Publisher key; if it stops after creating one, it prints that key's ID, and deleting it is a separate OWNER GO. After D, never rerun it: key rotation keeps earlier keyring versions and is a separate procedure. Keep `~/.play-support/production-token-keyring.json` private: it is the only copy of the token key outside Netlify.

## D. WWW Production release with sales off (runbook step 4)
Use the [WWW Production release](www-production-release.md) (Candidate, then the OWNER-approved Publish). This deploy picks up the new configuration.

## E. RTDN push ON and verification (runbook step 5, separate OWNER GO)
After D is live. The block reads the subscription first and changes it only if it is the exact Production subscription on the exact topic and is either pull-only or already exactly the Production push configuration; then it reads it back and compares the complete push configuration (only Google's standard `attributes` and an empty `pubsubWrapper` are tolerated, as on Stage).

```sh
ssh -o StrictHostKeyChecking=yes -o ForwardAgent=no -o ClearAllForwardings=yes root@91.98.174.191 'set -eu; umask 077; g(){ /usr/bin/env -i HOME=/root PATH=/usr/bin:/bin CLOUDSDK_CONFIG=/root/.config/gcloud /root/google-cloud-sdk/bin/gcloud --project=arcade-hub-stage-1100 "$@"; }; S=projects/arcade-hub-stage-1100/subscriptions/play-support-production-rtdn; U=https://play.kcswh.pl/.netlify/functions/play-support-rtdn; A=play-support-push-production@arcade-hub-stage-1100.iam.gserviceaccount.com; chk(){ /usr/bin/python3 -I -c "import json,sys; s=json.load(sys.stdin); p=s.get(\"pushConfig\",{}); u=\"$U\"; base=not s.get(\"filter\") and s.get(\"name\")==\"$S\" and s.get(\"topic\")==\"projects/arcade-hub-stage-1100/topics/play-support-production-rtdn\" and s.get(\"state\")==\"ACTIVE\" and not s.get(\"bigqueryConfig\") and not s.get(\"cloudStorageConfig\"); q={k:v for k,v in p.items() if k not in (\"attributes\",\"pubsubWrapper\")}; on=q=={\"pushEndpoint\":u,\"oidcToken\":{\"serviceAccountEmail\":\"$A\",\"audience\":u}} and p.get(\"attributes\",{\"x-goog-version\":\"v1\"})=={\"x-goog-version\":\"v1\"} and p.get(\"pubsubWrapper\",{})=={}; ok=base and (on or (sys.argv[1]==\"pre\" and p=={})); print((\"RTDN_PRODUCTION_ON_VERIFIED\" if on else \"RTDN_PRODUCTION_PULL_ONLY\") if ok else \"RTDN_PRODUCTION_STOP \"+json.dumps(s.get(\"pushConfig\",{}))); sys.exit(0 if ok else 1)" "$1"; }; g pubsub subscriptions describe $S --format=json | chk pre; g pubsub subscriptions modify-push-config $S --push-endpoint=$U --push-auth-service-account=$A --push-auth-token-audience=$U; g pubsub subscriptions describe $S --format=json | chk post'
```
Expect `RTDN_PRODUCTION_PULL_ONLY` (or `…ON_VERIFIED` on a rerun), then `RTDN_PRODUCTION_ON_VERIFIED`. On `RTDN_PRODUCTION_STOP`, an SSH error or any missing line: STOP, skip the Play Console steps below, and read the subscription again (`g pubsub subscriptions describe … --format=json`) to establish the actual state before deciding anything; turning push OFF follows the runbook under its own GO.

**Play Console RTDN settings (separate OWNER GO):** in Arcade Poker → Monetize with Play → Monetization setup → Real-time developer notifications, select the topic `projects/arcade-hub-stage-1100/topics/play-support-production-rtdn`, content **subscriptions, voided purchases and all one-time products**, and save.

**Test notification (separate OWNER GO):** on the same page, send one test notification. Continue with the runbook's "Verification with sales off" (the agent reads the logs).

## Emergency sales stop (after #1475)
With sales active, the OWNER stops new checkout at once, without a deploy; existing purchases keep processing. Use it only while the Production Redis settings (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `XP_KEY_NS`) are unchanged since the last Production deploy, so the key lands in the Redis the live deploy reads (they are set once in C, before D). If they have changed, or the block prints STOP, stop sales with the flag and a verified Production deploy as in the runbook.

Stop (separate OWNER GO):
```sh
( set -eu; s=f7e19a84-28f7-41f7-978a-f3b4552a404d; [ "$(node -e 'process.stdout.write(require("./.netlify/state.json").siteId)')" = $s ] && [ "${NETLIFY_SITE_ID:-$s}" = $s ] || { echo "STOP: wrong site"; exit 1; }; [ "$(netlify env:get XP_KEY_NS --context production)" = kcswh:prod:xp:v3 ] || { echo "STOP: not the Production Redis"; exit 1; }; U=$(netlify env:get UPSTASH_REDIS_REST_URL --context production); r(){ netlify env:get UPSTASH_REDIS_REST_TOKEN --context production | sed 's/^/Authorization: Bearer /' | curl -fsS -H @- "$U/$1"; }; r set/kcswh:prod:play-support:sales-stop/1 | grep -q '"result":"OK"' && r get/kcswh:prod:play-support:sales-stop | grep -q '"result":"1"' && echo "SALES_STOP_VERIFIED" || { echo "STOP: sales stop not confirmed; use the flag and a verified deploy"; exit 1; } )
```

Resume (separate OWNER GO; safe to repeat):
```sh
( set -eu; s=f7e19a84-28f7-41f7-978a-f3b4552a404d; [ "$(node -e 'process.stdout.write(require("./.netlify/state.json").siteId)')" = $s ] && [ "${NETLIFY_SITE_ID:-$s}" = $s ] || { echo "STOP: wrong site"; exit 1; }; [ "$(netlify env:get XP_KEY_NS --context production)" = kcswh:prod:xp:v3 ] || { echo "STOP: not the Production Redis"; exit 1; }; U=$(netlify env:get UPSTASH_REDIS_REST_URL --context production); r(){ netlify env:get UPSTASH_REDIS_REST_TOKEN --context production | sed 's/^/Authorization: Bearer /' | curl -fsS -H @- "$U/$1"; }; r del/kcswh:prod:play-support:sales-stop | grep -q -E '"result":[01]' && r get/kcswh:prod:play-support:sales-stop | grep -q '"result":null' && echo "SALES_STOP_CLEARED" || { echo "STOP: resume not confirmed"; exit 1; } )
```
Sales resume only if the sales flag, the incident pause and the recovery heartbeat also allow it. A signed-in `status` check is an additional signal only.
