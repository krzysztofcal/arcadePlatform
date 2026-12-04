#!/usr/bin/env bash
# Validate the actual binary manifest before Stage signing.
set -euo pipefail
aab="$1"
work="$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/verify-stage-aab.XXXXXX")"
trap 'rm -rf "$work"' EXIT
jar="$work/bundletool.jar"
curl -fsSL "https://github.com/google/bundletool/releases/download/1.18.3/bundletool-all-1.18.3.jar" -o "$jar"
printf '%s  %s\n' a099cfa1543f55593bc2ed16a70a7c67fe54b1747bb7301f37fdfd6d91028e29 "$jar" | sha256sum -c
java -jar "$jar" validate --bundle "$aab"
java -jar "$jar" dump manifest --bundle "$aab" > "$work/manifest.xml"
node "$(dirname "$0")/verify-android-diagnostics.mjs" "$work/manifest.xml" stage
test "$(java -jar "$jar" dump manifest --bundle "$aab" --xpath '/manifest/@android:versionCode')" = "$MOBILE_VERSION_CODE"
test "$(java -jar "$jar" dump manifest --bundle "$aab" --xpath '/manifest/@android:versionName')" = "$MOBILE_VERSION_NAME"
grep -q 'android:scheme="arcadepoker-stage"' "$work/manifest.xml"
! grep -Eq 'android:debuggable="true"|android:host="play\.kcswh\.pl"' "$work/manifest.xml" || exit 1
node --input-type=module - "$aab" "$(dirname "$0")/stage-public.json" "$work/manifest.xml" <<'JS'
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [, , aab, stageConfig, manifestPath] = process.argv;
const manifest = readFileSync(manifestPath,"utf8");
const billingMeta = [...manifest.matchAll(/<meta-data\b[^>]*\bandroid:name="(poker_billing_(?:preview|branch))"[^>]*>/g)];
if (process.env.MOBILE_STAGE_BILLING === "1") {
  const receipt = JSON.parse(readFileSync(join(dirname(aab),"build-receipt.json"),"utf8"));
  const branch = receipt.preview?.netlify?.branch;
  const alias = "https://deploy-preview-" + process.env.PR_NUMBER + "--playkcswh.netlify.app";
  const expected = { poker_billing_preview: alias, poker_billing_branch: branch };
  if (!/^[A-Za-z0-9._/-]{1,160}$/.test(branch ?? "") || billingMeta.length !== 2 ||
      Object.entries(expected).some(([name,value]) => !billingMeta.some(([tag,key]) =>
        key === name && tag.includes('android:value="' + value + '"')))) {
    throw new Error("stage_aab_billing_identity_mismatch");
  }
} else if (billingMeta.length !== 0) {
  throw new Error("unexpected_stage_aab_billing_identity");
}
const script = execFileSync("unzip", ["-p", aab, "base/assets/public/mobile/config.js"], { encoding: "utf8" });
const { verifyPackagedConfig } = await import(pathToFileURL(resolve(dirname(stageConfig), "configure-android.mjs")));
const packaged = verifyPackagedConfig(script, "stage", {
  name: process.env.MOBILE_VERSION_NAME, code: Number(process.env.MOBILE_VERSION_CODE)
}, process.env.MOBILE_STAGE_BILLING === "1", process.env.SOURCE_SHA);
const stage = JSON.parse(readFileSync(stageConfig, "utf8"));
const pr = process.env.PR_NUMBER;
if (!/^[1-9][0-9]*$/.test(pr ?? "") ||
    packaged.apiOrigin !== `https://deploy-preview-${pr}--playkcswh.netlify.app` ||
    packaged.sha !== process.env.SOURCE_SHA ||
    ["supabaseUrl", "supabaseAnonKey", "wsUrl"].some(field => packaged[field] !== stage[field])) {
  throw new Error("stage_aab_config_mismatch");
}
JS
