#!/usr/bin/env bash
# OWNER runs this in a private Termux session after merging the Stage signing workflow.
set -euo pipefail
set +x
umask 077

repo=krzysztofcal/arcadePlatform
environment=android-stage-signing
endpoint="repos/$repo/environments/$environment"
test "$(gh api user --jq .login)" = krzysztofcal
owner_id=$(gh api user --jq .id)
[[ "$owner_id" =~ ^[0-9]+$ ]]
command -v keytool >/dev/null
command -v openssl >/dev/null
command -v jq >/dev/null

environments=$(gh api --paginate "repos/$repo/environments?per_page=100" --jq '.environments[].name')
if grep -Fxiq "$environment" <<<"$environments"; then
  echo 'STOP: android-stage-signing exists. Verify existing key custody before proceeding.'
  exit 1
fi

key_dir="$HOME/arcade-stage-play-upload"
mkdir -m 700 -- "$key_dir"
openssl rand -hex 32 | tr -d "\n" > "$key_dir/store-password"
chmod 600 "$key_dir/store-password"
keytool -genkeypair -storetype PKCS12 -keystore "$key_dir/upload.p12" -alias upload \
  -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Arcade Poker Stage Upload" \
  -storepass:file "$key_dir/store-password"
cert=$(keytool -J-Duser.language=en -list -v -storetype PKCS12 -keystore "$key_dir/upload.p12" \
  -storepass:file "$key_dir/store-password" -alias upload | awk '$1=="SHA256:" && !done {print $2; done=1}')
[[ "$cert" =~ ^([0-9A-F]{2}:){31}[0-9A-F]{2}$ ]]

jq -n --argjson id "$owner_id" '{
  can_admins_bypass: false, prevent_self_review: false, reviewers: [{type: "User", id: $id}],
  deployment_branch_policy: {protected_branches: false, custom_branch_policies: true}
}' | gh api -X PUT "$endpoint" --input - >/dev/null
gh api -X POST "$endpoint/deployment-branch-policies" -f name=main -f type=branch >/dev/null
gh api "$endpoint" | jq -e --argjson id "$owner_id" '
  .can_admins_bypass == false and .deployment_branch_policy.custom_branch_policies == true and
  .deployment_branch_policy.protected_branches == false and
  ([.protection_rules[]|select(.type=="required_reviewers")] |
    length == 1 and .[0].prevent_self_review == false and
    (.[0].reviewers|map([.type,.reviewer.id])) == [["User",$id]])
' >/dev/null
gh api "$endpoint/deployment-branch-policies" | jq -e '
  .total_count == 1 and ([.branch_policies[] | [.type,.name]] == [["branch","main"]])
' >/dev/null
test "$(gh api "$endpoint/secrets" --jq .total_count)" = 0

base64 < "$key_dir/upload.p12" | tr -d "\n" | gh secret set ANDROID_STAGE_UPLOAD_KEYSTORE_BASE64 --env "$environment" --repo "$repo"
gh secret set ANDROID_STAGE_UPLOAD_STORE_PASSWORD --env "$environment" --repo "$repo" < "$key_dir/store-password"
gh variable set ANDROID_STAGE_UPLOAD_CERT_SHA256 --env "$environment" --repo "$repo" --body "$cert"
gh api "$endpoint/secrets" | jq -e '
  ([.secrets[].name]|sort) == ["ANDROID_STAGE_UPLOAD_KEYSTORE_BASE64","ANDROID_STAGE_UPLOAD_STORE_PASSWORD"]
' >/dev/null
gh variable list --env "$environment" --repo "$repo" --json name,value |
  jq -e --arg cert "$cert" 'map(select(.name=="ANDROID_STAGE_UPLOAD_CERT_SHA256")|.value)==[$cert]' >/dev/null
printf 'STAGE_UPLOAD_KEY_READY\nCertificate SHA-256: %s\nPrivate OWNER backup: %s\n' "$cert" "$key_dir"
