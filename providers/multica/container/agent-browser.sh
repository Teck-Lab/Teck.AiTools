#!/bin/sh
# The Chromium sidecar owns its launch options and certificate trust.
unset AGENT_BROWSER_CA_CERT AGENT_BROWSER_ARGS AGENT_BROWSER_EXECUTABLE_PATH

# Give Multica jobs separate CLI sessions by default. Skills can still select
# a different session explicitly, for example for an isolated child worktree.
if [ -z "${AGENT_BROWSER_SESSION:-}" ] && [ -n "${MULTICA_TASK_ID:-}" ]; then
    export AGENT_BROWSER_SESSION="multica-$MULTICA_TASK_ID"
fi
exec /usr/local/lib/teck-multica/agent-browser "$@"
