#!/bin/sh
# Use only for a GitHub squash landing whose full SHA was read from the assigned MCP.
set -eu
if [ "$#" -ne 2 ] || ! printf '%s' "$2" | grep -Eq '^[0-9a-f]{40}$' || [ "${#2}" -ne 40 ]; then
    echo 'Usage: verify-github-landing <checkout> <full-lowercase-commit-sha>' >&2
    exit 2
fi
GNUPGHOME=$(mktemp -d /tmp/teck-signature.XXXXXXXX)
export GNUPGHOME
trap 'rm -rf -- "$GNUPGHOME"' EXIT
gpg --no-options --batch --quiet --import /usr/local/share/teck-multica/web-flow.asc
status=$(git --no-replace-objects -C "$1" -c gpg.openpgp.program=/usr/bin/gpg verify-commit --raw "$2" 2>&1) || {
    echo 'Cannot verify landing. Check the fetched commit and its signer.' >&2
    exit 1
}
signer=968479A1AFF927E37D1A566BB5690EEEBB952194
printf '%s\n' "$status" | grep -Fq "[GNUPG:] VALIDSIG $signer " || {
    echo 'Expected the pinned GitHub web-flow signing key.' >&2
    exit 1
}
printf 'Verified GitHub web-flow signature on %s with %s\n' "$2" "$signer"
