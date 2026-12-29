#!/bin/sh
# Read-only, best effort. Never print commands, container names or health bodies.
set -u
cg=/sys/fs/cgroup
value() {
    if [ -r "$1" ]; then cat "$1"; else printf unknown; fi
}
sample() {
    host_swap=$(awk '/^SwapTotal:/ {print $2}' /proc/meminfo)
    swap_limit=$(value "$cg/memory.swap.max")
    swap=unknown
    if [ "$host_swap" = 0 ] || [ "$swap_limit" = 0 ]; then
        swap=disabled
    elif [ -n "$host_swap" ] && [ "$swap_limit" != unknown ]; then
        swap=configured
    fi
    events=$(awk '$1 == "oom" || $1 == "oom_kill" || $1 == "max" { printf "%s=%s ",$1,$2 }' "$cg/memory.events" 2>/dev/null)
    slot=unknown
    if flock -n -E 75 "$TECK_HEAVY_TEST_LOCK" true; then slot=free
    elif [ "$?" = 75 ]; then slot=busy; fi
    printf 'worker-resources ram_bytes=%s peak_bytes=%s limit_bytes=%s swap=%s host_swap_kib=%s swap_limit_bytes=%s swap_bytes=%s zswap=%s slot=%s %s\n' \
        "$(value "$cg/memory.current")" "$(value "$cg/memory.peak")" "$(value "$cg/memory.max")" \
        "$swap" "${host_swap:-unknown}" "$swap_limit" "$(value "$cg/memory.swap.current")" \
        "$(value /sys/module/zswap/parameters/enabled)" "$slot" "${events:-events=unknown}"

    # Docker stats reports the running child containers, excluding dockerd itself.
    if stats=$(timeout 12 docker stats --no-stream --format '{{.MemUsage}}' 2>/dev/null); then
        printf '%s\n' "$stats" | awk '
            BEGIN { unit["B"]=1; unit["KiB"]=1024; unit["MiB"]=1048576; unit["GiB"]=1073741824 }
            NF { u=$1; sub(/^[0-9.]+/,"",u); if (!(u in unit)) bad=1; total+=($1+0)*unit[u]; n++ }
            END { printf "worker-resources nested_containers=%d nested_bytes=%s\n", n, bad ? "unknown" : sprintf("%.0f",total) }'
    else
        echo 'worker-resources nested_bytes=unknown'
    fi
}

while :; do
    sample
    [ "${1:-}" != --once ] || exit 0
    sleep 60
done
