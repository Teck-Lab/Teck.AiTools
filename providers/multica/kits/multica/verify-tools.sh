#!/bin/sh
# Run once at image build or kit install, before credentials or workspaces are needed.
set -eu
umask 077
test "$(id -un)" = agent
export ASPIRE_CLI_TELEMETRY_OPTOUT=1 DOTNET_CLI_TELEMETRY_OPTOUT=1 CHECKPOINT_DISABLE=1
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
cd "$scratch"

echo "Checking first-use directories as $(id -un)"
npm_cache=$(npm config get cache)
for dir in "$HOME" "$npm_cache" "$HOME/.cache" "$HOME/.config" "$HOME/.local/bin" \
    "$HOME/.local/share" "$HOME/.local/state" "$HOME/.local/opt" "$HOME/.bun/install/cache" \
    "$HOME/.dotnet" "$HOME/.nuget/packages" "$HOME/.aspire" "$HOME/.kube" "$HOME/.config/helm" \
    "$HOME/.config/gh" "$HOME/.omp/agent" "$HOME/.claude"; do
    mkdir -p "$dir"
    probe=$(mktemp "$dir/.teck-write.XXXXXXXX")
    rm "$probe"
done

echo 'Extracting the Aspire bundle'
aspire --version | grep -q '^17\.0\.2[+]'
timeout -k 5s 90s aspire setup --non-interactive
bundle="$(dirname "$(readlink -f /usr/local/bin/aspire)")/../bundle"
test -x "$bundle/dcp/dcp"
test -x "$bundle/managed/aspire-managed"
test -x "$bundle/dashboard/Aspire.Dashboard"

echo 'Checking .NET restore and build without external feeds'
# Keep first-run sentinels and any development certificate out of the image.
export DOTNET_CLI_HOME="$scratch" DOTNET_GENERATE_ASPNET_CERTIFICATE=false DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE=true
test "$(dotnet --version)" = "11.0.101"
ef_version=$(dotnet ef --version 2>&1)
printf '%s\n' "$ef_version" | tr -d '\r' | grep -Fx 11.0.1
dotnet tool list --tool-path /opt/teck-build-cache | awk '$1 == "chillicream.build.cache.tool" && $2 == "0.1.2" && $3 == "dotnet-build-cache" { ok=1 } END { exit !ok }'
dotnet build-cache status | grep -Fx 'User-level install: no'
dotnet --list-sdks | grep -q '^10\.0\.405 '
dotnet new console --framework net11.0 --no-restore --output app
mkdir feed
dotnet restore app --source "$scratch/feed" --disable-build-servers
(
    export PATH="/usr/local/lib/teck-multica/build-tools:$PATH"
    git init -q
    printf 'bin/\nobj/\n' > .gitignore
    dotnet build app --no-restore --disable-build-servers -v:n > first.log
    dotnet clean app -v:q --disable-build-servers
    dotnet build app --no-restore --disable-build-servers -v:n > second.log
    grep -F 'ChilliCream.Build.Cache: 1 hit' second.log || { grep -F 'ChilliCream.Build.Cache:' second.log; exit 1; }
    test ! -f Directory.Build.rsp
)

echo 'Checking offline package, compiler and formatter access'
printf '%s\n' '{"name":"probe","private":true}' > package.json
bun install --offline --ignore-scripts
printf '%s\n' 'export const value: number = 1;' > probe.ts
tsc --noEmit --strict probe.ts
biome format probe.ts

echo 'Checking local infrastructure tooling'
helm create probe
helm template probe > rendered.yaml
printf '%s\n' 'resources: [rendered.yaml]' > kustomization.yaml
kubectl kustomize . > /dev/null
printf '%s\n' 'output "probe" { value = true }' > main.tf
terraform init -backend=false -input=false -no-color
terraform validate -no-color
