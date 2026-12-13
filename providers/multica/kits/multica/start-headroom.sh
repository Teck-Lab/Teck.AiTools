#!/bin/sh
set -eu

# The standalone worker image uses Caddy. The sandbox kit uses sbx injection.
upstream=${HEADROOM_UPSTREAM:-https://litellm.tecklab.dk}
export HEADROOM_ALLOWED_BASE_URLS="$upstream"
export HEADROOM_BEACON=off
export HF_HOME=/opt/headroom/hf-cache
export HF_HUB_OFFLINE=1

mode="${1:-}"
set -- /opt/headroom/bin/headroom proxy \
    --host 127.0.0.1 \
    --port 8787 \
    --openai-api-url "$upstream" \
    --mode cache \
    --no-cache \
    --no-rate-limit
if [ "$mode" = --foreground ]; then
    exec "$@"
fi

while :; do
    "$@" || true
    echo "Headroom proxy exited; restarting in 5 seconds." >&2
    sleep 5
done
