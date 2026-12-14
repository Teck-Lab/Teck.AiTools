#!/bin/sh
set -eu

# Managed Coolify Compose injects the application's .env into every service.
if [ -n "${MULTICA_WORKER_PAT+x}${MULTICA_WORKER_LITELLM_API_KEY+x}${MULTICA_WORKER_HINDSIGHT_API_TOKEN+x}" ]; then
    echo 'Use Raw Compose on the separate Multica Worker application. Credentials belong only in the proxy.' >&2
    exit 1
fi
for secret in multica_pat litellm_key hindsight_token; do
    if [ -e "/run/secrets/$secret" ]; then
        echo 'Use the separate Multica Worker application with proxy-only secret mounts.' >&2
        exit 1
    fi
done

if [ ! -c /dev/fuse ]; then
    echo 'Multica Worker requires /dev/fuse for ovnfs. Check the host and worker Compose device mapping.' >&2
    exit 1
fi

# Initialize volume roots only. Nested containers can own workspace files.
install -d -m 700 -o agent -g agent /home/agent/.multica /home/agent/multica_workspaces /home/agent/.omp/agent/sessions

# Only the startup mount needs the setuid fusermount3 helper. Keep the mount
# alive across idle periods because OMP cannot remount after the privilege drop.
setpriv --reuid agent --regid agent --init-groups --reset-env \
    env OVNFS_IDLE_EXIT=0 /usr/local/bin/ovnfs start
exec setpriv --reuid agent --regid agent --init-groups --bounding-set=-all --no-new-privs \
    tini -g -- "$@"
