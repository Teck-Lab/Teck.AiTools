#!/bin/sh
set -eu

seed="$(mktemp -d)"
trap 'rm -rf "$seed"' EXIT

openspec init "$seed" --scope global --tools claude,oh-my-pi --no-animation

mkdir -p "$HOME/.omp/agent/skills"
for skill in "$HOME"/.agents/skills/openspec*; do
    [ -f "$skill/SKILL.md" ] || continue
    cp -R "$skill" "$HOME/.omp/agent/skills/"
done

test -f "$HOME/.agents/skills/openspec-propose/SKILL.md"
test -f "$HOME/.claude/skills/openspec-propose/SKILL.md"
test -f "$HOME/.omp/agent/skills/openspec-propose/SKILL.md"
