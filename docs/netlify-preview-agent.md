# Netlify Preview agent operations (#1385)

This procedure covers `playkcswh` Preview only. OWNER authorizes Environment and PAT setup, the one rebuild proof, and VPS catalog installation as separate scopes. A merge does not authorize any of these operations. Existing production deploy and payment credentials stay in place.

## 1. Create the dedicated credential and Environment

Before setup, verify that current main requires OWNER code-owner review for code that can use Environment secrets, including workflow files and their dependencies. Confirm only `.github/workflows/netlify-preview-config.yml` uses `netlify-preview-agent`. The Environment pins the branch, so protection of main is part of the PAT boundary. Create a dedicated expiring token in Netlify with the least permissions available for this account. Netlify may give it broad access. Treat the token accordingly and keep it out of chat, files, command arguments, and logs.

In Termux use OWNER's authenticated `gh` and an interactive shell without shell tracing. These commands create the Environment only if it does not exist. If an existing Environment has unexpected policy or if the secret already exists, stop and inspect instead of replacing it. No token is needed to inspect the public branch policy.

```bash
(
  set -euo pipefail
  set +x
  repo=krzysztofcal/arcadePlatform
  endpoint="repos/$repo/environments/netlify-preview-agent"
  test "$(gh api user --jq .login)" = krzysztofcal
  if ! gh api "$endpoint" >/dev/null 2>&1; then
    env_names=$(gh api --paginate "repos/$repo/environments?per_page=100" --jq '.environments[].name')
    if grep -Fxq netlify-preview-agent <<<"$env_names"; then exit 1; fi
    gh api -X PUT "$endpoint" --input - >/dev/null <<'JSON'
{"can_admins_bypass":false,"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}
JSON
    gh api -X POST "$endpoint/deployment-branch-policies" -f name=main -f type=branch >/dev/null
  fi
  gh api "$endpoint" | jq -e '
    .can_admins_bypass == false and
    .deployment_branch_policy.custom_branch_policies == true and
    .deployment_branch_policy.protected_branches == false and
    ([.protection_rules[].type] == ["branch_policy"])' >/dev/null
  gh api "$endpoint/deployment-branch-policies" | jq -e '
    .total_count == 1 and ([.branch_policies[] | [.type,.name]] == [["branch","main"]])' >/dev/null
  existing=$(gh api --paginate "$endpoint/secrets?per_page=100" --jq '.secrets[].name')
  if [ -n "$existing" ]; then printf 'STOP — Environment already contains a secret.\n'; exit 1; fi
  gh secret set NETLIFY_AUTH_TOKEN --env netlify-preview-agent --repo "$repo"
)
```

On already configured environments, use the two policy checks and verify the names through `gh secret list --env netlify-preview-agent --repo krzysztofcal/arcadePlatform`. Token rotation or revocation requires OWNER action. To revoke access, remove the Environment secret and revoke the dedicated token in Netlify. No active operations automatically retry.

## 2. Controlled rebuild proof

Use this documentation-only PR while open, same-repository and ready, after review and CI. Keep its SHA fixed. The OWNER must separately approve the exact PR, SHA, site and one API call. Before that dispatch, verify Netlify's published deploy ID and its locked auto-publishing, site identity, production branch, the ready Preview, and effective benign config. Do not use #1384 for this proof, since its window has sensitive configuration pending.

**One intended API write:** `POST /api/v1/sites/f7e19a84-28f7-41f7-978a-f3b4552a404d/builds` with `branch=<PR head.ref>`, `review_id=<PR number>`, `commit_sha=<40-hex head>`, and `draft=true`. No request body, uploads, hooks, env writes or publish call. Use the [documented createSiteBuild operation](https://open-api.netlify.com/#tag/Build/operation/createSiteBuild). The draft proof must use a new immutable deploy ID for the exact Preview context on the pinned site. A missing/ambiguous deploy, provider rejection or timeout requires readback. Do not resend the POST. If the API cannot produce a Preview that meets this contract, keep the production workflow rebuild disabled and return the provider evidence to OWNER.

Capture before and after the locked published deploy ID, prior Preview ID, new build and deploy IDs, commit, review ID, context, and branch. Verify Netlify build/deploy metadata and the new immutable `/js/build-info.js` independently. Record whether the Preview alias points at that deploy. A successful draft isolated at a permalink alone does not prove the alias updates, and the enablement PR must preserve that distinction. Confirm anonymous `GET /.netlify/functions/account-delete` on the benign immutable Preview returns `503 account_deletion_unavailable`. Do not use credentials against the Preview. A separate small reviewed PR enables rebuild only after this evidence and repeats the proof's before/after guards.

### Run the one-call proof from Termux

Run only after separate GO for the reviewed documentation PR and its exact SHA. Replace the first two arguments with the approved PR number and SHA. Requires `python`, `gh` and existing OWNER GitHub authentication. Enter the same dedicated Netlify PAT at the hidden prompt.

```bash
python3 - APPROVED_PR APPROVED_SHA <<'PY'
import getpass, json, re, subprocess, sys, time
import urllib.error, urllib.parse, urllib.request

repo = "krzysztofcal/arcadePlatform"
site = "f7e19a84-28f7-41f7-978a-f3b4552a404d"
account = "68f2ba461a0b7c140142b210"
branch = "codex/1385-activation"
pr, sha = sys.argv[1:]
suffix = "--playkcswh.netlify.app"
phase = "preflight"

def check(condition):
    if not condition:
        raise ValueError()

def gh(route):
    return json.loads(subprocess.check_output(["gh", "api", route], stderr=subprocess.DEVNULL))

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

def fetch(url, method="GET", token=None):
    headers = {"Cache-Control": "no-cache"}
    if token:
        headers["Authorization"] = "Bearer " + token
    request = urllib.request.Request(url, method=method, headers=headers)
    return urllib.request.build_opener(NoRedirect).open(request, timeout=15)

def api(path, method="GET"):
    with fetch("https://api.netlify.com/api/v1" + path, method, token) as response:
        return json.load(response)

def info(host):
    with fetch("https://" + host + "/js/build-info.js") as response:
        text = response.read(32768).decode()
    result = re.search(r"window\.BUILD_INFO = (\{[\s\S]*\});\s*$", text)
    check(result is not None)
    return json.loads(result[1])

try:
    check(re.fullmatch(r"[1-9][0-9]{0,8}", pr) and re.fullmatch(r"[0-9a-f]{40}", sha))
    check(gh("user")["login"] == "krzysztofcal")
    path = "repos/" + repo + "/pulls/" + pr
    def verify_pr():
        p = gh(path)
        check(p["state"] == "open" and not p["draft"] and p["base"]["ref"] == "main"
              and p["head"]["repo"]["full_name"] == repo
              and p["head"]["ref"] == branch and p["head"]["sha"] == sha)
    verify_pr()
    files = {item["filename"] for item in gh(path + "/files?per_page=100")}
    check(files == {"AGENTS.md", "skills.md", "docs/vps-admin-operations.md", "docs/netlify-preview-agent.md"})
    token = getpass.getpass("Dedicated Netlify PAT: ")
    check(token and "\n" not in token and "\r" not in token)
    def published():
        s = api("/sites/" + site)
        check(s["id"] == site and s["account_id"] == account and s["name"] == "playkcswh"
              and s["build_settings"]["repo_path"] == repo
              and s["build_settings"]["repo_branch"] == "main" and branch != "main"
              and s["published_deploy"]["locked"] is True)
        public_id = s["published_deploy"]["id"]
        check(re.fullmatch(r"[0-9a-f]{24}", public_id))
        return public_id
    def deploy(deploy_id):
        check(re.fullmatch(r"[0-9a-f]{24}", deploy_id))
        d = api("/sites/" + site + "/deploys/" + deploy_id)
        check(d["id"] == deploy_id and d["site_id"] == site and d["review_id"] == int(pr)
              and d["branch"] == branch and d["commit_ref"] == sha and d["context"] == "deploy-preview"
              and not d.get("published_at"))
        return d
    def inactive(deploy_id):
        url = "https://" + deploy_id + suffix + "/.netlify/functions/account-delete"
        try:
            fetch(url).close()
        except urllib.error.HTTPError as e:
            check(e.code == 503 and json.load(e).get("error") == "account_deletion_unavailable")
            return
        raise ValueError()

    live = published()
    alias = "deploy-preview-" + pr + suffix
    previous = info(alias)["deployId"]
    check(previous != live and deploy(previous)["state"] == "ready")
    inactive(previous)
    verify_pr()
    check(published() == live and info(alias)["deployId"] == previous)
    query = urllib.parse.urlencode({"branch": branch, "review_id": pr, "commit_sha": sha, "draft": "true"})
    phase = "post"
    build = api("/sites/" + site + "/builds?" + query, "POST")
    build_id = build["id"]
    check(re.fullmatch(r"[0-9a-f]{24}", build_id))
    phase = "readback"
    print("Netlify build", build_id, flush=True)
    for _ in range(24):
        b = api("/builds/" + build_id)
        check(b["id"] == build_id and not b.get("error"))
        if b["done"]:
            break
        time.sleep(5)
    check(b["done"] and b["sha"] == sha)
    new = b["deploy_id"]
    check(new not in (live, previous) and deploy(new)["state"] == "ready")
    result = info(new + suffix)
    check(result["deployId"] == new and result["commitHash"] == sha and result["context"] == "deploy-preview")
    inactive(new)
    verify_pr()
    check(published() == live)
    alias_served = info(alias)
    print(json.dumps({"pr": int(pr), "sha": sha, "branch": branch, "context": "deploy-preview",
                      "publishedDeploy": live, "oldPreview": previous, "build": build_id, "newPreview": new,
                      "aliasDeploy": alias_served.get("deployId"), "aliasSha": alias_served.get("commitHash")}))
except Exception:
    print("STOP phase=" + phase + "; inspect recorded provider state before any new request.", file=sys.stderr)
    sys.exit(1)
PY
```

## 3. Reinstall the existing VPS catalog

This requires separate OWNER GO. From the same Termux session, connect to the VPS as OWNER root by the existing SSH path. Use the exact merged T002 source `ff16ae5da1fe0d6749e038ad0b16f97f494757c1`. The temporary checkout must be under a root-owned directory. These commands prepare a verified root-owned tree and call the existing installer. Its existing support files are reinstalled from that exact revision. No activation or restart is part of this operation.

```bash
(
  set -euo pipefail
  umask 077
  test "$(id -u)" = 0
  id arcade-admin >/dev/null
  test -s /home/arcade-admin/.ssh/authorized_keys
  sha=ff16ae5da1fe0d6749e038ad0b16f97f494757c1
  url=https://github.com/krzysztofcal/arcadePlatform.git
  checkout=$(mktemp -d /root/arcade-vps-admin-1385.XXXXXX)
  git -C "$checkout" init --quiet
  git -C "$checkout" fetch --quiet --depth=1 "$url" "$sha"
  test "$(git -C "$checkout" rev-parse FETCH_HEAD)" = "$sha"
  git -C "$checkout" -c core.hooksPath=/dev/null checkout --quiet --detach "$sha"
  cd "$checkout"
  sha256sum -c <<'DIGESTS'
b2b6dea8e800ec3f9f0f973ea7f00d1ba9c7f9225ea938b9177c6a295aa121d1  infra/vps/stage-vps-admin.sh
c9dbcbfd7e6af6fc5c7c6623c8934e382e4f7fc68da182ea31f4c99e7371f3d4  infra/vps/vps-admin.mjs
35c65707f5a5e95f098daacf02b24820018968b7f2842a5aef13fdaeedc4032b  infra/vps/arcade-admin.sudoers
DIGESTS
  bash infra/vps/stage-vps-admin.sh
  cmp -- infra/vps/vps-admin.mjs /usr/local/sbin/arcade-vps-admin
  cmp -- infra/vps/arcade-admin.sudoers /etc/sudoers.d/arcade-admin
)
```

Expected output includes `stage-vps-admin: OK`. Keep the checkout for install evidence. Stop on any failure and inspect installed state before another attempt. Installation does not change `vps-admin` secrets, use SSH keys in logs, activate a deletion window, or deploy WS. Subsequent window operations run through GitHub with OWNER approval. Restoration requires Stage admission OFF and all accepted deletions terminal. Restart retains its own WS Preview gate.

## 4. First operations and #1384

Once activated, the agent uses the GitHub App and dispatches `netlify-preview-config.yml` with `--ref main` and the JSON `request` input. The standing scope comprises read-only `inspect` and `verify` in T001. All current writes are sensitive. Approved low-risk write presets can be added later only with reviewed allowlisted keys and values. The rebuild route stays disabled until its separate proof and review.

Before an OWNER dispatch for `set` or `restore`, verify an exact feature-branch update rule with no bypass using OWNER administrative access. The script also checks the active rule from GitHub, but GitHub hides bypass actors from its read-only caller. Keep the branch frozen until restoration is verified. `confirmation` is the single line `<operation> <pr> <sha> <rule> <previous-or-restore-value> OWNER_VERIFIED_FREEZE_NO_BYPASS`, with `absent` for a verified missing override. `restore-1384-alias` omits the freeze suffix because it is restricted to the exact legacy alias, whose lack of an actual branch must be confirmed. Inspect and verify are read-only and require no confirmation.

For #1384 keep admission OFF. Inventory the legacy alias values before changing them. Confirm the intended restore for each value, then use the fix scoped to the exact reviewed PR and real branch `codex/1285-account-delete`. After any ambiguous result use `inspect` to read back current state before requesting another run. Separate proof is required for the marker/tracking settings because HTTP 401 verifies the endpoint flag only. A prior ON immutable deploy can retain its configuration. Close the window using #1117, keep DB admission OFF until the separate test gate, and deal explicitly with previously issued ON deploys. Do not reuse a creation proof as authorization for the deletion test.
