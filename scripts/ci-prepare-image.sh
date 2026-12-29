#!/usr/bin/env bash
# GitHub-hosted Linux runners only. Keep the two registries on the same manifest.
set -euo pipefail

case "${1:-}" in
  ws)
    # The Dockerfile is the single source of the WS Node pin.
    image=$(sed -n 's|^FROM ${WS_NODE_REGISTRY}/library/\(node:[^@ ]*@sha256:[0-9a-f]\{64\}\)$|\1|p' ws-server/Dockerfile)
    [[ -n "$image" && "$image" != *$'\n'* ]] || { echo "Expected one pinned WS Node image" >&2; exit 1; }
    ;;
  chips_retention_test|reset_contract)
    image='postgres:16-alpine@sha256:32d89e53fae4fdd5b1dfc4d5b3bab30ddc63bc11828467ac89f80e4fcb9ae585'
    ;;
  *) echo "Unknown CI image target" >&2; exit 2 ;;
esac

registry=public.ecr.aws/docker
if ! timeout -k 10s 120s docker pull "$registry/library/$image"; then
  echo "::warning::ECR Public pull failed. Trying the same digest on Docker Hub."
  registry=docker.io
  timeout -k 10s 120s docker pull "$registry/library/$image"
fi

if [[ "$1" == ws ]]; then
  echo "WS_NODE_REGISTRY=$registry" >> "$GITHUB_ENV"
  exit 0
fi

# GitHub starts jobs.services before checkout, too early for a fallback pull.
port=5432
if [[ "$1" == chips_retention_test ]]; then port=5433; fi
container=$(docker create --pull=never -p "127.0.0.1:$port:5432" \
  -e POSTGRES_PASSWORD=contractpass -e "POSTGRES_DB=$1" \
  --health-cmd "pg_isready -h 127.0.0.1 -U postgres -d $1" \
  --health-interval 5s --health-timeout 5s --health-retries 10 \
  "$registry/library/$image")
# Register cleanup before startup so failed health checks also release the volume.
echo "container_id=$container" >> "$GITHUB_OUTPUT"
docker start "$container"
for ((i=0; i<60; i++)); do
  case "$(docker inspect --format '{{.State.Status}}/{{.State.Health.Status}}' "$container")" in
    running/healthy) exit 0 ;;
    running/starting) sleep 2 ;;
    *) break ;;
  esac
done
echo "PostgreSQL failed its startup check" >&2
docker logs --tail 40 "$container" >&2
exit 1
