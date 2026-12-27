#!/bin/sh
set -eu

if [ -n "${MULTICA_PREVIEW_TUNNEL_TOKEN+x}${TUNNEL_TOKEN+x}" ]; then
    echo 'Only the preview connector may receive its token. Use Raw Compose.' >&2
    exit 1
fi

# Managed Coolify Compose injects the application's .env into every service.
if [ -n "${MULTICA_WORKER_PAT+x}${MULTICA_WORKER_LITELLM_API_KEY+x}${MULTICA_WORKER_HINDSIGHT_API_TOKEN+x}${MULTICA_WORKER_DHI_USERNAME+x}${MULTICA_WORKER_DHI_TOKEN+x}" ]; then
    echo 'Use Raw Compose on the separate Multica Worker application. Credentials belong only in the proxy.' >&2
    exit 1
fi
for secret in multica_pat litellm_key hindsight_token dhi_username dhi_token; do
    if [ -e "/run/secrets/$secret" ]; then
        echo 'Use the separate Multica Worker application with proxy-only secret mounts.' >&2
        exit 1
    fi
done

# Initialize volume roots only. Nested containers can own workspace files.
install -d -m 700 -o agent -g agent /home/agent/.multica /home/agent/multica_workspaces /home/agent/.omp/agent/sessions

exec setpriv --reuid agent --regid agent --init-groups --bounding-set=-all --no-new-privs \
    tini -g -- "$@"
