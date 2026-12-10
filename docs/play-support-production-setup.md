# Play Support Production setup and deployment (#1285 T029)

Exact OWNER commands for [the Production runbook](play-support-production.md), steps 2–5. Each block is one Termux paste and needs its own OWNER GO. Agents prepare and verify read-only; they never see secret values. Decisions (OWNER, 2026-12-10): Google Cloud project `arcade-hub-stage-1100`, writer through the eu-west-3 pooler on port 6543, secrets generated and stored by script without printing.

Prerequisites on the phone: Termux with `netlify` (linked to the `playkcswh` site), `psql`, `openssl`, `node`, and the OWNER-only root SSH route to the VPS gcloud from #1466. Run everything from the repository checkout on `main`.

## A. Database apply (runbook step 2)
Follow [`operations.md` → Production apply](operations.md#production-apply-play-support--billing-schema) exactly, including its STOP rule.

## B. Google Cloud resources (runbook step 3, part 1)
Creates the Production RTDN topic, a pull-only subscription (push is enabled later, in E), the push identity and the Publisher service account, all in `arcade-hub-stage-1100`. Read-only output only; no keys are printed.

```sh
ssh -o StrictHostKeyChecking=yes -o ForwardAgent=no -o ClearAllForwardings=yes root@91.98.174.191 'set -eu; umask 077; g(){ /usr/bin/env -i HOME=/root PATH=/usr/bin:/bin CLOUDSDK_CONFIG=/root/.config/gcloud /root/google-cloud-sdk/bin/gcloud --project=arcade-hub-stage-1100 "$@"; }; P=arcade-hub-stage-1100; T=play-support-production-rtdn; N=$(g projects describe $P --format="value(projectNumber)"); g pubsub topics create $T; g pubsub topics add-iam-policy-binding $T --member=serviceAccount:google-play-developer-notifications@system.gserviceaccount.com --role=roles/pubsub.publisher >/dev/null; g iam service-accounts create play-support-push-production --display-name="Play support Production RTDN push"; g iam service-accounts add-iam-policy-binding play-support-push-production@$P.iam.gserviceaccount.com --member=serviceAccount:service-$N@gcp-sa-pubsub.iam.gserviceaccount.com --role=roles/iam.serviceAccountTokenCreator >/dev/null; g pubsub subscriptions create $T --topic=$T --ack-deadline=30 --message-retention-duration=7d; g iam service-accounts create play-support-production --display-name="Play support Production publisher"; g pubsub subscriptions describe $T --format="value(name,topic,pushConfig.pushEndpoint)"'
```
Expect the subscription name, the topic and an empty push endpoint.

Then in **Play Console → Users and permissions**, invite `play-support-production@arcade-hub-stage-1100.iam.gserviceaccount.com` with app-level access to **Arcade Poker** only: View app information, View financial data, Manage orders and subscriptions (needed to acknowledge purchases). If that permission also allows refunds, record the H-1 disposition. No account-wide permissions.

## C. Netlify Production configuration and writer login (runbook step 3, part 2)
One paste runs [`scripts/ops/play-support-production-config.sh`](../scripts/ops/play-support-production-config.sh). The admin connection is read without echo and is not stored:

```sh
read -rsp 'Production admin DB URL: ' PROD_DB_ADMIN_URL; echo; export PROD_DB_ADMIN_URL; bash scripts/ops/play-support-production-config.sh; unset PROD_DB_ADMIN_URL
```
The script checks every precondition before writing anything: the existing Production Redis and DB names, the Production XP namespace, the sales flag unset, a recognised eu-west-3 pooler host and a newly created Publisher key. It then generates the token keyring, capability signing key and writer password locally, stores all values in the **Production** context, enables the writer login (password passed to `psql` on stdin) and prints only names, `OK` and `STOP` lines. Expect `present …` five times, an `OK` line per value, `OK writer login` and `DONE`.

Rerunning replaces the generated keys and the writer password and creates another Publisher key; that is safe only before the WWW release in D (delete unused Publisher keys afterwards). Keep `~/.play-support/production-token-keyring.json` private: it is the only copy of the token key outside Netlify, and later rotations must keep its version.

## D. WWW Production release with sales off (runbook step 4)
Use the [WWW Production release](www-production-release.md) (Candidate, then the OWNER-approved Publish). This deploy picks up the new configuration.

## E. RTDN push ON and verification (runbook step 5)
After D is live, point the subscription at the published endpoint with JSON readback (same checks as the Stage window, fixed Production endpoint):

```sh
ssh -o StrictHostKeyChecking=yes -o ForwardAgent=no -o ClearAllForwardings=yes root@91.98.174.191 'set -eu; umask 077; g(){ /usr/bin/env -i HOME=/root PATH=/usr/bin:/bin CLOUDSDK_CONFIG=/root/.config/gcloud /root/google-cloud-sdk/bin/gcloud --project=arcade-hub-stage-1100 "$@"; }; S=projects/arcade-hub-stage-1100/subscriptions/play-support-production-rtdn; U=https://play.kcswh.pl/.netlify/functions/play-support-rtdn; A=play-support-push-production@arcade-hub-stage-1100.iam.gserviceaccount.com; g pubsub subscriptions modify-push-config $S --push-endpoint=$U --push-auth-service-account=$A --push-auth-token-audience=$U; g pubsub subscriptions describe $S --format=json' | python -I -c 'import json,sys; s=json.load(sys.stdin); p=s.get("pushConfig",{}); u="https://play.kcswh.pl/.netlify/functions/play-support-rtdn"; ok=s.get("name","").endswith("/play-support-production-rtdn") and s.get("topic","").endswith("/play-support-production-rtdn") and s.get("state")=="ACTIVE" and p.get("pushEndpoint")==u and p.get("oidcToken")=={"serviceAccountEmail":"play-support-push-production@arcade-hub-stage-1100.iam.gserviceaccount.com","audience":u} and not s.get("bigqueryConfig") and not s.get("cloudStorageConfig"); print("RTDN_PRODUCTION_ON_VERIFIED" if ok else "RTDN_PRODUCTION_MISMATCH "+json.dumps(p)); sys.exit(0 if ok else 1)'
```
Then in Play Console (Arcade Poker → Monetization setup → Real-time developer notifications) select the topic `projects/arcade-hub-stage-1100/topics/play-support-production-rtdn`, content **subscriptions, voided purchases and all one-time products**, save, and send one test notification. Continue with the runbook's "Verification with sales off" (the agent reads the logs).

## Emergency sales stop (after #1475)
With sales active, the OWNER stops new checkout at once, without a deploy, by setting the Production Redis key; existing purchases keep processing:

```sh
U=$(netlify env:get UPSTASH_REDIS_REST_URL --context production); K=$(netlify env:get UPSTASH_REDIS_REST_TOKEN --context production); curl -fsS -H "Authorization: Bearer $K" "$U/set/kcswh:prod:play-support:sales-stop/1" && echo " STOPPED"; unset K
```
Resume with the same line using `del/kcswh:prod:play-support:sales-stop`. Confirm either way with a signed-in `status` check.
