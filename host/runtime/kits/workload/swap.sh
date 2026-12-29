#!/bin/sh
# sbx 0.57 denies access to the ZRAM block device. Its ext4 data disk
# supports a regular swap file with the guest kernel's compressed cache.
set -eu
umask 077
export PATH=/usr/sbin:/usr/bin:/sbin:/bin
disk=/var/lib/docker
dir=$disk/teck-orca-swap
file=$dir/swap
zswap=/sys/module/zswap/parameters/enabled
fail() { echo "Orca swap: $*" >&2; exit 1; }

# The recipe opts in once on creation. A boot without that record is a no-op.
if [ "${1:-}" != --enable ] && [ ! -f "$file" ]; then exit 0; fi
[ "$(findmnt -rn -M "$disk" -o FSTYPE)" = ext4 ] || fail "expected an ext4 Docker data disk"
[ -w "$zswap" ] || fail "guest kernel lacks writable Zswap support"
[ ! -L "$dir" ] || fail "unexpected directory link"
mkdir -p "$dir"
[ "$(stat -c %u:%a "$dir")" = 0:700 ] || fail "expected a private root directory"
exec 9<"$dir"
flock -x 9

if [ ! -e "$file" ]; then
    # Leave room for nested Docker builds. Never format an existing file.
    [ "$(df -Pk "$disk" | awk 'NR==2 {print $4}')" -ge 8388608 ] || fail "need 8 GiB free before reserving 4 GiB"
    tmp=$(mktemp "$dir/new.XXXXXXXX")
    trap 'rm -f "$tmp"' EXIT
    fallocate -l 4G "$tmp"
    mkswap "$tmp" >/dev/null
    mv -T "$tmp" "$file"
    trap - EXIT
fi
[ -f "$file" ] && [ ! -L "$file" ] && [ "$(stat -c %u:%a:%h:%s "$file")" = 0:600:1:4294967296 ] || fail "unexpected swap file"
if [ "$(cat "$zswap")" != Y ]; then echo Y > "$zswap"; fi
active() { awk -v file="$file" '$1 == file && $3 > 0 {ok=1} END {exit !ok}' /proc/swaps; }
active || swapon "$file"
active && [ "$(cat "$zswap")" = Y ] || fail "activation could not be verified"
echo "Orca swap active (4 GiB, Zswap enabled)"
