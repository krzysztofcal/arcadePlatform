import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";

const WORKFLOW_PATH = ".github/workflows/ws-preview-deploy.yml";
const HELPER_PATH = "infra/vps/ws-preview-env-preflight.mjs";

function workflowText() {
  return fs.readFileSync(WORKFLOW_PATH, "utf8");
}

function helperText() {
  return fs.readFileSync(HELPER_PATH, "utf8");
}

function stepBlock(section, stepName) {
  const escapedName = stepName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = section.match(new RegExp(`- name: ${escapedName}\\n([\\s\\S]*?)(?=\\n\\s*- name:|$)`));
  assert.ok(match, `missing step block: ${stepName}`);
  return match[0];
}

test("ws preview deploy workflow keeps the preview-only manual contract", () => {
  const text = workflowText();
  const helper = helperText();
  const validateSection = text.split(/^  deploy:\n/m)[0];
  const deploySection = text.split(/^  deploy:\n/m)[1] ?? "";

  assert.match(text, /^name: WS Preview Deploy/m);
  assert.match(text, /^on:\n  workflow_dispatch:/m);
  assert.doesNotMatch(text, /^\s+push:/m);
  assert.doesNotMatch(text, /^\s+pull_request:/m);

  assert.match(text, /inputs:\n\s+ref:\n\s+description: Exact approved 40-character commit SHA to deploy to the preview WS host\n\s+required: true\n\s+type: string/);
  assert.match(text, /ref: \$\{\{ inputs\.ref \}\}/);

  assert.match(text, /WS_PREVIEW_HOST/);
  assert.match(text, /WS_PREVIEW_USER/);
  assert.match(text, /WS_PREVIEW_SSH_KEY/);

  assert.match(text, /ws-preview\.kcswh\.pl/);
  assert.match(text, /\/opt\/arcade-ws-preview/);
  assert.match(text, /\/opt\/arcade-ws-preview\/ws-server/);
  assert.match(helper, /\/opt\/arcade-ws-preview\/\.env\.preview/);
  assert.match(text, /ws-server-preview\.service/);
  assert.match(text, /http:\/\/127\.0\.0\.1:3001\/healthz/);
  assert.match(text, /https:\/\/ws-preview\.kcswh\.pl\/healthz/);
  assert.match(helper, /WS_AUTHORITATIVE_JOIN_ENABLED=1/);
  assert.match(helper, /SUPABASE_DB_URL/);
  assert.match(helper, /POKER_WS_INTERNAL_TOKEN/);
  assert.match(text, /node --test ws-tests\/ws-preview-deploy\.workflow\.guard\.test\.mjs/);
  assert.match(text, /node --test ws-tests\/ws-preview-deploy\.remote-shape\.guard\.test\.mjs/);

  assert.doesNotMatch(deploySection, /ws\.kcswh\.pl/);
  assert.doesNotMatch(deploySection, /\/opt\/ws-server/);
  assert.doesNotMatch(deploySection, /\/etc\/arcadeplatform\/ws-preview\.env/);
  assert.doesNotMatch(deploySection, /ws-server\.service/);
  assert.doesNotMatch(deploySection, /\/opt\/arcade-ws-preview\/releases/);
  assert.doesNotMatch(deploySection, /ln -sfn/);
  assert.doesNotMatch(deploySection, /readlink -f/);
  assert.doesNotMatch(deploySection, /PREVIOUS_TARGET/);
  assert.doesNotMatch(validateSection, /PREVIEW_RELEASES_DIR/);
});

test("ws preview validate and deploy allow only a first main dispatch by OWNER or the enabled App", () => {
  const text = workflowText();
  const guard = [
    "${{ github.event_name == 'workflow_dispatch' && github.ref == 'refs/heads/main' && github.run_attempt == '1'",
    "&& ((github.actor == github.repository_owner && github.triggering_actor == github.repository_owner)",
    "|| (vars.WS_PREVIEW_AGENT_DEPLOY_ENABLED == 'true' && vars.WS_RELEASE_AGENT == 'arcade-code-agent[bot]'",
    "&& github.actor == vars.WS_RELEASE_AGENT && github.triggering_actor == vars.WS_RELEASE_AGENT)) }}"
  ].join(" ");
  for (const job of ["validate", "deploy"]) {
    const condition = text.match(new RegExp(`^  ${job}:\\n    if: >-\\n((?: {6}[^\\n]+\\n)+)`, "m"));
    assert.ok(condition, `${job} requires an authorization condition`);
    assert.equal(condition[1].trim().replace(/\s+/g, " "), guard);
  }
});

test("ws preview validates the workflow ref and builds the exact app SHA away from SSH credentials", () => {
  const text = workflowText();
  const [validateSection, buildSection, deploySection] = text.split(/^  (?:build|deploy):\n/m);

  const validateCheckout = stepBlock(validateSection, "Checkout workflow ref");
  const buildCheckout = stepBlock(buildSection, "Checkout deploy target ref");

  assert.doesNotMatch(validateCheckout, /ref: \$\{\{ inputs\.ref \}\}/);
  assert.match(buildCheckout, /ref: \$\{\{ inputs\.ref \}\}/);
  assert.match(buildCheckout, /persist-credentials: false/);
  assert.match(buildSection, /^    if: \$\{\{ github\.run_attempt == '1' \}\}\n    needs: validate$/m);
  assert.match(buildSection, /test "\$\(git rev-parse HEAD\)" = "\$DEPLOY_REF"/);
  assert.doesNotMatch(buildSection, /^    environment:|secrets\./m);
  assert.match(buildSection, /docker run --rm -i --user .* --cap-drop ALL --security-opt no-new-privileges/);
  assert.match(buildSection, /git archive HEAD \| tar -xf - -C "\$build_tree"/);
  assert.match(buildSection, /--volume "\$build_tree:\$GITHUB_WORKSPACE"/);
  assert.doesNotMatch(buildSection, /ACTIONS_RUNTIME_TOKEN|GITHUB_TOKEN|docker\.sock|--privileged/);
  assert.match(buildSection, /test ! -L "\$archive" && test -f "\$archive"/);
  assert.match(buildSection, /install -m 0644 "\$archive" "\$RUNNER_TEMP\/ws-preview-dist\.tgz"/);
  const upload = stepBlock(buildSection, "Store preview deployment artifact");
  assert.match(upload, /name: ws-preview-dist\n\s+path: \$\{\{ runner\.temp \}\}\/ws-preview-dist\.tgz/);
  assert.match(buildSection, /PREVIEW_ARTIFACT_FILE: .*\/\.artifacts\/ws-preview\/ws-preview-dist\.tgz/);
  assert.match(deploySection, /needs: \[validate, build\]/);
  const download = stepBlock(deploySection, "Download preview deployment artifact");
  assert.match(download, /name: ws-preview-dist\n\s+path: \.artifacts\/ws-preview/);
  assert.match(deploySection, /source: \.artifacts\/ws-preview\/ws-preview-dist\.tgz/);
  assert.doesNotMatch(deploySection, /actions\/checkout|npm (?:ci|run)/);
  assert.match(validateSection, /node --test ws-tests\/ws-preview-deploy\.workflow\.guard\.test\.mjs/);
  assert.match(validateSection, /node --test ws-tests\/ws-preview-deploy\.remote-shape\.guard\.test\.mjs/);
  assert.doesNotMatch(validateSection, /Validate preview-only workflow contract literals/);
});

test("ws preview deploy serializes all refs and uses one run-scoped remote temp directory", () => {
  const text = workflowText();
  const concurrencyBlock = text.match(/^concurrency:\n([\s\S]*?)(?=\n\S)/m)?.[0] ?? "";

  assert.match(concurrencyBlock, /group: ws-preview-deploy\n/);
  assert.doesNotMatch(concurrencyBlock, /inputs\.ref/);
  assert.match(
    text,
    /PREVIEW_REMOTE_TMP_DIR: \/tmp\/arcadeplatform-ws-preview-\$\{\{ github\.run_id \}\}-\$\{\{ github\.run_attempt \}\}/
  );
  assert.match(text, /target: \$\{\{ env\.PREVIEW_REMOTE_TMP_DIR \}\}/);
  assert.match(text, /PREVIEW_REMOTE_TMP_DIR: \$\{\{ env\.PREVIEW_REMOTE_TMP_DIR \}\}/);
  assert.match(text, /TMP_ARCHIVE="\$PREVIEW_REMOTE_TMP_DIR\/\.artifacts\/ws-preview\/ws-preview-dist\.tgz"/);
});


test("ws preview deploy workflow keeps preview runtime contract and does not manage Caddy", () => {
  const text = workflowText();
  const helper = helperText();

  assert.match(text, /ws-preview\.kcswh\.pl/);
  assert.match(helper, /^#!\/usr\/bin\/node$/m);
  assert.match(text, /\/opt\/arcade-ws-preview\/ws-server/);
  assert.match(helper, /\/opt\/arcade-ws-preview\/\.env\.preview/);
  assert.match(text, /ws-server-preview\.service/);
  assert.match(text, /http:\/\/127\.0\.0\.1:3001\/healthz/);
  assert.match(helper, /preview env file must define WS_AUTHORITATIVE_JOIN_ENABLED=1/);
  assert.match(helper, /REQUIRED_NON_EMPTY/);
  for (const key of ["SUPABASE_DB_URL", "SUPABASE_STAGE_PROJECT_REF", "POKER_WS_INTERNAL_TOKEN"]) {
    assert.match(helper, new RegExp(key));
  }
  assert.match(helper, /must not define legacy WS_BOT_REACTION_MIN_MS or WS_BOT_REACTION_MAX_MS/);
  assert.match(helper, /preview env SUPABASE_URL must target SUPABASE_STAGE_PROJECT_REF/);
  assert.match(helper, /preview env SUPABASE_DB_URL must target SUPABASE_STAGE_PROJECT_REF/);
  assert.match(text, /sudo -n \/usr\/local\/sbin\/arcade-ws-preview-env-preflight/);
  assert.match(text, /sudo -n \/usr\/bin\/systemctl restart ws-server-preview\.service/);
  assert.doesNotMatch(text, /\/etc\/caddy\/Caddyfile/);
  assert.doesNotMatch(text, /infra\/vps\/Caddyfile/);
  assert.doesNotMatch(text, /Caddyfile\.preview\.example/);
});

test("ws preview deploy workflow packages and validates shared runtime files", () => {
  const text = workflowText();

  assert.match(text, /PREVIEW_STAGE_WS_DIR:/);
  assert.match(text, /mkdir -p "\$PREVIEW_STAGE_WS_DIR"/);
  assert.match(text, /cp -R ws-server\/poker "\$PREVIEW_STAGE_WS_DIR"\/poker/);
  assert.match(text, /cp -R ws-server\/observability "\$PREVIEW_STAGE_WS_DIR"\/observability/);
  assert.match(text, /cp -R ws-server\/shared\/poker-domain "\$PREVIEW_STAGE_WS_DIR"\/shared\/poker-domain/);
  assert.match(text, /cp -R ws-server\/node_modules "\$PREVIEW_STAGE_WS_DIR"\/node_modules/);
  assert.match(text, /RELEASE_ENVIRONMENT: preview/);
  assert.match(text, /release-metadata\.json/);
  assert.match(text, /releaseSha: process\.env\.RELEASE_SHA/);
  assert.match(text, /deployRef: process\.env\.DEPLOY_REF/);
  assert.match(text, /cp -R ws-server\/node_modules "\$PREVIEW_STAGE_DIR"\/node_modules/);
  assert.match(text, /cp -R shared "\$PREVIEW_STAGE_DIR"\/shared/);
  assert.match(text, /cp netlify\/functions\/_shared\/chips-ledger\.mjs "\$PREVIEW_STAGE_DIR"\/netlify\/functions\/_shared\//);
  assert.match(text, /node --input-type=module -e "await import\('\.\/ws-server\/shared\/poker-domain\/inactive-cleanup-deps\.mjs'\)"/);
  assert.match(text, /test -f "\$TMP_EXTRACT_DIR\/shared\/poker-domain\/join\.mjs"/);
  assert.match(text, /test -f "\$TMP_EXTRACT_DIR\/ws-server\/server\.mjs"/);
  assert.match(text, /test -f "\$PREVIEW_STAGE_WS_DIR\/release-metadata\.json"/);
  assert.match(text, /test -f "\$TMP_EXTRACT_DIR\/ws-server\/shared\/poker-domain\/inactive-cleanup-deps\.mjs"/);
  assert.match(text, /test -f "\$TMP_EXTRACT_DIR\/netlify\/functions\/_shared\/chips-ledger\.mjs"/);
  assert.match(text, /test -f "\$TMP_EXTRACT_DIR\/netlify\/functions\/_generated\/deploy-context\.mjs"/);
  assert.match(text, /test -d "\$TMP_EXTRACT_DIR\/node_modules\/postgres"/);
  assert.match(text, /rsync -a --no-owner --no-group --checksum --delete --omit-dir-times "\$TMP_EXTRACT_DIR\/ws-server\/" "\$PREVIEW_APP_DIR"\//);
  assert.match(text, /mkdir -p "\$PREVIEW_BASE_DIR\/shared"/);
  assert.match(text, /rsync -a --no-owner --no-group --checksum --delete --omit-dir-times "\$TMP_EXTRACT_DIR\/shared\/" "\$PREVIEW_BASE_DIR\/shared"\//);
  assert.match(text, /mkdir -p "\$PREVIEW_BASE_DIR\/netlify\/functions\/_shared"/);
  assert.match(text, /rsync -a --no-owner --no-group --checksum --delete --omit-dir-times "\$TMP_EXTRACT_DIR\/netlify\/functions\/_shared\/" "\$PREVIEW_BASE_DIR\/netlify\/functions\/_shared"\//);
  assert.match(text, /mkdir -p "\$PREVIEW_BASE_DIR\/netlify\/functions\/_generated"/);
  assert.match(text, /rsync -a --no-owner --no-group --checksum --delete --omit-dir-times "\$TMP_EXTRACT_DIR\/netlify\/functions\/_generated\/" "\$PREVIEW_BASE_DIR\/netlify\/functions\/_generated"\//);
  assert.match(text, /test -f "\$PREVIEW_BASE_DIR\/netlify\/functions\/_generated\/deploy-context\.mjs"/);
  assert.match(text, /mkdir -p "\$PREVIEW_BASE_DIR\/node_modules"/);
  assert.match(text, /rsync -a --no-owner --no-group --checksum --delete --omit-dir-times "\$TMP_EXTRACT_DIR\/node_modules\/" "\$PREVIEW_BASE_DIR\/node_modules"\//);
  assert.doesNotMatch(text, /sudo -n (?:bash|node|rsync|mkdir|rm|test|tar)\b/);
  assert.doesNotMatch(text, /sudo -n rsync -a --delete "\$TMP_EXTRACT_DIR"\/ "\$PREVIEW_BASE_DIR"\//);
});

test("poker deployment doc states the unified preview Caddy ownership model", () => {
  const text = fs.readFileSync("docs/poker-deployment.md", "utf8");

  assert.match(text, /manual-only/i);
  assert.match(text, /does not manage Caddy/i);
  assert.match(text, /infra\/vps\/Caddyfile` is the single source of truth for both production and preview WS routing/i);
  assert.match(text, /ws-preview\.kcswh\.pl/);
  assert.match(text, /\/opt\/arcade-ws-preview\/ws-server/);
  assert.match(text, /\/opt\/arcade-ws-preview\/\.env\.preview/);
  assert.match(text, /ws-server-preview\.service/);
  assert.match(text, /http:\/\/127\.0\.0\.1:3001\/healthz/);
  assert.match(text, /exact command-specific sudo/);
  assert.match(text, /WS_AUTHORITATIVE_JOIN_ENABLED=1/);
  assert.match(text, /SUPABASE_DB_URL/);
  assert.match(text, /SUPABASE_STAGE_PROJECT_REF/);
  assert.match(text, /POKER_WS_INTERNAL_TOKEN/);
  assert.match(text, /internal\/admin\/bot-reaction/);
  assert.doesNotMatch(text, /Caddyfile\.preview\.example/);
});


test("protected Preview env preflight validates Stage V3 without disclosing credentials", async () => {
  const { runInNewContext } = await import("node:vm");
  const source = helperText().replace(/^#!.*\n/, "").replace(/^import .*;$/gm, "");
  const base = { SUPABASE_STAGE_PROJECT_REF:"krydukthwdvccggbyjfw",
    SUPABASE_URL:"https://krydukthwdvccggbyjfw.supabase.co",
    SUPABASE_DB_URL:"postgres://postgres.krydukthwdvccggbyjfw@aws-0-eu-west-3.pooler.supabase.com:6543/postgres",
    ACCOUNT_DELETION_ENABLED:"0",POKER_WS_INTERNAL_TOKEN:"private-internal-token",PORT:"3001",WS_AUTHORITATIVE_JOIN_ENABLED:"1" };
  const v3 = { XP_REDIS_VERSION:"3",XP_REDIS_ENV:"stage",XP_KEY_NS:"kcswh:stage:xp:v3",
    UPSTASH_REDIS_REST_URL:"https://fixture.upstash.io",UPSTASH_REDIS_REST_TOKEN:"private-redis-token" };
  function run(overrides, parentUid=0, parentMode=0o755) {
    const values={...base,...overrides};let output="";const process={argv:["node","helper","--config-only"],
      stdout:{write:text=>{output+=text;}},stderr:{write:text=>{output+=text;}}};
    const envText=Object.entries(values).map(([k,v])=>k+"="+v).join("\n");
    const fs={existsSync:()=>false,constants:{O_RDONLY:0,O_NOFOLLOW:1,O_NONBLOCK:2},openSync:path=>path.endsWith("manifest.json")?4:3,
      fstatSync:()=>({isFile:()=>true,uid:0,gid:0,mode:0o600,nlink:1}),
      lstatSync:path=>({isDirectory:()=>true,uid:parentUid,gid:0,mode:path==="/var/backups/arcade-ws-preview-v3"?0o700:parentMode}),
      readFileSync:fd=>fd===4?JSON.stringify({version:1,phase:"complete",desired:{env:createHash("sha256").update(envText).digest("hex")}}):envText,closeSync:()=>{}};
    runInNewContext(source,{fs,process,URL,createHash});
    assert.doesNotMatch(output,/private-internal-token|private-redis-token/);
    return {code:process.exitCode||0,output};
  }
  assert.match(run(v3).output,/PASS CONFIG ONLY Redis V3 stage; live verification required/);
  assert.equal(run(v3).code,0);
  assert.equal(run(v3,1001).code,1,"service-owned parent is not protected by file0600");
  assert.equal(run(v3,0,0o775).code,1,"root ownership cannot compensate for group-writable parent");
  assert.equal(run({...v3,SUPABASE_DB_URL:"postgres://postgres@db.krydukthwdvccggbyjfw.supabase.co:5432/postgres"}).code,0);
  assert.match(run({}).output,/legacy Redis; V3 not verified/);
  for (const changed of [
    {XP_KEY_NS:"kcswh:prod:xp:v3"},{XP_REDIS_VERSION:""},{XP_REDIS_ENV:""},
    {UPSTASH_REDIS_REST_URL:""},{UPSTASH_REDIS_REST_TOKEN:" "},{XP_TEST_MODE:"1"},
    {CONTEXT:"production"},{SUPABASE_STAGE_PROJECT_REF:"wrong-project"},
    {SUPABASE_URL:"https://krydukthwdvccggbyjfw.supabase.co.evil.invalid"},
    {SUPABASE_DB_URL:"postgres://postgres.wrong-project@aws-0-eu-west-3.pooler.supabase.com/postgres?ref=krydukthwdvccggbyjfw"},
  ]) assert.equal(run({...v3,...changed}).code,1);
});


test("explicit Redis live verification uses only PING and Stage EXISTS and redacts failures", async () => {
  const { runInNewContext } = await import("node:vm");
  const source = helperText().replace(/^#!.*\n/, "").replace(/^import .*;$/gm, "");
  const text = ["SUPABASE_STAGE_PROJECT_REF=krydukthwdvccggbyjfw",
    "SUPABASE_URL=https://krydukthwdvccggbyjfw.supabase.co",
    "SUPABASE_DB_URL=postgres://postgres.krydukthwdvccggbyjfw@aws-0-eu-west-3.pooler.supabase.com/postgres",
    "ACCOUNT_DELETION_ENABLED=0", "POKER_WS_INTERNAL_TOKEN=private-internal-token", "PORT=3001", "WS_AUTHORITATIVE_JOIN_ENABLED=1",
    "XP_REDIS_VERSION=3", "XP_REDIS_ENV=stage", "XP_KEY_NS=kcswh:stage:xp:v3",
    "UPSTASH_REDIS_REST_URL=https://fixture.upstash.io", "UPSTASH_REDIS_REST_TOKEN=private-redis-token"].join("\n");
  for (const scenario of ["ok", "default", "quota", "redirect", "config-changed", "unapproved-config"]) {
    const calls=[];let output="",reads=0,finish;
    const completed=new Promise(resolve=>{finish=resolve;});
    const process={argv:scenario==="default"?["node","helper"]:["node","helper","--verify-redis"],stdout:{write:s=>{output+=s;finish();}},
      stderr:{write:s=>{output+=s;finish();}}};
    const fs={existsSync:()=>false,constants:{O_RDONLY:0,O_NOFOLLOW:1,O_NONBLOCK:2},openSync:path=>path.endsWith("manifest.json")?4:3,
      fstatSync:()=>({isFile:()=>true,uid:0,gid:0,mode:0o600,nlink:1}),
      lstatSync:path=>({isDirectory:()=>true,uid:0,gid:0,mode:path==="/var/backups/arcade-ws-preview-v3"?0o700:0o755}),closeSync:()=>{},
      readFileSync:fd=>{
        if(fd===4)return JSON.stringify({version:1,phase:"complete",desired:{env:scenario==="unapproved-config"?"wrong":createHash("sha256").update(text).digest("hex")}});
        reads++;return text+(scenario==="config-changed"&&reads>1?"\nCHANGED=1":"");
      }};
    const fetch=async(url,options)=>{
      calls.push({url,options});
      if(scenario==="redirect")throw new Error("private-redis-token must not leak");
      return {ok:scenario!=="quota",json:async()=>[{result:"PONG"},{result:1}]};
    };
    runInNewContext(source,{fs,process,URL,fetch,AbortSignal,createHash});
    await completed;
    if(scenario==="unapproved-config"){
      assert.equal(calls.length,0);assert.equal(process.exitCode,1);assert.doesNotMatch(output,/PASS|private-redis-token/);continue;
    }
    assert.equal(calls.length,1);
    assert.equal(calls[0].url,"https://fixture.upstash.io/pipeline");
    assert.equal(calls[0].options.redirect,"error");
    assert.deepEqual(JSON.parse(calls[0].options.body),[["PING"],["EXISTS","kcswh:stage:xp:v3:lifecycle:epoch"]]);
    assert.doesNotMatch(output,/private-redis-token|private-internal-token|fixture\.upstash/);
    if(["ok","default"].includes(scenario))assert.match(output,/PASS LIVE.*cutover NOT attested/);
    else {assert.equal(process.exitCode,1);assert.doesNotMatch(output,/PASS/);}
  }
});


test("V3 deploy gate rejects legacy/config-only and accepts only actual LIVE output", async () => {
  const {spawnSync}=await import("node:child_process");
  const text=workflowText();
  const block=text.match(/# BEGIN REDIS DEPLOY GATE\n([\s\S]*?)# END REDIS DEPLOY GATE/);
  assert.ok(block,"missing independent Redis deployment gate");
  for(const result of ["PASS", "PASS legacy Redis; V3 not verified", "PASS CONFIG ONLY Redis V3 stage; live verification required", "PASS LIVE Redis V3 stage; epochPresent=0; cutover NOT attested"]) {
    const run=spawnSync("bash",["-ec",block[1]],{encoding:"utf8",env:{...process.env,XP_REDIS_VERSION:"3",PREFLIGHT_RESULT:result}});
    assert.equal(run.status,result.startsWith("PASS LIVE")?0:1);
  }
});

test("V3 generated context gate rejects foreign Stage/version and checks both artifact copies", async () => {
  const {spawnSync}=await import("node:child_process");
  const os=await import("node:os");
  const path=await import("node:path");
  const workflow=workflowText();
  const match=workflow.match(/verify_deploy_context\(\) \{[\s\S]*?node --input-type=module -e '\n([\s\S]*?)\n\s+' "\$1"/);
  assert.ok(match);
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"preview-context-"));
  try {
    const file=path.join(dir,"context.mjs");
    for(const values of [ ["deploy-preview","3","stage","ws-preview",null], ["production","3","stage","ws-preview",null], ["deploy-preview","2","stage","ws-preview",null], ["deploy-preview","3","prod","ws-preview",null], ["unknown",null,null,null,null], ["deploy-preview","3","stage","netlify-functions",null], ["deploy-preview","3","stage","ws-preview","https://preview.invalid"] ]) {
      fs.writeFileSync(file,["BUILD_DEPLOY_CONTEXT","BUILD_XP_REDIS_VERSION","BUILD_XP_REDIS_ENV","BUILD_ARTIFACT_IDENTITY","BUILD_DEPLOY_ORIGIN"].map((key,i)=>`export const ${key}=${JSON.stringify(values[i])};`).join("\n"));
      const result=spawnSync(process.execPath,["--input-type=module","-e",match[1],file]);
      assert.equal(result.status,values.join()==="deploy-preview,3,stage,ws-preview,"?0:1);
    }
    assert.equal((workflow.match(/verify_deploy_context "\$/g)||[]).length,4);
    assert.ok(workflow.indexOf('# END REDIS DEPLOY GATE')<workflow.indexOf('rsync -a --no-owner'));
  } finally {fs.rmSync(dir,{recursive:true,force:true});}
});

test("Stage deletion window derives ON from protected OFF and refuses missing, transitional or drifted authority", async () => {
  const { runInNewContext } = await import("node:vm");
  const functions = helperText().slice(helperText().indexOf("class PreflightError"), helperText().indexOf("function assertProtectedParents"));
  const sha = text => createHash("sha256").update(text).digest("hex");
  const off = "ACCOUNT_DELETION_ENABLED=0\nACCOUNT_DELETION_AVATAR_TRACKING_ENABLED=1\nUNCHANGED=private-fixture\n";
  const on = "ACCOUNT_DELETION_AVATAR_TRACKING_ENABLED=1\nUNCHANGED=private-fixture\nACCOUNT_DELETION_ENABLED=1\nACCOUNT_DELETION_AVATAR_TRACKING_MARKER=stage-avatar-authority-20261021\n";
  const preparation = JSON.stringify({version:1,phase:"complete",desired:{env:sha(off)}});
  function check(source, phase, overrides={}) {
    const window = JSON.stringify({version:1,phase,baseline_record:sha(preparation),off:sha(off),on:sha(on),...overrides});
    const contents = {"/var/backups/arcade-ws-preview-v3/manifest.json":preparation,
      "/var/backups/arcade-stage-deletion-window/manifest.json":window,
      "/var/backups/arcade-stage-deletion-window/env.before":off};
    const fs = {constants:{O_RDONLY:0,O_NOFOLLOW:1,O_NONBLOCK:2},existsSync:()=>phase!==null,
      lstatSync:()=>({isDirectory:()=>true,uid:0,gid:0,mode:0o700}),openSync:path=>path,
      fstatSync:()=>({isFile:()=>true,uid:0,gid:0,mode:0o600,nlink:1,size:100}),
      readFileSync:fd=>contents[fd],closeSync:()=>{}};
    return () => runInNewContext(functions + "\nassertApprovedSource(input);", {fs,createHash,input:source});
  }
  assert.doesNotThrow(check(off,null));
  assert.doesNotThrow(check(off,"prepared"));
  assert.doesNotThrow(check(on,"on"));
  assert.doesNotThrow(check(off,"off"));
  assert.throws(check(on,null));
  assert.throws(check(on,"activating"));
  assert.throws(check(on,"restoring"));
  assert.throws(check(off,"restoring"));
  assert.throws(check(on+"DRIFT=1\n","on"));
  assert.throws(check(on+"DRIFT=1\n","on",{on:sha(on+"DRIFT=1\n")}));
  assert.throws(check(on,"on",{baseline_record:"foreign"}));
});

test("only Preview deploy uses the Environment and SSH credentials after lane and approval verification", () => {
  const [validateSection, buildAndRest] = workflowText().split(/^  build:\n/m);
  const [beforeDeploy, deploy] = workflowText().split(/^  deploy:\n/m);
  assert.doesNotMatch(beforeDeploy, /^    environment:|secrets\./m);
  assert.match(validateSection, /^    permissions:\n      contents: read\n    steps:$/m);
  for (const name of ["Require OWNER protection on ws-preview", "Require main-only protection on ws-preview-agent"]) {
    assert.ok(stepBlock(validateSection, name).includes('GH_TOKEN: ${{ github.token }}'));
  }
  assert.match(validateSection, /^    outputs:\n      lane: \$\{\{ steps\.lane\.outputs\.lane \}\}$/m);
  assert.match(
    deploy,
    /^    environment: \$\{\{ needs\.validate\.outputs\.lane == 'agent-main' && 'ws-preview-agent' \|\| 'ws-preview' \}\}$/m
  );
  const laneGate = deploy.indexOf("- name: Verify preview deploy lane");
  assert.match(deploy, /^    permissions:\n      contents: read\n      actions: read$/m);
  assert.ok(stepBlock(deploy, "Verify OWNER approved this ws-preview run").includes('GH_TOKEN: ${{ github.token }}'));
  const approval = deploy.indexOf("- name: Verify OWNER approved this ws-preview run");
  const agentGate = deploy.indexOf("- name: Verify agent-main eligibility and main ancestry");
  assert.ok(laneGate >= 0 && deploy.indexOf("secrets.") > laneGate);
  assert.ok(approval >= 0 && deploy.indexOf("secrets.") > approval);
  assert.ok(agentGate >= 0 && deploy.indexOf("secrets.") > agentGate);
  assert.match(
    stepBlock(validateSection, "Require OWNER protection on ws-preview"),
    /if: \$\{\{ steps\.lane\.outputs\.lane == 'owner' \}\}/
  );
  assert.match(
    stepBlock(validateSection, "Require main-only protection on ws-preview-agent"),
    /if: \$\{\{ steps\.lane\.outputs\.lane == 'agent-main' \}\}/
  );
  assert.match(
    stepBlock(deploy, "Verify OWNER approved this ws-preview run"),
    /if: \$\{\{ needs\.validate\.outputs\.lane == 'owner' \}\}/
  );
  assert.match(
    stepBlock(deploy, "Verify agent-main eligibility and main ancestry"),
    /if: \$\{\{ needs\.validate\.outputs\.lane == 'agent-main' \}\}/
  );
  assert.match(stepBlock(validateSection, "Checkout workflow ref"), /fetch-depth: 0/);
  assert.ok(buildAndRest.includes("needs: [validate, build]"));
  assert.ok(deploy.includes('test "$PREVIEW_WS_USER" = arcade-preview-deploy'));
  assert.ok(beforeDeploy.includes('[[ "$PREVIEW_DEPLOY_SHA" =~ ^[0-9a-f]{40}$ ]]'));
  assert.ok(beforeDeploy.includes('test "$XP_REDIS_VERSION" = 3'));
});

// Exercise the actual shell gates offline. Public API reads could also succeed
// without a token, so the script must reject an empty token before calling gh.
const mockPreviewApi = `timeout() {
  [ "$1 $2 $3" = "15s gh api" ] && [ "$#" = 4 ] || return 1
  [ "$API_ERROR" != 1 ] || return 1
  case "$4" in
    "repos/owner/repo/environments/$PREVIEW_ENV") printf '%s' "$ENV_FIXTURE";;
    "repos/owner/repo/environments/$PREVIEW_ENV/deployment-branch-policies")
      [ "$API_ERROR" != branches ] || return 1
      printf '%s' "$BRANCH_FIXTURE";;
    repos/owner/repo/actions/runs/42/approvals) printf '%s' "$APPROVAL_FIXTURE";;
    *) return 1;;
  esac
}
gh() { return 1; }
`;

test("Preview approval checks fail closed on policy drift or missing OWNER approval", async () => {
  const { spawnSync } = await import("node:child_process");
  const text = workflowText();
  const policy = stepBlock(text, "Require OWNER protection on ws-preview").split("run: |\n")[1];
  const approval = stepBlock(text, "Verify OWNER approved this ws-preview run").split("run: |\n")[1];
  const reviewer = { type: "User", reviewer: { login: "krzysztofcal" } };
  const rule = { type: "required_reviewers", prevent_self_review: false, reviewers: [reviewer] };
  const environment = {
    can_admins_bypass: false,
    deployment_branch_policy: { custom_branch_policies: true, protected_branches: false },
    protection_rules: [rule]
  };
  const branches = { total_count: 1, branch_policies: [{ type: "branch", name: "main" }] };
  const approved = { state: "approved", user: { login: "krzysztofcal" }, environments: [{ name: "ws-preview" }] };

  function run(script, env = environment, refs = branches, reviews = [approved], apiError = "", token = "fixture-token") {
    assert.ok(script);
    const mock = mockPreviewApi + "curl() { return 22; }\n";
    const result = spawnSync("bash", ["-c", mock + script], {
      encoding: "utf8",
      env: { ...process.env, GITHUB_API_URL: "https://api.github.test", GITHUB_REPOSITORY: "owner/repo",
        GH_TOKEN: token, PREVIEW_ENV: "ws-preview", GITHUB_RUN_ID: "42", ENV_FIXTURE: JSON.stringify(env), BRANCH_FIXTURE: JSON.stringify(refs),
        APPROVAL_FIXTURE: JSON.stringify(reviews), API_ERROR: apiError }
    });
    assert.ifError(result.error);
    return result.status;
  }

  assert.equal(run(policy), 0);
  assert.notEqual(run(policy, environment, branches, [approved], "", ""), 0);
  assert.notEqual(run(policy, environment, branches, [approved], "branches"), 0);
  for (const changed of [
    { ...environment, can_admins_bypass: true },
    { ...environment, protection_rules: [] },
    { ...environment, protection_rules: [{ ...rule, prevent_self_review: true }] },
    { ...environment, protection_rules: [{ ...rule, reviewers: [reviewer, reviewer] }] }
  ]) assert.notEqual(run(policy, changed), 0);
  assert.notEqual(run(policy, environment, { ...branches, branch_policies: [{ type: "tag", name: "main" }] }), 0);
  assert.equal(run(approval), 0);
  assert.notEqual(run(approval, environment, branches, [approved], "", ""), 0);
  for (const reviews of [
    [],
    [{ ...approved, state: "rejected" }],
    [{ ...approved, user: { login: "someone-else" } }],
    [{ ...approved, environments: [{ name: "ws-production" }] }]
  ]) assert.notEqual(run(approval, environment, branches, reviews), 0);
  assert.notEqual(run(policy, environment, branches, [approved], "1"), 0);
  assert.notEqual(run(approval, environment, branches, [approved], "1"), 0);
});

test("Preview lane selection chooses agent-main only for enabled agent dispatches on origin/main ancestors", async () => {
  const { execFileSync, spawnSync } = await import("node:child_process");
  const os = await import("node:os");
  const path = await import("node:path");
  const text = workflowText();
  const laneScript = stepBlock(text, "Determine preview deploy lane").split("run: |\n")[1];
  assert.ok(laneScript);

  const root = fs.mkdtempSync(path.join(os.tmpdir(), "ws-preview-lane-"));
  const originDir = path.join(root, "origin.git");
  const seedDir = path.join(root, "seed");
  const fullCloneDir = path.join(root, "full");
  const shallowCloneDir = path.join(root, "shallow");
  const outputFile = path.join(root, "github-output");
  const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();

  try {
    execFileSync("git", ["init", "-q", "--bare", "--initial-branch=main", originDir], { encoding: "utf8" });
    execFileSync("git", ["clone", "-q", originDir, seedDir], { encoding: "utf8", stdio: "ignore" });
    git(seedDir, "config", "user.name", "Test");
    git(seedDir, "config", "user.email", "test@example.invalid");
    fs.writeFileSync(path.join(seedDir, "file.txt"), "one\n");
    git(seedDir, "add", "file.txt");
    git(seedDir, "commit", "-q", "-m", "main-ancestor");
    const mainAncestorSha = git(seedDir, "rev-parse", "HEAD");

    git(seedDir, "checkout", "-q", "-b", "feature/pr-branch");
    fs.writeFileSync(path.join(seedDir, "feature.txt"), "feature\n");
    git(seedDir, "add", "feature.txt");
    git(seedDir, "commit", "-q", "-m", "feature-commit");
    const featureSha = git(seedDir, "rev-parse", "HEAD");
    git(seedDir, "push", "-q", "origin", "feature/pr-branch");

    git(seedDir, "checkout", "-q", "main");
    fs.writeFileSync(path.join(seedDir, "file.txt"), "two\n");
    git(seedDir, "add", "file.txt");
    git(seedDir, "commit", "-q", "-m", "main-head");
    const mainHeadSha = git(seedDir, "rev-parse", "HEAD");
    git(seedDir, "push", "-q", "origin", "main");

    execFileSync("git", ["clone", "-q", originDir, fullCloneDir], { encoding: "utf8" });
    execFileSync("git", ["clone", "-q", "--depth=1", `file://${originDir}`, shallowCloneDir], { encoding: "utf8" });

    function evalLane(cwd, envOverrides = {}) {
      fs.writeFileSync(outputFile, "");
      const result = spawnSync("bash", ["-c", laneScript], {
        cwd,
        encoding: "utf8",
        env: {
          ...process.env,
          GITHUB_OUTPUT: outputFile,
          PREVIEW_DEPLOY_SHA: mainHeadSha,
          GITHUB_ACTOR_LOGIN: "arcade-code-agent[bot]",
          GITHUB_TRIGGERING_ACTOR_LOGIN: "arcade-code-agent[bot]",
          GITHUB_REPO_OWNER: "krzysztofcal",
          WS_RELEASE_AGENT_VAR: "arcade-code-agent[bot]",
          WS_PREVIEW_AGENT_DEPLOY_ENABLED_VAR: "true",
          WS_PREVIEW_AGENT_AUTO_MAIN_ENABLED_VAR: "true",
          ...envOverrides
        }
      });
      assert.ifError(result.error);
      const output = fs.readFileSync(outputFile, "utf8");
      const match = output.match(/^lane=(.+)$/m);
      return { status: result.status, lane: match ? match[1] : null };
    }

    assert.deepEqual(evalLane(fullCloneDir), { status: 0, lane: "agent-main" });
    assert.deepEqual(evalLane(fullCloneDir, { PREVIEW_DEPLOY_SHA: mainAncestorSha }), { status: 0, lane: "agent-main" });
    // Shallow checkout must unshallow via fresh full fetch to verify older main ancestors.
    assert.deepEqual(evalLane(shallowCloneDir, { PREVIEW_DEPLOY_SHA: mainAncestorSha }), { status: 0, lane: "agent-main" });

    for (const [label, overrides] of [
      ["feature branch SHA", { PREVIEW_DEPLOY_SHA: featureSha }],
      ["unknown SHA", { PREVIEW_DEPLOY_SHA: "0".repeat(40) }],
      ["OWNER actor", { GITHUB_ACTOR_LOGIN: "krzysztofcal", GITHUB_TRIGGERING_ACTOR_LOGIN: "krzysztofcal" }],
      ["auto-main unset", { WS_PREVIEW_AGENT_AUTO_MAIN_ENABLED_VAR: "" }],
      ["auto-main false", { WS_PREVIEW_AGENT_AUTO_MAIN_ENABLED_VAR: "false" }],
      ["auto-main wrong case", { WS_PREVIEW_AGENT_AUTO_MAIN_ENABLED_VAR: "TRUE" }],
      ["agent deploy disabled", { WS_PREVIEW_AGENT_DEPLOY_ENABLED_VAR: "false" }],
      ["wrong release agent var", { WS_RELEASE_AGENT_VAR: "other-bot[bot]" }],
      ["mismatched triggering actor", { GITHUB_TRIGGERING_ACTOR_LOGIN: "krzysztofcal" }]
    ]) {
      assert.deepEqual(evalLane(fullCloneDir, overrides), { status: 0, lane: "owner" }, label);
    }

    // Fresh fetch failure must fail closed rather than falling back.
    git(fullCloneDir, "remote", "set-url", "origin", path.join(root, "missing.git"));
    assert.notEqual(evalLane(fullCloneDir).status, 0);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("ws-preview-agent environment and deploy compare checks fail closed on drift, wrong lane or non-main SHA", async () => {
  const { spawnSync } = await import("node:child_process");
  const text = workflowText();
  const agentEnvScript = stepBlock(text, "Require main-only protection on ws-preview-agent").split("run: |\n")[1];
  const laneGateScript = stepBlock(text, "Verify preview deploy lane").split("run: |\n")[1];
  const agentDeployStep = stepBlock(text, "Verify agent-main eligibility and main ancestry");
  assert.ok(agentDeployStep.includes('GH_TOKEN: ${{ github.token }}'));
  const agentDeployScript = agentDeployStep.split("run: |\n")[1];
  assert.ok(agentEnvScript && laneGateScript && agentDeployScript);

  const validEnv = {
    can_admins_bypass: false,
    deployment_branch_policy: { custom_branch_policies: true, protected_branches: false },
    protection_rules: [{ type: "branch_policy" }]
  };
  const validBranches = { total_count: 1, branch_policies: [{ type: "branch", name: "main" }] };

  function runCurlScript(script, { env = validEnv, branches = validBranches, compare = { status: "identical" }, apiError = "", vars = {} } = {}) {
    const mock = mockPreviewApi + `curl() {
      [ -z "$API_ERROR" ] || return 22
      local arg authenticated=false
      for arg; do
        if [ "$arg" = "Authorization: Bearer mock-compare-token" ]; then authenticated=true; fi
      done
      case "$arg" in
        */compare/*...main)
          [ "$authenticated" = true ] || return 22
          printf '%s' "$COMPARE_FIXTURE";;
        *) return 22;;
      esac
    }\n`;
    const result = spawnSync("bash", ["-c", mock + script], {
      encoding: "utf8",
      env: {
        ...process.env,
        GITHUB_API_URL: "https://api.github.test",
        GITHUB_REPOSITORY: "owner/repo",
        ENV_FIXTURE: JSON.stringify(env),
        BRANCH_FIXTURE: JSON.stringify(branches),
        GH_TOKEN: "mock-compare-token",
        PREVIEW_ENV: "ws-preview-agent",
        COMPARE_FIXTURE: JSON.stringify(compare),
        API_ERROR: apiError,
        PREVIEW_DEPLOY_SHA: "a".repeat(40),
        GITHUB_ACTOR_LOGIN: "arcade-code-agent[bot]",
        GITHUB_TRIGGERING_ACTOR_LOGIN: "arcade-code-agent[bot]",
        GITHUB_REPO_OWNER: "krzysztofcal",
        WS_RELEASE_AGENT_VAR: "arcade-code-agent[bot]",
        WS_PREVIEW_AGENT_DEPLOY_ENABLED_VAR: "true",
        WS_PREVIEW_AGENT_AUTO_MAIN_ENABLED_VAR: "true",
        ...vars
      }
    });
    assert.ifError(result.error);
    return result.status;
  }

  assert.equal(runCurlScript(agentEnvScript), 0);
  assert.notEqual(runCurlScript(agentEnvScript, { vars: { GH_TOKEN: "" } }), 0);
  assert.notEqual(runCurlScript(agentEnvScript, { apiError: "branches" }), 0);
  assert.equal(runCurlScript(agentEnvScript, { env: { ...validEnv, protection_rules: [] } }), 0);
  for (const badEnv of [
    { ...validEnv, can_admins_bypass: true },
    { ...validEnv, deployment_branch_policy: { custom_branch_policies: false, protected_branches: false } },
    { ...validEnv, deployment_branch_policy: { custom_branch_policies: true, protected_branches: true } },
    { ...validEnv, protection_rules: null },
    {
      ...validEnv,
      protection_rules: [
        { type: "branch_policy" },
        { type: "required_reviewers", prevent_self_review: false, reviewers: [{ type: "User", reviewer: { login: "krzysztofcal" } }] }
      ]
    },
    { ...validEnv, protection_rules: [{ type: "wait_timer", wait_timer: 5 }] }
  ]) assert.notEqual(runCurlScript(agentEnvScript, { env: badEnv }), 0);
  for (const badBranches of [
    { total_count: 1, branch_policies: [{ type: "tag", name: "main" }] },
    { total_count: 1, branch_policies: [{ type: "branch", name: "feature" }] },
    { total_count: 2, branch_policies: [{ type: "branch", name: "main" }] },
    { total_count: 0, branch_policies: [] }
  ]) assert.notEqual(runCurlScript(agentEnvScript, { branches: badBranches }), 0);
  assert.notEqual(runCurlScript(agentEnvScript, { apiError: "1" }), 0);

  for (const [laneValue, expectedStatus] of [["owner", 0], ["agent-main", 0], ["", 1], ["other", 1]]) {
    const res = spawnSync("bash", ["-c", laneGateScript], {
      encoding: "utf8",
      env: { ...process.env, PREVIEW_DEPLOY_LANE: laneValue }
    });
    assert.ifError(res.error);
    assert.equal(res.status, expectedStatus);
  }

  assert.equal(runCurlScript(agentDeployScript, { compare: { status: "identical" } }), 0);
  assert.equal(runCurlScript(agentDeployScript, { compare: { status: "ahead" } }), 0);
  for (const badCompare of [{ status: "behind" }, { status: "diverged" }, { status: "" }, {}]) {
    assert.notEqual(runCurlScript(agentDeployScript, { compare: badCompare }), 0);
  }
  assert.notEqual(runCurlScript(agentDeployScript, { apiError: "1" }), 0);
  for (const badVars of [
    { GITHUB_ACTOR_LOGIN: "krzysztofcal", GITHUB_TRIGGERING_ACTOR_LOGIN: "krzysztofcal" },
    { WS_PREVIEW_AGENT_AUTO_MAIN_ENABLED_VAR: "" },
    { WS_PREVIEW_AGENT_AUTO_MAIN_ENABLED_VAR: "false" },
    { WS_PREVIEW_AGENT_DEPLOY_ENABLED_VAR: "" },
    { WS_RELEASE_AGENT_VAR: "other[bot]" },
    { GITHUB_TRIGGERING_ACTOR_LOGIN: "krzysztofcal" },
    { PREVIEW_DEPLOY_SHA: "not-a-sha" }
  ]) assert.notEqual(runCurlScript(agentDeployScript, { vars: badVars }), 0);
});

test("poker deployment doc documents both preview lanes, ws-preview-agent setup and rollback", () => {
  const text = fs.readFileSync("docs/poker-deployment.md", "utf8");

  assert.match(text, /ws-preview-agent/);
  assert.match(text, /WS_PREVIEW_AGENT_AUTO_MAIN_ENABLED/);
  assert.match(text, /git merge-base --is-ancestor/);
  assert.match(text, /GET \/repos\/\{repo\}\/compare\/\{sha\}\.\.\.main/);
  assert.match(text, /arcade-preview-deploy/);
  assert.match(text, /gh variable set WS_PREVIEW_AGENT_AUTO_MAIN_ENABLED --body true/);
  assert.match(text, /gh variable delete WS_PREVIEW_AGENT_AUTO_MAIN_ENABLED/);
});
