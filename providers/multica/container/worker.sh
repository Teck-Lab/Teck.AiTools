#!/bin/sh
set -eu

umask 077
. /usr/local/lib/teck-multica/storage.sh
install -m 644 /usr/local/share/teck-multica/workspaces-AGENTS.md "$HOME/multica_workspaces/AGENTS.md"

case "${MULTICA_WORKER_MODE:-worker}" in
    worker)
        # Sidecars join this container's network namespace once it exists.
        for attempt in $(seq 1 60); do
            if curl -fsS --max-time 2 http://127.0.0.1:9222/json/version >/dev/null 2>&1 &&
                curl -fsS --max-time 2 --unix-socket /run/multica-docker/docker.sock http://localhost/_ping >/dev/null 2>&1; then
                break
            fi
            if [ "$attempt" -eq 60 ]; then
                echo 'A Multica sidecar did not become ready. Check Chromium and Docker logs.' >&2
                exit 1
            fi
            sleep 2
        done
        export MULTICA_DAEMON_MAX_CONCURRENT_TASKS="${MULTICA_DAEMON_MAX_CONCURRENT_TASKS:-3}"
        export NX_PARALLEL=2
        export TECK_HEAVY_TEST_LOCK="$HOME/.local/state/teck-multica/heavy-tests.lock"
        install -d -m 700 "$(dirname "$TECK_HEAVY_TEST_LOCK")"
        export PATH="/usr/local/lib/teck-multica/build-tools:$PATH"
        set -- --runtime-name "OMP Docker"
        ;;
    leader)
        # The image defaults to the full worker. Render without its CDP endpoint.
        unset DOCKER_HOST AGENT_BROWSER_CDP AGENT_BROWSER_PIN_TAB TECK_KIND_MODE
        node /usr/local/lib/teck-multica/configure-omp.mjs
        set -- --runtime-name "OMP Leader" --max-concurrent-tasks 1
        ;;
    *)
        echo 'MULTICA_WORKER_MODE must be worker or leader.' >&2
        exit 1
        ;;
esac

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
if [ "${MULTICA_WORKER_MODE:-worker}" = worker ]; then
    /usr/local/lib/teck-multica/worker-resources.sh &
fi
exec multica daemon start --foreground --no-auto-update \
    --device-name "${MULTICA_DAEMON_DEVICE_NAME:-Multica Docker worker}" \
    --workspaces-root /home/agent/multica_workspaces "$@"
