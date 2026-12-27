#!/bin/sh
set -eu

seed="$(mktemp -d)"
trap 'rm -rf "$seed"' EXIT

# Both providers use the same pinned CLI. Configure only its workflow selection.
openspec config set workflows '["propose","explore","new","continue","apply","update","ff","sync","archive","bulk-archive","verify","onboard"]'
openspec config set profile custom
openspec init "$seed" --scope global --tools claude,oh-my-pi --no-animation

mkdir -p "$HOME/.omp/agent/skills"
for skill in "$HOME"/.agents/skills/openspec*; do
    [ -f "$skill/SKILL.md" ] || continue
    dest="$HOME/.omp/agent/skills/${skill##*/}"
    mkdir -p "$dest"
    cp -R "$skill/." "$dest/"
done

for root in .agents/skills .claude/skills .omp/agent/skills; do
    for name in openspec openspec-propose openspec-explore openspec-new-change \
        openspec-continue-change openspec-apply-change openspec-update-change \
        openspec-ff-change openspec-sync-specs openspec-archive-change \
        openspec-bulk-archive-change openspec-verify-change openspec-onboard; do
        test -s "$HOME/$root/$name/SKILL.md" || {
            echo "Missing OpenSpec skill $root/$name" >&2
            exit 1
        }
    done
done
