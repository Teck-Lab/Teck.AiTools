# Native SSH runtime

This directory contains the native SSH provider used by the main **Teck OMP Docker Sandbox** plugin (version 0.6.1). It is an internal runtime module, with no separate plugin manifest, npm package or installation step.

## Install and use

From the repository root, run npm run build, npm test, npm run check and npm run setup. Install or refresh **plugin/** in Orca Settings > Plugins. Select **Create project sandbox** in the GUI **Run on** picker for first use. The plugin automatically registers **<project> sandbox** as a persistent SSH target; use that target for later workspaces. Re-running the provisioning recipe after registration is refused before creating another route. Orca manages its matching guest daemon. No manual VM creation or SSH-host addition is needed.

If **Teck OMP Native SSH Preview** is still installed, remove that old plugin entry after refreshing the main plugin. Keep its VM, saved workspaces and ownership records. The main plugin retains the native recipe ID (teck-native-ssh-project), sandbox names (teck-orca-ssh-<hash>), project configuration (native-ssh/projects.json), release store and ownership root (~/.teck-orca-native-ssh). Existing native VMs are reused. Existing workspaces keep their immutable lifecycle snapshots; new/reused recipe runs install the current managed policy without replacing user model configuration or sessions.

The older bundled-daemon sandboxes retain their own records and data. The main plugin keeps **Teck: Reconnect sandboxes** for recovery; it does not migrate those checkouts into native SSH VMs.

## Lifecycle and ownership

Creation is serialized and checks the original provider identity. Resume never replaces a missing VM. Unowned, renamed or substituted VMs are refused. Suspend and destroy are ownership-checked provider no-ops: Orca can clean up a workspace's route while retaining the project VM. Existing workspaces retain their original lifecycle snapshots. Build, tests, setup and plugin activation create no project VM or workspace.

The provider emits schema version 1 and connection.type=ssh, allowing Orca to create linked worktrees. Docker Sandboxes supplies the .sbx SSH transport; Docker Engine inside the VM runs application/test containers. Project naming and OMP-session recovery hooks run on normal startup. Existing custom models, settings, credentials and conversations are retained.

## Runtime and local Kubernetes

Requires Orca 1.4.248+, host Node 22+, Docker Sandboxes 0.48+, OpenSSH and Docker-managed service authentication. The desktop manages the guest Orca server, with 1.4.327 as the current target. OMP 19.8.15 and Bun 1.4.4, the existing model roles, planning/execution/review policy and all native helper capabilities remain available. See the [main workflow documentation](../README.md).

Teck.Monorepo explicitly selects 8 CPUs, 16 GiB and kubernetes=workspace in projects.json. New enabled VMs use the existing 60g Docker / 30g root settings. Existing VMs are not resized. Bootstrap installs one persistent single-node KIND cluster with isolated worktree namespaces, dedicated kubeconfig and ownership/UID-safe cleanup. Base startup installs no Argo CD, Kargo, registry or Git server. CNPG, Rollouts and Gateway API/kgateway/TLS remain optional add-ons.

Shared device preparation runs for every native sandbox independently of the managed KIND profile. The workload install/startup hooks and synchronous terminal hook prepare real character devices (1:11) at /dev/kmsg and /var/lib/teck-kubernetes/kmsg. Ordinary privileged K3s Testcontainers inherit /dev/kmsg without a custom bind mount. KIND retains its existing persistent read-only mount, avoiding volatile /dev sources on reboot. Recipe reuse installs the same helper/hooks in an existing owned sandbox without changing its checkouts, OMP profile, Docker configuration or cluster ownership. Invalid device paths are rejected instead of overwritten.

Use Docker build -> kind load docker-image -> kubectl apply -k deployment/local. teck-kube provides ownership, image/source identity, readiness, Job and initial-analysis checks around this flow. Keep platform definitions in GitOps apps/local categories, cluster-resources/local and bootstrap/local; application manifests stay in each source repository's deployment/ directory. The full WSL2/Cilium/Istio profile remains disabled. See [KIND validation](../docs/validation-official-kind-2026-10-25.md).

## Development and validation

For a watched dev plugin, deploy:local installs both immutable runtimes before publishing the new plugin entry.

## Aspire KIND mode

The sandbox image and native provisioning environment set TECK_KIND_MODE=sandbox.
The shared Kubernetes startup hook installs the same default into the OMP launch
environment when an owned sandbox is reused. It leaves the cluster unchanged.
Teck.Cloud's Aspire KIND profile uses kindnet in sandbox mode. Full mode
installs Cilium and Istio ambient. Explicit process overrides are preserved.
Existing running processes retain their environment until relaunched after upgrade.

## Memory

The native SSH recipe defaults to 8 CPUs and 20 GiB RAM per project VM. A new workspace on an existing VM shares its original allocation. A new VM is required for the new size. Managed KIND projects keep swap off.

On first provisioning, the plugin reserves a 4 GiB root-only swap file on the guest's ext4 Docker data disk. It requires at least 8 GiB free before allocation. The file persists across restarts and may contain memory pages. Treat the VM disk as sensitive. The kit startup hook restores swap and [Zswap](https://docs.kernel.org/admin-guide/mm/zswap.html) after cold boots. Zswap caches compressed pages in RAM and can evict them to the file. Docker Sandboxes 0.57.0 on Windows denied block device access to ZRAM in testing.

Check inside the VM with `swapon --show` and `cat /sys/module/zswap/parameters/enabled`. Expect one 4 GiB file and `Y`. The plugin verifies activation before cloning. A failed check can be retried on the same VM after resolving the reported cause.

OMP retains OmniSharp for C#. OMP 19.8.15 enables shared language server reuse by default. Overlapping connections may still have separate processes. The recipe leaves the Orca daemon, SSH transport and process priorities under their respective owners' control.

## Build and test concurrency

New native VMs set `NX_PARALLEL=2` as the default per Nx invocation. Explicit Nx flags take precedence. The Orca kit installs an agent-local `dotnet` launcher under `~/.local/bin` and keeps the original SDK host at `/usr/share/dotnet/dotnet`.

- Build, restore, publish, pack, clean and MSBuild commands use at most two nodes per invocation. A one-node request stays at one. Two simultaneous builds can each use two nodes. The launcher preserves SDK server reuse for all commands, including run and test.
- For implicit builds in `dotnet run` and `dotnet test`, the launcher limits the SDK processor count and restores the caller's value for the application or test host. Unit tests retain their own parallelism.
- Integration and E2E .NET processes share one file lock across project worktrees. The launcher recognizes the Nx test targets and Teck.Cloud's test paths, including coverage runs. A waiting process starts when the previous holder exits. Time spent waiting counts toward any caller timeout.

These are launcher controls. Absolute SDK calls, independent Nx commands and non-.NET test runners can still run concurrently. Aspire dependencies have no additional memory caps.
