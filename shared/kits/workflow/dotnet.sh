#!/bin/bash
# Agent-local launcher. Leave the SDK host and its absolute path intact.
set -eu
sdk=/usr/share/dotnet/dotnet
verb=${1:-}
case "$verb" in
    build|restore|publish|pack|clean|msbuild)
        shift
        # A caller requesting one node still gets one.
        nodes=2
        args=()
        for arg in "$@"; do
            case "${arg,,}" in
                -m:1|/m:1|-maxcpucount:1|/maxcpucount:1) nodes=1 ;;
                -m|/m|-m:[0-9]*|/m:[0-9]*|-maxcpucount|/maxcpucount|-maxcpucount:[0-9]*|/maxcpucount:[0-9]*) ;;
                *) args+=("$arg") ;;
            esac
        done
        exec "$sdk" "$verb" "-m:$nodes" "${args[@]}"
        ;;
    run|test|*.dll) ;;
    *) exec "$sdk" "$@" ;;
esac

# Nx invokes dotnet test from the project directory. Coverage invokes
# dotnet run --project from the repo root. Both share one slot across worktrees.
heavy=false
case "${NX_TASK_TARGET_TARGET:-}" in
    test:integration|test:e2e|test:kubernetes) heavy=true ;;
esac
build=true
for arg in "$PWD" "$@"; do
    case "$arg" in
        --) break ;;
        --no-build) build=false ;;
        */tests/integration/*|tests/integration/*|*/tests/e2e/*|tests/e2e/*|*.IntegrationTests.csproj|*.E2ETests.csproj|*.IntegrationTests.dll|*.E2ETests.dll) heavy=true ;;
        *.sln|*.slnx) [[ $verb != test ]] || heavy=true ;;
    esac
done
# run forwards -m to the application. Scope the processor count to the SDK
# and restore the caller's setting for the app or test host via --environment.
if "$build" && [[ $verb == run || $verb == test ]]; then
    shift
    original=${DOTNET_PROCESSOR_COUNT:-}
    export DOTNET_PROCESSOR_COUNT=2
    set -- "$verb" -e "DOTNET_PROCESSOR_COUNT=$original" "$@"
fi

# Coverage and browser orchestration can already hold the same worker slot.
if [[ -n ${TECK_HEAVY_TEST_LOCK:-} ]]; then
    if "$heavy" && [[ ${TECK_HEAVY_TEST_HELD:-} != 1 ]]; then
        export TECK_HEAVY_TEST_HELD=1
        echo 'Waiting for the shared worker test slot (up to 60 minutes).' >&2
        # Keep the descriptor out of persistent build servers and test children.
        exec flock --close --wait 3600 "$TECK_HEAVY_TEST_LOCK" sh -c \
            'echo "Worker test slot acquired." >&2; exec "$@"' sh "$sdk" "$@"
    fi
    exec "$sdk" "$@"
fi

# Local Orca VMs own an independent lock.
if "$heavy" && [[ -z ${TECK_ORCA_HEAVY_TEST:-} ]]; then
    export TECK_ORCA_HEAVY_TEST=1
    exec flock --close /home/agent/.local/state/teck-orca/heavy-tests.lock "$sdk" "$@"
fi
exec "$sdk" "$@"
