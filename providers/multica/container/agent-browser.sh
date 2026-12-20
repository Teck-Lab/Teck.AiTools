#!/bin/sh
# Only a local launch accepts the sandbox's Chromium flags and CA bundle.
if [ -n "${AGENT_BROWSER_CDP:-}" ]; then
    unset AGENT_BROWSER_CA_CERT AGENT_BROWSER_ARGS AGENT_BROWSER_EXECUTABLE_PATH
fi

# The daemon starts before the task ID exists. Select the tab at invocation time.
if [ -n "${MULTICA_TASK_ID:-}" ]; then
    export AGENT_BROWSER_SESSION="${AGENT_BROWSER_SESSION:-multica-$MULTICA_TASK_ID}"
    export AGENT_BROWSER_PIN_TAB=1
fi
exec /usr/local/lib/teck-multica/agent-browser "$@"
