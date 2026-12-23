# Reproduce the Firebase session check

Run manually in a short, private checkout on Linux x86-64 as an unprivileged user.
Requires Node 22, PostgreSQL 17 binaries under `/usr/lib/postgresql/17/bin`,
GNU tar with xz support, and the locked Android npm dependencies in
`mobile/poker/node_modules`. Use a filesystem that supports Unix sockets.
No shared PostgreSQL server or live Firebase configuration is used.
The local Auth server must be able to read public Google and Firebase OIDC metadata.

In a clean checkout, prepare the ignored lab directory once. The script checks
the [release archive](https://github.com/supabase/auth/releases/tag/v2.200.0)
digest before extraction. No existing app package or lockfile needs editing.

```sh
set -eu
umask 077
node scripts/ops/agent-workdir-preflight.mjs --check
mkdir -p .local
mkdir .local/fb-spike
(
  cd .local/fb-spike
  printf '%s\n' '{"name":"fb-spike-local","private":true}' > package.json
  curl -fsSL --proto '=https' --proto-redir '=https' --max-time 45 --max-filesize 12000000 \
    https://github.com/supabase/auth/releases/download/v2.200.0/auth-v2.200.0-amd64.tar.xz -o auth.tar.xz
  NODE_OPTIONS=--max-old-space-size=320 timeout -k 8s 150s nice -n 10 npm install \
    --ignore-scripts --no-audit --no-fund --save-exact --maxsockets=4 \
    firebase-tools@16.0.1 jsonwebtoken@9.0.3
)
```

Run from the root, without application credentials.

```sh
env -i PATH="$PATH" timeout -k 25s 100s nice -n 10 node --max-old-space-size=192 \
  scripts/qa/facebook-firebase-spike.mjs --local-only
```

A successful reproduction prints `BLOCKED`. A changed result or setup failure
requires investigation. Each run uses a private socket, a fresh DB and loopback
HTTP listeners. Normal completion removes only the directory allocated for that run.
The [Firebase emulator](https://firebase.google.com/docs/emulator-suite/connect_auth)
accepts synthetic ID tokens and cannot validate an opaque Facebook access token.
Do not submit real accounts, tokens, emails or credentials to this lab.

See [observations](research.md) and [remaining phone checks](contracts/native-session.md).
The separate Stage password control is deliberately outside this script.
