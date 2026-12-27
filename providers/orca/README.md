# Teck.Orca

One plugin provides one persistent Docker Sandbox per Orca project, shared by its worktrees, with OMP and optional local KIND. For first use choose **Create project sandbox** in the GUI **Run on** picker. The plugin registers a persistent **<project> sandbox** SSH target automatically; select that target for additional workspaces. Orca connects over Docker's native SSH and manages its guest daemon.

The existing native SSH plugin connects Orca Desktop to the sandbox. Use the
Orca orchestration skill for local work and the built-in browser for interactive
previews. A connected desktop can show an app running on sandbox localhost.
Use the native orca-cli browser guide to open the requested page. Keep Playwright for automated tests. No Multica daemon or second plugin is required.

New sandboxes use the Docker-managed litellm credential, local RTK, server-side
Headroom through LiteLLM, OpenSpec, ovnfs and repository check tools. The
workflow-only updater preserves user profiles and cannot migrate old model
credentials or install image binaries. Select the new kit for this setup.

The kit installs all twelve OpenSpec workflows plus the router for OMP and
Claude. UI refinements stay in the same feature and preview. The final
executor verifies and archives completed changes in the delivery PR.
The build copies the [shared lifecycle](../multica/runtime/omp/skills/multica-openspec/references/lifecycle.md)
into the feature workflow skill.

Orca owns the initial environment through its checks and worktree creation.
The plugin leaves that route in place when registering the persistent SSH target.
Retry checks the recorded provider identity and reuses the same VM. For a fresh
workspace after an interrupted setup, select **Run on → <project> sandbox**.
Existing workspaces keep their original lifecycle snapshots. Workspace cleanup
leaves the shared VM running.

**Building your VM** shows elapsed time and the current recipe step. During
image creation it shows Docker's download or extraction figures when supplied.
These can describe a single layer. If Docker is silent, the recipe prints a
waiting message every 15 seconds. That message confirms the recipe is alive
and does not estimate bytes or time remaining.

### Test a project sandbox

1. In a new workspace on the project sandbox, open a terminal and run
   `git rev-parse --show-toplevel HEAD`, `git worktree list` and `omp --version`.
   Check for a separate workspace branch alongside the base checkout.
2. Ask OMP to report the project and branch using `orca(action=worktree_current)`
   without editing files, creating issues or publishing. A correct answer tests
   the model and the Orca CLI connection as well as the terminal.
3. Use the saved sandbox target for another workspace. Expect a different
   checkout in the same VM. On the host, `sbx ls` should show one VM for this
   project. Keep the VM if a check fails.

Orca checks HTTPS push access with a dry run to a probe branch. A public
clone can succeed without that access. To use the host GitHub CLI login in
trusted new project VMs, save a JSON array such as `["Teck-Lab/Teck.Cloud"]`
in `~/.teck-orca-native-ssh/github.json` on the host. This is opt-in. The
recipe matches both project ID and HTTPS origin and preserves an existing
VM-scoped GitHub credential. Docker resolves `gh auth token --hostname github.com`
on the host before clone and on refresh. The list selects VMs, **not** token
permissions. Every workspace in a selected VM can use the account's GitHub
access through Docker. Remove the entry and the VM's scoped secret to revoke
access. GitHub App MCP publication remains separate.

Before cloning an opted-in project, the recipe checks GitHub's HTTPS Git
receive-pack advertisement without publishing anything. Docker can retain
a [stale revocation](https://github.com/docker/sbx-releases/issues/872)
when a VM name is reused. On HTTP 401 the recipe can remove and reapply
only the binding it just created, once, after rechecking the VM identity.
Existing credentials are left in place. Orca still runs its own push dry run.

### Work locally first

OMP can read, edit and run Bash directly in the current worktree. Try a dashboard
or start Aspire without a native goal, GitHub issue, Multica task or worker.
Ask for a discussion to keep it read-only. For a live stack use the documented
launcher in a dedicated Orca terminal and leave it running. Verify current URLs,
distinguishing guest listeners from desktop forwarding. Login tests are opt-in.

When assistance helps, use native OMP tasks. Choose implementation-worker
(DeepSeek Max), implementer (Sol High) or senior-implementer (Astra High).
For work that needs its own persistent terminal, checkout or project, use
Orca's native orchestration skill with OMP. For example, assign independent
Teck.Cloud and Teck.GitOps work to their respective project sandboxes. Resolve
placement with the live CLI, give each checkout one writer and return results
through native messages. No custom dispatch extension or Claude login is needed.

The plugin installs Agent Office's bundled stdio MCP server in OMP automatically,
preserving any existing Office MCP connection and other server settings. All roles
can use its five tools under the shared `agent-office` skill: meaningful status
changes, peer checks before shared edits, milestone shouts, verified-win
celebrations and a rare optional table flip. Native handlers retain text scrubbing
and cooldowns. Only their intentional public structured signals are relayed by the
observer; peer snapshots use the authenticated project tunnel. No extra server URL
or token is needed. Office availability is never a work or acceptance gate.

OMP token counts use cumulative own-assistant usage, including normalized cache
usage, with separate parent/helper ledgers and replay-safe office totals. They
exclude helper aggregates and inherited fork history. The OMP icon uses the
official pi mark on monitor/TV screens and the top-right agent legend.

## Setup and GUI workflow

Requires Orca 1.4.248+, host Node 22+, Docker Sandboxes 0.51+, OpenSSH, a Docker login and configured Docker-managed LiteLLM/MCPHub/Hindsight service credentials. Private HTTPS clones and direct Git writes also require Git credentials for the project sandbox. Tokens stay in Docker's credential store.

Install Cosign 3 on the host PATH or in `~/.local/bin`. Install the portable plugin
with `orca plugin install Teck-Lab/Teck.AiTools@orca-plugin --json`. Review the
permissions and approve the fingerprint Orca returns for that package. Activation
installs the bundled native SSH runtime in the user's versioned cache.
The first creation verifies the pinned image with Cosign against the AiTools
main workflow. A failed verification stops creation before recording ownership.

Create a workspace from the local project, enable Per-Workspace Environments if
required by Orca, and choose **Create project sandbox** in **Run on** for the
first workspace. Orca creates the sandbox only if absent, configures OMP, clones
once, and registers the persistent **<project> sandbox** SSH target. Choose that
saved target for every additional workspace. They share the project sandbox and
retain independent sessions/checkouts; the first-use recipe is not the reusable
connection. No pre-provisioning or manual SSH-host registration is needed.

For maintainers, `npm run validate` builds and tests a disposable source copy
without changing the installed plugin. The existing `npm run build`, `npm test`,
`npm run check` and `npm run setup` workflow remains available. It generates and
installs the local `plugin/` package and its versioned runtimes. Building into an
installed `plugin/` can reload it, so release validation instead uses
`scripts/package-portable-plugin.mjs --output <isolated-folder> --kit-release
<published-lock.json>`. Never install the repository root as a plugin.

New sandbox provisioning requires the real signed kit lock. An explicit
`TECK_ORCA_SOURCE_KITS=1` override retains the previous monolithic builder for
source development only; it is not a fallback in portable releases. See the
[component layout](kits/README.md) and [validation evidence](docs/validation-v3-kits-2026-11-09.md).

## Updating from either previous plugin

The plugin keeps its identity, `teck-lab.teck-sbx-recipes`. After installing
from the AiTools branch, run `orca plugin update teck-lab.teck-sbx-recipes --json`
to follow the newest branch commit. Each package pins one set in its native SSH
runtime. Existing project sandboxes keep their original image and ownership.

If **Teck OMP Native SSH Preview** is installed, remove that old plugin entry
after updating the main plugin. Keep its VM, saved workspaces and ownership
records. The native recipe ID, sandbox names, `~/.teck-orca-native-ssh`
ownership/release roots and project defaults are retained. Existing workspaces
keep their immutable lifecycle snapshots; additional workspaces use the saved
project sandbox SSH target. Installing new kit images does not recreate or
silently upgrade an existing sandbox.

Older bundled-daemon project/feature sandboxes retain their data and **Teck: Reconnect sandboxes** recovery command. Their compatibility recipes remain available to saved snapshots and are no longer offered for new workspaces. No checkout/profile/data migration is performed. On Windows setup retains the older project transport's hidden login companion; native SSH connections use Orca's own relay and daemon management.

## Sandbox status in Orca

**Agent Office:** the plugin starts our bundled [Agent Office fork](https://github.com/Teck-Lab/agent-office)
locally and opens its browser view when an owned sandbox starts, reusing a live
viewer. Use **Open pixel office** in Overview to reopen it, or turn off automatic
opening in Panel settings. Orca sessions and their native OMP helpers appear in the office.
Historical role metadata may be available on resumed sessions. New sessions
use native identities and may appear in the cloud area.
Orca retains workspace, terminal and sandbox ownership. The office runs with agent
control and transcript/cloud discovery disabled. Authenticated events travel through
a guest loopback relay through Docker's host-service proxy; no LAN listener or
firewall change is required. The plugin scopes network access to that sandbox,
the Office host port, GET /healthz and POST /api/ingest. Fresh connections are
checked on refresh so an alive helper cannot conceal a broken listener.
Existing OMP sessions must be reopened/resumed to load the observer. Pixtuoid is removed
from new images and cleaned up in owned running sandboxes when the plugin connects.
See [native runtime details](native-ssh/README.md).

The plugin requires Orca 1.4.248 or newer. Open **Teck sandbox** in the right sidebar,
use **Teck: Sandbox status** in the command palette, or click the Teck status-bar
indicator. **Overview** shows verified connection, CPU/memory, Orca/OMP versions,
KIND node readiness and separate root and Docker/KIND disks. Each storage meter
labels percentage used, space free, total capacity and used space; 85% usage
raises a warning. Docker/KIND includes images, containers and Kubernetes volumes.
Running without a successful runtime check is shown as running, not connected.
Agent activity comes from Orca's public `worktree ps` on each verified running
project sandbox, including OMP subagents and their workspace. It refreshes on
every poll, manual refresh and workspace/status event. The desktop plugin API's
local-only agent list does not cover SSH sandbox agents. Unavailable activity is
shown as a warning; restored child reports without live observations are marked
unconfirmed. **Agents** groups children beneath their parent and shows time in
the current state, last reported tool and report age. Verified Orca assignments
can supply an issue/sub-issue link; workspace links and inherited parent links
are labelled separately. Missing issue metadata is never inferred from a title,
branch name or task brief. A launch or dispatch prompt receipt is labelled as a request and
never as proof of execution or task completion.

The panel and the plugin's Settings page offer refresh interval, runtime-detail
checks and status-bar visibility. Checks verify the ownership record and current
provider identity before probing a running sandbox. Stopped, missing and replaced
sandboxes are skipped. No check provisions a VM, starts Kubernetes or restarts an
agent. CPU/memory are read-only because the installed Docker Sandboxes CLI offers
no in-place resize operation. The panel does not expose service tokens or prompts.

Update the existing plugin entry after updating desktop. Orca will review
the added workspace/agent read access and the plugin's own settings access.
Activation creates no sandbox. Native SSH servers are managed by the matching
desktop, with 1.4.323 as the current target; bundled compatibility daemons also use 1.4.323. OMP 19.8.14 is pinned in
the image; existing sandboxes/processes are not silently replaced or upgraded.
Use the Updates panel to refresh existing sandbox workflow files while preserving
the configured models, credentials and sessions.

**Updates** offers **Update &lt;project&gt;** for an existing running native sandbox.
Close OMP sessions first; the action checks actual processes again before applying
changes and never interrupts an agent. It stages and verifies the pinned OMP
version when needed, refreshes managed orchestration/skill/launch files, and
restores the previous managed files if applying them fails. Configured models,
MCP configuration, credentials, saved conversations and project files are preserved.
Reopen OMP afterward. Progress and failures appear in this tab; repeat clicks do
not start duplicate updates. A desktop-managed Orca server update is separate.
Image packages and resource/disk limit changes still require recreation, which
this action never performs. It does not stop KIND or remove Docker data.

## Lifetime and resources

Native VMs are named teck-orca-ssh-<project-hash>. Creation is serialized and pinned to verified ownership/provider identity. Suspend and worktree deletion retain the shared VM. Resume never substitutes a missing/replaced VM; a new workspace create can explicitly replace a manually deleted VM and archive its old metadata. Archived records do not recover deleted files or conversations.

Defaults are 8 CPU / 16g memory; native-ssh/projects.json configures projects. Existing VM sizes remain unchanged. The repository is cloned at /home/agent/project; local uncommitted changes and local-only commits are not copied. OMP startup restores recorded project/worktree/pane sessions at an idle prompt; stopped processes and interrupted tool turns are not replayed.

The workload permits HTTPS to quay.io and *.quay.io, plus the existing SDK/browser download hosts and Docker default allowlist. Proxy-managed service credentials are used; host personal credential helpers are not copied. See [native runtime details](native-ssh/README.md).

The plugin prepares shared Kubernetes device prerequisites automatically, even when managed KIND is disabled. It exposes a real /dev/kmsg for privileged K3s Testcontainers and keeps KIND's persistent /var/lib/teck-kubernetes/kmsg mount. Creation, recipe reuse, sandbox startup and terminal startup restore the prerequisites; no manual device command or application-side kmsg mount is required. K3s clusters remain owned by their test fixtures, while the managed KIND cluster remains shared by project worktrees. After updating the plugin, a normal Teck OMP Project recipe run upgrades the prerequisites in an existing owned native sandbox without replacing it. Saved workspaces retain their old immutable recipe until that upgrade has run.

## Runtime and validation

URL reads use the self-hosted Firecrawl MCP at `https://mcp.tecklab.dk/mcp/firecrawl`
with the existing `mcphub` service credential; that key needs Firecrawl access.
Search continues through MCPHub SearXNG. The research extension does not fall back
to paid Firecrawl through MCPHub. Native reads of explicit raw/ranged URLs use
OMP's native reader.

Automatic memory uses OMP's native Hindsight backend at
`https://hindsight-api.tecklab.dk` (no API suffix), bank `teck`, with project tags,
automatic recall and retention. Recall allows up to 90 seconds for the self-hosted
service to respond. The kit requests the separate `hindsight` service
secret as `HINDSIGHT_API_KEY`; the launch environment maps its placeholder to OMP's
`HINDSIGHT_API_TOKEN`. Store the real key in Docker Sandboxes, never in this repo
or the guest profile. Its binding permits only `hindsight-api.tecklab.dk`. Existing
local memory files remain on disk; they are not automatically uploaded or deleted.
Existing sandboxes need a verified credential route before switching their memory
backend. Do not use `sbx kit add` on a live project as an update shortcut: it
recreates the container. New OMP sessions load the updated extension/configuration.

The workload retains OMP 19.8.14, Bun 1.4.4, Node/npm, .NET SDKs 11.0.101 and 10.0.405, TypeScript 5.9.3, C++/Python/pip/uv/Go/Java, Docker Engine/Compose/Buildx, kind 0.33.0, kubectl 1.37.1, Git/Git LFS/GPG/GitHub CLI, Next.js DevTools MCP, Biome, 15 language servers, Chromium, Playwright and agent-browser. Linux amd64 includes pinned Google Chrome; ARM uses native Chromium through Chrome-compatible commands. Orca manages the native SSH guest server matching the desktop; the retained compatibility image pins Orca 1.4.323 and Node 24.22.3. No initialized runtime identity is baked into the image.

Root build/check cover the single plugin and both integrity-pinned runtime stores. Root npm test includes native SSH/provider tests as well as legacy recovery. See [consolidation validation](docs/validation-unified-plugin-2026-10-30.md). Historical smoke scripts below exercise their named legacy paths; provider/GUI acceptance is recorded separately.

## From an idea to delivery

| Request | What happens |
| --- | --- |
| Brainstorm | Discuss or explore with OpenSpec without editing. |
| Try a change | Iterate locally in the same checkout and preview. Use an existing spec when applicable. |
| Plan a feature | Propose or continue one OpenSpec change. Revisit only decisions affected by scope changes. |
| Deliver | Reuse or create tracking, check the affected layers, review the candidate and open the authorized PR. |
| Hand off to Multica | Preserve a remote checkpoint and a usable brief, transfer ownership once and stop local implementation. |

These are [skills](runtime/omp/skills/orca-feature-workflow/SKILL.md) and
instructions. They do not install a tool interception layer. Repository
requirements still apply. The official GitHub MCP handles issues and project
items. For a standalone issue omit parent fields. The supplementary Projects
server is disabled in new profiles. For a missing operation such as milestone
management use OMP's `/mcp enable github-projects` explicitly when needed.
The plugin leaves custom MCP endpoints and explicit choices alone.

### Multica handoff setup

New Orca images include the checksum-pinned Multica 0.17.4 CLI. The existing
Coolify server owns scheduling and remote workers. No local Multica runtime
or daemon is registered. Only projects that will hand off need a credential.
Use a dedicated Multica API token with the minimum required access. All
workspaces in that VM can exercise the permissions of this token. Keep the
daemon bootstrap token separate. Run this once on the Windows host, using
the exact sandbox name from `sbx ls`. Never paste a token into chat or a command.

```powershell
$vm = Read-Host 'Orca sandbox name'
if ([string]::IsNullOrWhiteSpace($vm)) { throw 'A sandbox name is required' }
$pat = Read-Host 'Multica API token' -AsSecureString
try {
    [System.Net.NetworkCredential]::new('', $pat).Password |
        sbx secret set-custom --sandbox $vm --host multica.tecklab.dk --env MULTICA_TOKEN --placeholder 'mul_{rand}' --value-stdin
} finally {
    $pat.Dispose()
}
```

In a new Orca terminal, verify the proxy with a read-only request before
asking for a transfer. If the placeholder is absent after binding, reopen
the VM when idle and repeat the check. Never set the real token in the guest.

```sh
test -n "${MULTICA_TOKEN:-}" && multica --server-url https://multica.tecklab.dk workspace list --output json
```

The [handoff skill](runtime/omp/skills/orca-multica-handoff/SKILL.md) resolves
project and squad IDs, checks for existing work, records the remote SHA,
OpenSpec and outstanding tests, and distinguishes queueing from execution.
The CLI's `--stage` is for ordered sub-issues. The project workflow drives
the parent's intake. A parked transfer needs a non-running status as well as
`--no-start`. No issue is created during setup.

### Upgrading from 0.10.x

The managed update disables the previous orchestration extension and refreshes
instructions and launcher files. Close OMP sessions before the panel update
and start a fresh conversation to avoid resuming old task instructions. The
updater preserves user configuration and cannot add image packages or change
VM network rules. Use the new image for CLI handoff. Preserve uncommitted
work before replacing any VM. Superseded goal and role instructions in dated
validation reports only describe the builds tested at that time.

## Validation

See [dedicated review validation](docs/validation-review-gates-2026-10-11.md), [Bun and delivery policy validation](docs/validation-bun-and-delivery-2026-10-11.md), [worker cleanup validation](docs/validation-worker-cleanup-2026-10-11.md), [daemon validation](docs/validation-daemon-2026-10-11.md), [earlier launcher validation](docs/validation-2026-10-11.md) and [earlier Windows validation](docs/validation-2026-10-10.md) for completed checks and remaining GUI/provider acceptance checks.

`npm test` checks feature isolation within a project, repeat-create reuse, concurrent lifecycle locks, cleanup with child worktrees, retained-feature cleanup, ownership safeguards, PATH preservation, release integrity, and real host-shell invocation with UTF-8 JSON stdin. These tests mock provisioning and do not start a VM. `npm run smoke` explicitly creates two disposable feature sandboxes, validates loopback pairing, linked Orca worktrees, OMP terminals, isolation and installed skills, then removes them. Setting `TECK_ORCA_SMOKE_WORKERS=1` additionally launches a read-only OMP execution task from a real coordinator terminal and makes a provider request; it never creates GitHub records.

`npm run smoke:cleanup` creates one disposable feature and sends the original controlled-test prompt to a real OMP coordinator. It makes model requests, waits for two read-only OMP workers, verifies both worker terminals close while both linked child worktrees and the coordinator remain, then removes only its generated test sandbox. The prompt contains no extra cleanup instruction. The test also verifies all official Orca guides against their original snapshot hashes.

`npm run smoke:bun` creates one disposable feature, checks agent ownership of Bun's cache, installs a small registry dependency from a cold cache, and repeats installation with `--frozen-lockfile` using default and custom temporary directories. It removes only its generated test sandbox. Workload installation and recipe provisioning assign Bun's cache to `agent`; provisioning checks actual cache and temporary-directory writes before returning a ready workspace. Changing `TMPDIR` alone does not fix a root-owned Bun cache.

`npm run smoke:restart` creates one disposable feature with registered parent
and child worktrees, writes an uncommitted marker, actually stops its VM, then
invokes the resume recipe. An isolated host-side client verifies the new pairing
connection; the test checks preserved worktree IDs, parent linkage, branches and
the marker before removing only its generated VM. It does not manipulate the
desktop or test automatic UI reconnection.

Set `TECK_ORCA_SMOKE_RECONNECT_BRIDGE=1` to verify recovery using the original
saved environment through the production bridge, including VM wake on its
connection attempt. On Windows, also set `TECK_ORCA_SMOKE_PLUGIN_COMMAND=1` to
execute the command through the installed Orca plugin worker against an isolated
profile. These probes never run the command against the user's desktop profile.

`npm run smoke:omp-resume` creates one disposable feature and two real OMP
terminals in the same managed worktree. It makes two small read-only model
requests, stops/starts the VM and tests restored interactive shells using those
original pane identities. Both must reopen their own session and model. This
tests the guest fallback without clicking desktop Retry; it removes only its
generated sandbox.

`npm run smoke:review` creates one disposable feature and a synthetic local
repository. Two medium-effort advisor-model review Dispatches evaluate an
integrated defective change with weak green tests and its corrected snapshot.
The fixture captures behavioral RED/GREEN and comparable coverage evidence.
It requires explicit request-changes/approve verdicts, unchanged reviewed
checkouts and released reviewer terminals, then removes only the generated test
sandbox. It makes model requests but creates no GitHub records.

```powershell
npm run doctor
orca vm recipe doctor teck-native-ssh-project --repo-path . --json
```

The npm doctor checks local prerequisites; the Orca doctor checks recipe wiring without provisioning. Orca's static doctor warns that inline `node` commands are not repository-relative script paths. That warning is expected for this portable plugin launcher: runtime integrity is checked by the launcher and its shell execution is tested directly. Live sandbox, remote OMP model requests and GUI behavior must be reported separately from those checks. Never run a live doctor against a project with valuable sandbox state: its destroy step can remove an otherwise unused project sandbox.

## Builder storage and Windows diagnostics

The shared `sbx-kit-builder` has its own `/var/lib/docker` volume. Free space on C: does not describe free space in this volume. Check it with `sbx exec -u root sbx-kit-builder df -B1 /var/lib/docker` and `sbx exec -u root sbx-kit-builder docker system df`.

Docker's installed builder kit defaults to a `10g` engine-store volume, which is too small for this workload's build, flattening and export stages. Before first project provisioning, Teck creates the shared build-only sandbox with `volumeSize=40g` if it is absent, then starts it detached so short exec sessions cannot auto-stop an active build. Creation is serialized across projects. Existing builders must have at least 32 GiB total capacity and 12 GiB available headroom; setup and project creation check this before starting a workload build. Project sandbox CPU/RAM limits do not change builder disk capacity.

To replace an undersized or full builder, explicitly run `powershell.exe -NoProfile -File scripts/recreate-builder.ps1` when no kit build is active. This recreates only `sbx-kit-builder` with `40g` and discards its shared build cache. Existing project sandboxes are retained. Setup never creates a builder; the recipe creates one only if absent, and neither automatically deletes or prunes an existing builder. Docker requires recreation for an already-formatted kit volume. See the [builder capacity validation](docs/validation-builder-capacity-2026-10-18.md).

On Windows, inspect `AppData/Local/DockerSandboxes/sandboxes/state/sandboxd/daemon.log` for the full cause of a generic container-start error. An EROFS `failed to initialize diskbuf` error can report ENOSPC for a failed temporary-file creation, as described by the [upstream containerd fix](https://github.com/containerd/containerd/commit/1a6bd7020a). `node scripts/diagnose-erofs.mjs` compares the converter with explicit temporary directories using tiny disposable files under `.artifacts`.

During validation on 2026-10-10, expanding the builder to 20g and creating `C:\tmp` did not clear this error. Restarting the daemon with `$env:TMPDIR = $env:TEMP` did, and the full disposable lifecycle test then passed. Restarting can interrupt active sandbox sessions; schedule it deliberately. Set the user environment variable TMPDIR to an existing Windows temp directory for future launches. The Node lifecycle supplies a process-local default on Windows when absent; it cannot change a daemon that is already running.

## Provenance

Derived from [mattjohnson/orca-sbx-recipes](https://github.com/mattjohnson/orca-sbx-recipes), upstream commit `40f210f3f0d390cd66de7923de2d773ea82d9c96`, retaining its MIT license. Runtime assets were copied from the local Teck.Paseo checkout on 2026-10-10 and adapted without modifying that repository. Files under `docs/upstream` describe the original POSIX implementation and are historical references, not current setup instructions.

## Native SSH and local Kubernetes

The integrated [native SSH runtime](native-ssh/README.md) preserves the Run on GUI
workflow and lets Orca manage its guest daemon. It supports a shared project KIND
cluster with isolated worktree deployments and optional application operators. See
[the profile plan](docs/plan-local-kubernetes-delivery.md) and
[isolated validation](docs/validation-local-kubernetes-2026-10-25.md).

## YAML scalar hardening

The vendored YAML 2.9.1 package includes reproducible linear-time scalar patches
for the four CodeQL ReDoS findings. `npm run check` verifies all vendor hashes
offline; `npm run vendor:yaml` is explicit dependency maintenance. See the
[security validation](docs/validation-yaml-security-2026-10-30.md).
## OMP goal/task whiteboard

Agent Office has a pixel whiteboard to the left of the elevator, aligned with
the TV. Click it, use **Whiteboard**, or press **B** to see available native goals and todo progress. Creating a goal is optional.

This read-only view sends sanitized, bounded goal/task titles and blocker
notes through the existing authenticated observer connection. It does not
transmit prompts or tool contents. New OMP sessions use the updated observer;
already running sessions adopt it on their normal reload. Large plans show an
explicit preview notice. See
[validation](docs/validation-office-whiteboard-2026-11-09.md).

