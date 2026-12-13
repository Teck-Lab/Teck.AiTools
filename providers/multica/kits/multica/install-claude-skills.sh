#!/bin/sh
set -eu

install -d -m 700 "$HOME/.claude/skills"
for skill in ui-sdk ui-ux-pro-max unslop diagram-design multica-openspec i-have-adhd \
    csharp-wolverinefx efcore-patterns http-client-resilience background-services \
    dotnet-best-practices dotnet-xunit dotnet-integration-testing otel-dotnet aspire aspireify; do
    cp -R "$HOME/.omp/agent/skills/$skill" "$HOME/.claude/skills/"
done
