#!/usr/bin/env bash
set -Eeuo pipefail

# Installs only the VPS admin helper, the arcade-admin account and its sudoers contract (#1159 root on demand).
# Runs as root on an existing host instead of the full bootstrap. It adds no SSH key (a separate owner step), never
# restarts services and runs no mutating admin operation: the only verification is the read-only status operation.
if [[ "$EUID" -ne 0 ]]; then
  echo "stage-vps-admin must run as root" >&2
  exit 1
fi

REPO_ROOT="${ARCADEPLATFORM_REPO_ROOT:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)}"
HELPER_SRC="$REPO_ROOT/infra/vps/vps-admin.mjs"
HELPER_DEST="/usr/local/sbin/arcade-vps-admin"
SUDOERS_SRC="$REPO_ROOT/infra/vps/arcade-admin.sudoers"
SUDOERS_DEST="/etc/sudoers.d/arcade-admin"

# Root must never execute or stage source controlled by an agent account.
# Inspect every ancestor and every source inode, before any account/file change.
/usr/bin/python3 -I -B - "$REPO_ROOT" "${BASH_SOURCE[0]}" <<'PY_TRUST'
import os, pathlib, stat, sys
root = pathlib.Path(sys.argv[1])
script = pathlib.Path(os.path.abspath(sys.argv[2]))
try:
    if not root.is_absolute() or root != root.resolve() or script != script.resolve():
        raise ValueError()
    sources = [root, *root.parents, script, *script.parents, root/'infra', root/'infra/vps',
               root/'infra/vps/ws-server-preview.service.d', root/'.github', root/'.github/workflows',
               root/'.github/workflows/vps-admin-operation.yml']
    sources += [root/'infra/vps'/name for name in (
        'poker-production.py', 'ws-production-auth0.py', 'www-ws-read.py', 'www-ws-read-owner.pub',
        'vps-admin.mjs', 'vps-admin-approval.mjs', 'arcade-admin.sudoers', 'github-app-token.py',
        'ws-preview-isolation.py', 'prepare-ws-preview-v3.py', 'ws-preview-owner.pub', 'ws-preview-agent.pub',
        'codex-bwrap-apparmor.py', 'bwrap-userns-restrict',
        'ws-server-preview.service.d/99-preview-isolation.conf')]
    for file in sources:
        info = file.lstat()
        if (stat.S_ISLNK(info.st_mode) or (info.st_uid, info.st_gid) != (0, 0)
                or info.st_mode & 0o022 or not (stat.S_ISREG(info.st_mode) or stat.S_ISDIR(info.st_mode))):
            raise ValueError()
    # Stage the new catalog contract together; this does not install/update/execute the signer itself.
    op = 'github-app-token-update'
    for rel, marker in [
        ('infra/vps/vps-admin.mjs', '"' + op + '": installGithubAppToken,'),
        ('infra/vps/vps-admin-approval.mjs', '"' + op + '": {'),
        ('infra/vps/arcade-admin.sudoers', '/usr/local/sbin/arcade-vps-admin ' + op + ' *'),
        ('.github/workflows/vps-admin-operation.yml', '          - ' + op + '\n')]:
        if (root/rel).read_text().count(marker) != 1:
            raise ValueError()
    for op in ('www-ws-read-prepare', 'www-ws-read-key-sync', 'google-cloud-cli-install',
               'ws-preview-agent-key-install', 'ws-preview-agent-key-revoke', 'poker-production-pause', 'poker-production-resume-two', 'ws-production-auth0-deletion'):
        for rel, marker in [
            ('infra/vps/vps-admin-approval.mjs', '"' + op + '": {'),
            ('infra/vps/arcade-admin.sudoers', '/usr/local/sbin/arcade-vps-admin ' + op + ' *'),
            ('.github/workflows/vps-admin-operation.yml', '          - ' + op + '\n')]:
            if (root/rel).read_text().count(marker) != 1:
                raise ValueError()
    helper = (root/'infra/vps/vps-admin.mjs').read_text()
    if helper.count('"google-cloud-cli-install": installGoogleCloudCli,') != 1:
        raise ValueError()
    if helper.count('`www-ws-read-${action}`') != 1 or helper.count('["prepare", "key-sync"].map((action)') != 1:
        raise ValueError()
    if any(helper.count(f'"{op}":') != 1 for op in ('ws-preview-agent-key-install', 'ws-preview-agent-key-revoke', 'poker-production-pause', 'poker-production-resume-two', 'ws-production-auth0-deletion')):
        raise ValueError()
except (OSError, ValueError):
    sys.exit('untrusted_staging_source: use an OWNER-controlled root-owned reviewed checkout')
PY_TRUST

for required in "$HELPER_SRC" "$SUDOERS_SRC" /usr/bin/node /usr/bin/logger; do
  if [[ ! -e "$required" || -L "$required" ]]; then
    echo "refusing staging: missing or symlinked prerequisite: $required" >&2
    exit 1
  fi
done
# Distribution-managed Python/psql may be root-owned symlinks; validate their resolved files too.
for binary in /usr/bin/python3 /usr/bin/psql /usr/bin/systemctl /usr/bin/flock; do
  [[ -f "$binary" && -x "$binary" && "$(stat -c %U "$binary")" == root && "$(stat -Lc %U "$binary")" == root ]] || exit 1
  (( (8#$(stat -Lc %a "$binary") & 8#022) == 0 )) || exit 1
done
[[ -d /sys/fs/cgroup/system.slice && ! -L /sys/fs/cgroup/system.slice && -f /sys/fs/cgroup/cgroup.controllers && ! -L /sys/fs/cgroup/cgroup.controllers ]] || exit 1
if ! visudo -cf "$SUDOERS_SRC"; then
  echo "refusing staging: invalid arcade admin sudoers contract in repository" >&2
  exit 1
fi

# Catalog support only: stage the pinned profile as inert data, never under /etc/apparmor.d.
# This staging must use an OWNER-controlled trusted checkout of reviewed merged main.
[[ -f "$REPO_ROOT/infra/vps/bwrap-userns-restrict" && ! -L "$REPO_ROOT/infra/vps/bwrap-userns-restrict" ]] || exit 1
[[ "$(sha256sum "$REPO_ROOT/infra/vps/bwrap-userns-restrict" | cut -d ' ' -f 1)" == "11d39094f044f0cda0febb3ad517b830301da6b2ce929664af09ee9e4dd264f9" ]] || exit 1

# The admin account must not share a group with the agent account copilot.
getent group arcade-admin >/dev/null || groupadd --system arcade-admin
id arcade-admin >/dev/null 2>&1 || useradd --system --create-home --home-dir /home/arcade-admin --shell /bin/bash --gid arcade-admin arcade-admin
refuse() { echo "refusing staging: $*" >&2; exit 1; }
# Succeeds only if "sudo -l -U arcade-admin" exits 0, has exactly one "may run" section, and every entry in it is
# "(root) NOPASSWD:" with commands that are each "/usr/local/sbin/arcade-vps-admin <operation> *". Anything else,
# including an unreadable or unknown format, fails.
verify_admin_sudo() {
  local listing line item section=0 items=0
  local -a parts
  listing="$(sudo -n -l -U arcade-admin)" || return 1
  while IFS= read -r line; do
    if [[ "$line" == "User arcade-admin may run the following commands on "* ]]; then
      (( section == 0 )) || return 1
      section=1
      continue
    fi
    (( section == 1 )) || continue
    [[ -n "${line//[[:space:]]/}" ]] || continue
    [[ "$line" =~ ^[[:space:]]+[^[:space:]] ]] || return 1
    line="${line#"${line%%[![:space:]]*}"}"
    if [[ "$line" == "("* ]]; then
      [[ "$line" == "(root) NOPASSWD: "* ]] || return 1
      line="${line#"(root) NOPASSWD: "}"
    fi
    IFS=',' read -ra parts <<<"$line"
    for item in "${parts[@]}"; do
      item="${item#"${item%%[![:space:]]*}"}"
      item="${item%"${item##*[![:space:]]}"}"
      [[ -n "$item" ]] || continue
      [[ "$item" =~ ^/usr/local/sbin/arcade-vps-admin\ [a-z0-9-]+\ \*$ ]] || return 1
      items=$((items + 1))
    done
  done <<<"$listing"
  (( section == 1 && items > 0 ))
}
if id -nG copilot | tr ' ' '\n' | grep -qx arcade-admin; then refuse "copilot is a member of arcade-admin"; fi
# An already existing account must be exactly the reviewed one; it is never repaired silently.
(( "$(id -u arcade-admin)" < 1000 )) || refuse "arcade-admin is not a system account"
[[ "$(id -nG arcade-admin)" == "arcade-admin" ]] || refuse "arcade-admin must belong only to its own group"
[[ -z "$(getent group arcade-admin | cut -d: -f4)" ]] || refuse "group arcade-admin must have no other members"
[[ "$(getent passwd arcade-admin | cut -d: -f6-7)" == "/home/arcade-admin:/bin/bash" ]] || refuse "unexpected arcade-admin home or shell"
for entry in /home/arcade-admin /home/arcade-admin/.ssh /home/arcade-admin/.ssh/authorized_keys; do
  [[ -e "$entry" ]] || continue
  [[ ! -L "$entry" && "$(stat -c %U:%G "$entry")" == "arcade-admin:arcade-admin" ]] || refuse "$entry must be owned by arcade-admin and not a symlink"
  (( (8#$(stat -c %a "$entry") & 8#022) == 0 )) || refuse "$entry must not be group or other writable"
done
install -d -o arcade-admin -g arcade-admin -m 0700 /home/arcade-admin/.ssh

# Fixed catalog dependencies only; installation does not provision Preview or activate the GitHub signer.
for directory in /usr/local/libexec /usr/local/libexec/arcade-vps-admin /var/lib/arcade-admin; do
  if [[ -e "$directory" || -L "$directory" ]]; then
    [[ -d "$directory" && ! -L "$directory" && "$(stat -c %U:%G "$directory")" == root:root ]] || exit 1
    (( (8#$(stat -c %a "$directory") & 8#022) == 0 )) || exit 1
  fi
done
install -d -o root -g root -m 0755 /usr/local/libexec/arcade-vps-admin
install -d -o root -g root -m 0700 /var/lib/arcade-admin
for asset in www-ws-read.py www-ws-read-owner.pub poker-production.py ws-production-auth0.py github-app-token.py ws-preview-isolation.py prepare-ws-preview-v3.py ws-preview-owner.pub ws-preview-agent.pub codex-bwrap-apparmor.py bwrap-userns-restrict; do
  test -f "$REPO_ROOT/infra/vps/$asset" && test ! -L "$REPO_ROOT/infra/vps/$asset" || exit 1
  install -o root -g root -m 0644 "$REPO_ROOT/infra/vps/$asset" "/usr/local/libexec/arcade-vps-admin/$asset"
  cmp -- "$REPO_ROOT/infra/vps/$asset" "/usr/local/libexec/arcade-vps-admin/$asset"
done
install -d -o root -g root -m 0755 /usr/local/libexec/arcade-vps-admin/ws-server-preview.service.d
install -o root -g root -m 0644 "$REPO_ROOT/infra/vps/ws-server-preview.service.d/99-preview-isolation.conf" /usr/local/libexec/arcade-vps-admin/ws-server-preview.service.d/99-preview-isolation.conf

install -D -o root -g root -m 0755 "$HELPER_SRC" "$HELPER_DEST"
install -o root -g root -m 0440 "$SUDOERS_SRC" "$SUDOERS_DEST"
visudo -c
# The account's only sudo rights are the helper operations.
verify_admin_sudo || refuse "sudo -l -U arcade-admin failed, is unrecognized or lists more than the helper operations"

STATUS="$(sudo -u arcade-admin sudo -n "$HELPER_DEST" ledger-dispatchers-status 1 || true)"
if [[ "$STATUS" != "ADMIN_OK ledger-dispatchers-status "* ]]; then
  echo "stage-vps-admin: status verification failed: '$STATUS'" >&2
  exit 1
fi
if sudo -u copilot sudo -n -l "$HELPER_DEST" ledger-dispatchers-status 1 >/dev/null 2>&1; then
  echo "stage-vps-admin: copilot can run the admin helper" >&2
  exit 1
fi
echo "stage-vps-admin: OK ($STATUS)"
