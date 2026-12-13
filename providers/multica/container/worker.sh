#!/bin/sh
set -eu

# Managed Coolify Compose injects the application's .env into every service.
if [ -n "${MULTICA_WORKER_PAT+x}${MULTICA_WORKER_LITELLM_API_KEY+x}${MULTICA_WORKER_HINDSIGHT_API_TOKEN+x}" ]; then
    echo 'Use Raw Compose on the separate Multica Worker application. Credentials belong only in the proxy.' >&2
    exit 1
fi

if [ "$(id -u)" -eq 0 ]; then
    # Initialize volume roots only. Nested containers can own workspace files.
    install -d -m 700 -o agent -g agent /home/agent/.multica /home/agent/multica_workspaces /home/agent/.omp/agent/sessions
    # Refuse an old Compose definition that still mounts credentials here.
    for secret in multica_pat litellm_key hindsight_token; do
        if [ -e "/run/secrets/$secret" ]; then
            echo 'Use the separate Multica Worker application with proxy-only secret mounts.' >&2
            exit 1
        fi
    done
    exec setpriv --reuid agent --regid agent --init-groups --no-new-privs /bin/sh "$0"
fi

umask 077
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
