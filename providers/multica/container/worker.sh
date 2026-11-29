#!/bin/sh
set -eu

if [ "$(id -u)" -eq 0 ]; then
    # Initialize volume roots only. Nested containers can own workspace files.
    install -d -m 700 -o agent -g agent /home/agent/.multica /home/agent/multica_workspaces /home/agent/.omp/agent/sessions
    install -d -m 700 -o agent -g agent /run/multica-worker
    for secret in multica_pat litellm_key hindsight_token; do
        if [ ! -s "/run/secrets/$secret" ]; then
            echo "Missing Multica worker secret: $secret" >&2
            exit 1
        fi
        install -m 400 -o agent -g agent "/run/secrets/$secret" "/run/multica-worker/$secret"
    done
    exec setpriv --reuid agent --regid agent --init-groups --no-new-privs /bin/sh "$0"
fi

umask 077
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

: "${MULTICA_SERVER_URL:?Set the Multica server URL}"
multica config set app_url "${MULTICA_APP_URL:-$MULTICA_SERVER_URL}"
multica config set server_url "$MULTICA_SERVER_URL"
if ! multica auth status 2>/dev/null | grep -q 'User: '; then
    multica login --token < /run/multica-worker/multica_pat
fi
if [ -n "${MULTICA_WORKER_WORKSPACE:-}" ]; then
    multica workspace switch "$MULTICA_WORKER_WORKSPACE"
fi

export LITELLM_API_KEY="$(cat /run/multica-worker/litellm_key)"
export HINDSIGHT_API_TOKEN="$(cat /run/multica-worker/hindsight_token)"

if [ -r "${AGENT_OFFICE_CONFIG:-/home/agent/.config/agent-office/producer.json}" ]; then
    node /home/agent/.local/share/agent-office/omp/resources.mjs &
fi
exec multica daemon start --foreground --no-auto-update \
    --device-name "${MULTICA_DAEMON_DEVICE_NAME:-Multica Docker worker}" \
    --runtime-name "OMP Docker" \
    --workspaces-root /home/agent/multica_workspaces
