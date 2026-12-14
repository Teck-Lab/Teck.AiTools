#!/bin/sh
set -eu

umask 077
. /usr/local/lib/teck-multica/storage.sh
install -m 644 /usr/local/share/teck-multica/workspaces-AGENTS.md "$HOME/multica_workspaces/AGENTS.md"
# Sidecars join this container's network namespace once it exists.
for attempt in $(seq 1 60); do
    if curl -fsS --max-time 2 http://127.0.0.1:8787/readyz >/dev/null 2>&1 &&
        curl -fsS --max-time 2 http://127.0.0.1:8787/debug/warmup 2>/dev/null | jq -e '.kompress.status == "loaded"' >/dev/null &&
        curl -fsS --max-time 2 http://127.0.0.1:9222/json/version >/dev/null 2>&1 &&
        curl -fsS --max-time 2 --unix-socket /run/multica-docker/docker.sock http://localhost/_ping >/dev/null 2>&1; then
        break
    fi
    if [ "$attempt" -eq 60 ]; then
        echo 'A Multica sidecar did not become ready. Check Headroom, Chromium and Docker logs.' >&2
        exit 1
    fi
    sleep 2
done

multica config set app_url "${MULTICA_APP_URL:?Set the public Multica app URL}"
multica config set server_url "${MULTICA_SERVER_URL:?Set the internal Multica proxy URL}"
# Replace any previous login in the persistent profile. Only the sidecar knows the PAT.
multica login --token=mul_worker_proxy
if [ -n "${MULTICA_WORKER_WORKSPACE:-}" ]; then
    multica workspace switch "$MULTICA_WORKER_WORKSPACE"
fi

export LITELLM_API_KEY=proxy-managed
export HINDSIGHT_API_TOKEN=proxy-managed

if [ -r "${AGENT_OFFICE_CONFIG:-/home/agent/.config/agent-office/producer.json}" ]; then
    node /home/agent/.local/share/agent-office/omp/resources.mjs &
fi
exec multica daemon start --foreground --no-auto-update \
    --device-name "${MULTICA_DAEMON_DEVICE_NAME:-Multica Docker worker}" \
    --runtime-name "OMP Docker" \
    --workspaces-root /home/agent/multica_workspaces
