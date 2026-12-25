#!/usr/bin/env bash
# Android Release uses the same Temurin build on all three Linux x64 runners.
# Pin the release archive and its published checksum together, without API discovery.
set -euo pipefail
: "${RUNNER_TEMP:?}" "${GITHUB_ENV:?}" "${GITHUB_PATH:?}"
[[ $(uname -s) == Linux && $(uname -m) == x86_64 ]]

url='https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.10%2B7/OpenJDK21U-jdk_x64_linux_hotspot_21.0.10_7.tar.gz'
sha256='ea3b9bd464d6dd253e9a7accf59f7ccd2a36e4aa69640b7251e3370caef896a4'
home=$(mktemp -d "$RUNNER_TEMP/temurin-XXXXXXXX")
archive="$home/jdk.tar.gz"
trap 'rm -f -- "$archive"' EXIT

curl --fail --silent --show-error --location --proto '=https' --proto-redir '=https' \
  --connect-timeout 15 --max-time 180 --output "$archive" "$url"
printf '%s  %s\n' "$sha256" "$archive" | sha256sum --check --strict -
tar -xzf "$archive" -C "$home" --strip-components=1
"$home/bin/java" -version
printf 'JAVA_HOME=%s\n' "$home" >> "$GITHUB_ENV"
printf '%s/bin\n' "$home" >> "$GITHUB_PATH"
