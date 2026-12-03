#!/usr/bin/env bash
# Triggers a Dokploy deploy, waits for it to finish, then checks the public URL.
# Usage: dokploy-deploy.sh <application|compose> <id> <health-url>
# Env: DOKPLOY_URL, DOKPLOY_API_KEY, GITHUB_SHA
set -euo pipefail
kind="$1" id="$2" health="$3"
title="ci ${GITHUB_SHA:0:7} ${GITHUB_RUN_ID:-local}-${GITHUB_RUN_ATTEMPT:-1}"

api() {
  curl -sS --fail-with-body --max-time 60 -H "x-api-key: ${DOKPLOY_API_KEY}" \
    -H "Content-Type: application/json" "$@"
}

api -X POST "${DOKPLOY_URL}/api/${kind}.deploy" \
  -d "$(jq -cn --arg k "${kind}Id" --arg id "$id" --arg t "$title" '{($k): $id, title: $t}')" -o /dev/stderr

# Follow the deployment created by this run (matched by title), not the service's previous status.
status=""
for _ in $(seq 1 120); do
  sleep 10
  status="$(api "${DOKPLOY_URL}/api/${kind}.one?${kind}Id=${id}" |
    jq -r --arg t "$title" '[.deployments[] | select(.title == $t)][0].status // "queued"')" || continue
  echo "${kind} ${id}: ${status}"
  [[ "$status" =~ ^(done|error|cancelled)$ ]] && break
done
[[ "$status" == "done" ]] || { echo "::error::${kind} deploy ended as '${status}'"; exit 1; }

curl -sS --fail --retry 30 --retry-delay 10 --retry-all-errors --max-time 20 -o /dev/null "$health"
echo "healthy: $health"
