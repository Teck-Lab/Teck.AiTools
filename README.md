# Teck.AiTools

Shared source for the Teck Orca, Paseo and Multica agent environments.

## Layout

- `shared/` contains byte-identical Docker Sandbox kits and OMP/Kubernetes runtime files extracted from the current Orca and Paseo working trees.
- `providers/orca/` contains Orca-specific source and complete overrides for files that differ from Paseo.
- `providers/paseo/` contains Paseo-specific source and complete overrides, including the official OMP plugin setup and project sandbox integration.
- `providers/multica/` contains the new Multica integration. It does not vendor Multica's server or UI.
- `tools/materialize.mjs` assembles each existing provider into `build/<provider>/`, preserving the original repository-relative paths. The output is generated and ignored by Git.

The source snapshots include the uncommitted work in both original repositories as it stood when this repository was created. The original working trees remain untouched. See `source-state.json` for their commit IDs and import counts. Local `.env*` files and generated artifacts were excluded.

## Work on Orca or Paseo

```powershell
npm run build
npm test
npm run verify:import
```

The assembled trees have their original package scripts:

```powershell
cd build/orca
npm test
```

```powershell
cd build/paseo
npm test
```

Edit common files under `shared/`. Edit provider-only files and full overrides under `providers/<name>/`. The materializer rejects any shared/provider path collision. `npm run import` is a one-time import from the sibling source repositories and refuses to overwrite the consolidated source.
`verify:import` compares the imported files to those sibling working trees. It is intended for the initial migration check; it will report differences once either old repository changes independently.

The Multica server deployment belongs in `Teck.Coolify/src/multica`. The [Multica provider](providers/multica/README.md) publishes a long-lived Docker Sandbox (`sbx`) kit and Linux worker images for the Coolify stack. Both use the shared development tools and upstream Multica daemon.

Orca and Multica use the same LiteLLM model catalogue, local RTK and server-side Headroom. Orca uses its native SSH plugin, worktree orchestration and desktop browser. Multica provides its own daemon and managed Git credentials. The [OmniRoute compression profiles](docs/omniroute-compression.md) apply to the legacy routing used by Paseo.

## Try the .NET build cache

The shared devtools kit includes the [ChilliCream build cache CLI](https://github.com/ChilliCream/build-cache/blob/main/docs/developers.md). MSBuild server reuse stays enabled. The image does not register the plugin, enable graph builds or share outputs across worktrees.

For a trial, start at the root of a **trusted, disposable Git clone** in a sandbox. Use a separate clone because linked worktrees share cache settings. The following Bash subshell isolates MSBuild registration from other agents. Pick an SDK project and set `project` to its relative path.

```bash
project=src/services/commerce/orders/Orders.Host/Orders.Host.csproj
(
  set -eu
  profile=$(mktemp -d)
  trap 'rm -rf -- "$profile"' EXIT
  export HOME="$profile" DOTNET_CLI_HOME="$profile"
  export XDG_CONFIG_HOME="$profile/.config" XDG_DATA_HOME="$profile/.local/share" XDG_CACHE_HOME="$profile/.cache"
  dotnet build-cache install
  dotnet build-cache enable
  dotnet build-cache status "$project"
  dotnet restore "$project"
  dotnet build "$project" -c Release --no-restore -v:n
  dotnet clean "$project" -c Release
  dotnet build "$project" -c Release --no-restore -v:n
  dotnet clean "$project" -c Release
  dotnet build "$project" -c Release --no-restore -v:n -p:ChilliCreamBuildCacheMode=Verify
)
```

Check that status shows an enabled plugin, the second build reports hits, and Verify compares all expected projects with zero differences. Verify can exit successfully even when outputs differ. Discard the trial clone afterwards. Enabling the cache writes a Git-excluded `Directory.Build.rsp` and keeps data under `.git/chillicream-build-cache` even after uninstall.

Use ordinary builds for release evidence. Teck.Cloud Debug builds generated different Hot Reload keys and static web assets during verification. Experimental worktree sharing also changed output paths and yielded no hits on the second checkout.

## Published Docker Sandbox kits

For private image and Helm pulls from inside a sandbox, see [Docker Hardened Images](#docker-hardened-images).

The [Publish Docker Sandbox kits](.github/workflows/publish-kits.yml) action builds the v3 components for Orca, Paseo, and Multica, then publishes one digest-pinned workload set per provider to GHCR. On `main`, provider-only source changes publish only that provider; shared kit changes publish all three. Actions can also run it manually for one provider. A manual run can reuse signed component images from a prior full commit SHA when only set packaging changes. Each set is tagged `sha-<full AiTools commit>` and the job summary gives the immutable `@sha256:` reference. The workflow stages repository-controlled kit files without personal credentials.

| Provider | Published workload set |
| --- | --- |
| Orca | `ghcr.io/teck-lab/teck-aitools-orca:sha-<commit>` |
| Paseo | `ghcr.io/teck-lab/teck-aitools-paseo:sha-<commit>` |
| Multica | `ghcr.io/teck-lab/teck-aitools-multica:sha-<commit>` |

The local `sbx` host must allow GHCR kit sources. If the package is private, configure a host-side GHCR registry credential too; public packages need no credential. Use the exact digest from a successful Actions summary when creating a sandbox. For example, after a Multica set is published:

```powershell
sbx settings set kit.allowedSources '[\"docker.io/\",\"dhi.io/\",\"ghcr.io/teck-lab/\"]'
sbx create --name teck-multica-omp-1 --skills off --kit-arg appHost=multica.tecklab.dk --kit-arg serverHost=multica.tecklab.dk 'ghcr.io/teck-lab/teck-aitools-multica@sha256:<published-digest>'
```

Omitting a workspace path keeps the sandbox's files inside the sandbox. A published kit avoids the local source-kit build and its 40 GiB builder, though the sandbox and pulled image still consume local disk. Existing sandboxes retain their original kit.

The same workflow publishes the [Orca plugin](providers/orca/README.md) to the `orca-plugin` branch with the exact signed set digest. Install it once with `orca plugin install Teck-Lab/Teck.AiTools@orca-plugin --json` and review Orca's trust prompt. Use `orca plugin update teck-lab.teck-sbx-recipes --json` to pick up later releases. With Cosign 3 on the host, choose **Run on → Create project sandbox** for a project's first workspace. Orca verifies the kit and creates the sandbox for you.

## Docker Hardened Images

Multica, Orca and Paseo base kits allow HTTPS to `dhi.io:443`. The host setting
`kit.allowedSources` controls which kits can be installed. Pulling DHI images
and OCI charts inside the sandbox also requires registry authentication.

After creating a local sandbox, run the following in host PowerShell. Use a
Docker ID with DHI access and enter a read-only Docker PAT in the password field.
The [Docker Sandbox registry proxy](https://docs.docker.com/sandboxes-cli/configuration/credentials/registry-access/)
keeps the credential on the host and limits its use to the named sandbox.
Repeat for each new sandbox. GitHub Actions secrets are separate.

```powershell
$name = 'teck-multica-omp-1'  # Replace with the exact name from sbx ls.
$login = Get-Credential -Message 'Docker ID and read-only Docker PAT for dhi.io'
if (-not $login) { throw 'Registry setup cancelled' }
try {
    $login.GetNetworkCredential().Password | sbx secret set --sandbox $name --registry dhi.io --username $login.UserName --password-stdin
    if ($LASTEXITCODE -ne 0) { throw 'DHI credential setup failed' }
} finally {
    Remove-Variable login
}
```

For an older kit missing this network rule, run
`sbx policy allow network --sandbox $name dhi.io:443` on the host.
An explicit deny takes precedence. Keep the token out of kit files, agent
environment variables and workspace mounts.

Check both pull paths on a running sandbox from the host.

```powershell
sbx exec -u agent $name docker pull dhi.io/postgres:18.7-alpine
sbx exec -u agent $name helm show chart oci://dhi.io/cert-manager-chart --version 1.21.4
```

These commands check Docker and Helm. Nested KIND node pulls need their own
check before relying on the cluster. Revoke the binding with
`sbx secret rm --sandbox $name --registry dhi.io`.
