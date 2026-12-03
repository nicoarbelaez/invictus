#!/usr/bin/env bash
# Triggers a Dokploy deploy, waits for it to finish, then checks the public URL.
# Usage: dokploy-deploy.sh <application|compose> <id> <health-url>
# Env: DOKPLOY_URL, DOKPLOY_API_KEY
set -euo pipefail
kind="$1" id="$2" health="$3"

api() {
  curl -sS --fail-with-body --max-time 60 -H "x-api-key: ${DOKPLOY_API_KEY}" \
    -H "Content-Type: application/json" "$@"
}
service() { api "${DOKPLOY_URL}/api/${kind}.one?${kind}Id=${id}"; }

# Dokploy overwrites custom titles, so the new deployment is the one whose id did not exist before.
before="$(service | jq -c '[.deployments[].deploymentId]')"

api -X POST "${DOKPLOY_URL}/api/${kind}.deploy" \
  -d "$(jq -cn --arg k "${kind}Id" --arg id "$id" '{($k): $id}')" -o /dev/stderr

status=""
for _ in $(seq 1 150); do
  sleep 10
  status="$(service | jq -r --argjson b "$before" \
    '[.deployments[] | select(.deploymentId as $d | $b | index($d) | not)][0].status // "queued"')" || continue
  echo "${kind} ${id}: ${status}"
  [[ "$status" =~ ^(done|error|cancelled)$ ]] && break
done
[[ "$status" == "done" ]] || { echo "::error::${kind} deploy ended as '${status}'"; exit 1; }

curl -sS --fail --retry 30 --retry-delay 10 --retry-all-errors --max-time 20 -o /dev/null "$health"
echo "healthy: $health"
