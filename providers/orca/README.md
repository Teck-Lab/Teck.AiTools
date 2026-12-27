# Teck.Orca

One plugin provides one persistent Docker Sandbox per Orca project, shared by its worktrees, with OMP and optional local KIND. For first use choose **Create project sandbox** in the GUI **Run on** picker. The plugin registers a persistent **<project> sandbox** SSH target automatically; select that target for additional workspaces. Orca connects over Docker's native SSH and manages its guest daemon.

The existing native SSH plugin connects Orca Desktop to the sandbox. Use the
Orca orchestration skill for local work and the built-in browser for interactive
previews. A connected desktop can show an app running on sandbox localhost.
Use `orca(action=browser_preview, url="http://localhost:5173/", focus=true)`
when asked to show a running app. Keep Playwright for automated tests. No Multica daemon or second plugin is required.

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

### Run a local stack

Ask OMP in the sandbox to start Aspire and report the live URLs. The coordinator
assigns one runtime operator on the task model in the current workspace. The
operator checks for a running stack and handles startup and verification directly.
It can run Bash, so the no-edit instruction relies on agent compliance.
Implementation still requires the regular executor.

Local operator startup and reporting skip native goals by default. Login
checks require an explicit request. Delivery work keeps native goals.
For explicit per-session token caps set
`TECK_ORCA_GOAL_TOKEN_BUDGET` for the coordinator and/or
`TECK_ORCA_WORKER_TOKEN_BUDGET` for each new worker before starting the
coordinator. Both are optional positive integers. Omit them to leave new goals
uncapped by this extension. Existing goals and assignments retain their limits.

### Coordinate across project sandboxes

Create one workspace in each project first. In a **local Orca Desktop workspace**
terminal with OMP configured, use the installed plugin folder for this session
only. In PowerShell, set `$plugin` to the folder containing `orca-plugin.json`.

```powershell
orca host list --json
omp -e "$plugin/host/runtime/desktop-coordinator.mjs"
```

The desktop runs the coordinator with its own model. Remote workers use the
plugin's sandbox model roles. Both servers must be paired to the coordinator.
Each sandbox normally sees only itself. No agent needs access to a sibling VM's
filesystem, credentials or Docker socket.

For a read-only test, ask the coordinator to list `project_targets` first. Once
both project IDs appear, try this prompt.

> In one Run, dispatch a read-only researcher to each of Teck.Cloud and
> Teck.GitOps on their own project sandboxes with workspace_key "routing-demo".
> Report the project, branch, HEAD and Dispatch ID from each. No file edits,
> GitHub writes or publication. Release the workers after their reports.

Expect two Dispatch IDs and separate worktrees. A follow-up using the same
project and key should reuse that project's idle checkout.

Each feature keeps one executor child worktree per canonical GitHub issue, or
stable `workspace_key` for work without an issue. Follow-ups and retries reuse
that checkout, even across Runs or after its terminal has been released. Active
or uncertain ownership blocks another executor; legacy duplicates require an
explicit canonical child choice after reconciling changes. Planned parallel lanes
need a stable `parallel_key` and a `parallel_reason` with file ownership and
dependencies. Use implementation-worker (DeepSeek Max) by default, implementer (Sol High) for complex changes and senior-implementer (Astra High) for exceptional complexity. Start OMP in the verified Git root. Give each writing helper isolated: true, the starting HEAD and disjoint files. The parent inspects and integrates the patches. Report an isolation failure without falling back to shared writes.
Integration has its own stable issue/task key; final review and publication target
that resulting child. The coordinator checkout remains isolated from editing.
These checks govern managed dispatch, not arbitrary manual shell commands.

Dispatch labels default to issue number, role and a short task description, for
example `#906 · Executor · Verify Billing finalize`. An optional `title` supplies
the concise description; otherwise the first objective line is used. New child
names include a readable slug and short unique suffix. The adapter labels only
a verified worker pane and may replace an unshared generic worker tab title;
custom/shared tabs are preserved. Naming is bounded and never replaces the
dispatch receipt or authorizes launching another worker if desktop routing fails.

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
opening in Panel settings. Confirmed Orca coordinators sit in the office with their
native OMP helpers. Dispatched workers keep separate desks in their project's
Docker/cloud pod, with their own native helpers beside them. Physical sandbox
identity is retained. The inspector shows role, Run, Task, Dispatch and issue;
selection highlights the native family and workers sharing its Run. Unbound
sessions remain in the cloud area.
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

## Feature workflow and OMP agents

Every implementation/fix remains GitHub-tracked. After read-only diagnosis,
default to one issue containing the approach, acceptance criteria and validation.
Use execution sub-issues only for distinct deliverables with separate acceptance
criteria and a concrete benefit from ownership, parallelism, dependencies, or
tracking blocked and ready work independently. Risk, file count and helper/review
sessions alone do not require sub-issues. See the canonical
[issue decision rule](runtime/omp/skills/github-execution-planning/references/issue-structure.md).

The lead coordinates planning and acceptance. Native OMP task/wait helpers are
available to delivery roles. Use Orca task-role workers for independently owned visible
checkouts. Each executor starts a real `implementation-worker` turn before
implementation: one focused helper for a small change, or a parallel wave with
disjoint file ownership for independent parts. Helpers perform RED/implementation/
GREEN; the parent integrates and verifies acceptance and test evidence.
Both single issues and multi-deliverable features use
one independent final review by default, at medium effort. Early targeted reviews
and high effort are reserved for concrete risks or required contract gates;
correction reviews focus on the fix and affected interactions. Independent work
continues while a stable checkout is reviewed. Verify the exact reviewed snapshot
through the reviewer/publication worker reports and use one canonical PR through
GitHub MCP. Explicit narrower user instructions
apply; merging still requires separate authorization. See
[review gates](runtime/omp/skills/orca-feature-workflow/references/review-gates.md).
The independent reviewer uses parallel `correctness-reviewer` and `security-auditor`
helpers for code/deployment changes, validates their findings and owns one verdict.
This works through the existing model route without requiring native `/security`
OAuth authentication or personal `gh` access for PR review.

Every new feature/behavior needs automated behavioral tests; bug fixes need a
reproducing regression. Use test-first RED/GREEN cycles and preserve assertions.
Compare base and candidate line/branch coverage with matching tooling and filters:
affected modules and measured project/repository aggregates must not decrease.
Increase meaningful coverage when adding behavior; do not game thresholds, ignores,
filters or assertions. Missing reports remain unresolved evidence. See the
[test-first and coverage contract](runtime/omp/skills/orca-feature-workflow/references/testing.md).

The `implementation-worker` preset enables nonblocking Supervisor (every three
turns) and Architecture (every turn) advice. Security, Fixer and Final reviewer
stay off unless requested. Coordinators, reviewers and read-only review helpers
keep background advisors off by default. Native task helpers reuse the parent's
automatic memory state. The independent review owns acceptance.

A whole-task blocker stays on the existing issue with evidence, owner and resume
condition. Split blocked/ready deliverables only when independent tracking is
useful. A prerequisite outside the feature can remain an external blocking issue;
parentage and dependency are separate relationships. Temporary tool/test failures
are diagnosed before creating additional work.

Context loading is role- and stage-specific: the compact shared RULES.md routes
to orca-feature-workflow; leads load planning, worker, review and publication
guidance at their action gates. Assigned executors/reviewers consume the existing
Dispatch rather than repeating coordinator planning. Full official Orca guides
remain bundled; placement/recovery references, label catalogs and PR-stack
mechanics load only when needed.

The existing OMP modelRoles mappings remain in place. The default/plan session coordinates planning and acceptance. It can delegate canonical issue/sub-issue/dependency writing to a verified Orca planner on the existing slow role, then check returned IDs and records before dispatch. Researchers remain read-only; one writer owns the plan at a time. Delivery roles can use native OMP task/wait helpers as needed, including planners, researchers, executors and reviewers. Unrestricted eval is executor-only; it does not provide a read-only delegation boundary. Canonical execution issues/sub-issues use tracked Orca executors with bounded goals; their native helpers support that owner. Native helpers use OMP's own lifecycle and return to their parent; the parent owns scope, evidence and final acceptance. The coordinator's native goal matches the authorized milestone/delivery scope, while each Orca worker owns its bounded goal. Apply the same planning/dependency-wave pattern within sub-issues, creating durable sub-sub-issues only when independently trackable work warrants them. Explicit independent reviews replace periodic WATCHDOG loops. See [goals and milestones](runtime/omp/skills/orca-feature-workflow/references/goals-and-milestones.md). The sandbox bundles `orca` and `orca-ide`, routed to Orca's managed guest runtime and user-data directory.

After accepting a settled worker report, the coordinator releases that worker's owned terminal through Orca, preserving its child worktree and archived output. Immediate follow-up work can reuse the terminal; keeping it alive otherwise requires an explicit user request. Keeping worktrees or forbidding workspace deletion does not request terminal retention. This policy is in Teck's shared OMP rules and its own workflow skills; the official Orca skill snapshots remain unchanged. Existing sandboxes retain their installed workflow until updated. After current work finishes, close OMP sessions and use Teck sandbox ? Updates ? Update for the project, then reopen OMP. Session history and project files are preserved; the reconnect command alone does not update workflow rules.

Issue classification and agent status follow the repository's live types and
label conventions, with [Teck.Monorepo guidance](runtime/omp/skills/github-execution-planning/references/issue-classification.md)
for technology, security severity, intake, execution and human PR review. Closed
issues stay outside the active queue; human cleanup does not mean successful
completion and does not trigger historical relabeling or reopening.

The [complete Teck.Monorepo label catalog](runtime/omp/skills/github-execution-planning/references/teck-monorepo-labels.json)
supplies names and descriptions when MCP cannot list all labels. Agents verify
selected labels through live MCP lookups before adding them. To refresh the dated
snapshot from the host, run `npm run bundle:labels`, then build and setup; the
refresh reads GitHub through the host's existing gh login and changes no labels.
Ordinary builds stay offline. New feature sandboxes receive the updated catalog.

Refresh the packaged CLI/orchestration guides deliberately with `npm run bundle:skills`, then build and setup. Normal builds use the checked-in snapshots and do not need a running Orca instance. Live execution-host guides take precedence when available.

The sandbox also includes the official `keycloak-auth-services` and
`keycloak-administration` skills, including their topic references and upstream
licence. These guide .NET authentication, Authorization Services, Organizations,
the Admin SDK and Keycloak administration. Use the upstream library for supported
integration features; application tenant isolation and cache freshness remain
application responsibilities. `runtime/omp/keycloak-skills.json` records the
pinned upstream commit and file hashes. Refresh deliberately with
`npm run bundle:keycloak-skills`, then build the plugin. Normal builds use the
offline snapshot. Existing sandboxes receive the skills through the sandbox
Updates action; reopening an OMP session loads the updated skill set.

The bundled official Orca CLI and orchestration guides are refreshed from 1.4.323. For direct OMP launches, use `orca agent launch --agent omp --surface terminal --model <role-model> --json` with the intended worktree selector. Supervised `orchestration worker-start` has no `--surface` flag; follow its receipt and use `worker-read --source auto`.

OMP runs in sandbox-backed Orca terminals. Orca's managed SSH daemon supplies filesystem, Git, terminal and orchestration services. This plugin does not translate Paseo's OMP JSONL RPC into Orca's structured UI protocol.

For live OMP helper tracking, use terminal mode. In the [1.4.317 sandbox tests](docs/validation-orca-317.md), the managed server launched OMP chat via ACP, but the desktop CLI refused a remote chat launch and the chat roster omitted running helpers.

Orca workers and OMP native `task` subagents have different lifecycles. Orca-created workers can have their own parent-linked worktrees, sessions and GUI cards. OMP native subagents remain inside their parent's OMP session; they do not automatically create Orca cards or worktrees. Orca has hooks/transcript readers for some subagent activity, but this plugin does not promise separate live structured panes for those children. The bundled Orca skills explain when to create an Orca worker for visibility.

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

## Coordinated OMP goals

Existing OMP model roles are retained. The coordinator owns the authorized
GitHub milestone/delivery goal, canonical issue plan and final acceptance. Orca
Tasks/Dispatches provide visible workers with independent sessions/checkouts.
Canonical execution issues/sub-issues retain tracked Orca executors with bounded
goals. Native OMP task/wait helpers are available to the planner, researcher,
executor, reviewer and coordinator. OMP owns those helpers' lifecycle; their
parent owns scope, evidence and acceptance. Native helpers do not each need an
Orca Dispatch or GitHub issue.

Apply planning and dependency waves recursively inside sub-issues. Create
sub-sub-issues for independently trackable deliverables, then start all ready
branches within configured capacity. For 1 -> {2,3} -> 4, accept 1 before starting
2 and 3 in parallel; start 4 when its actual prerequisites are accepted. Direct
coordinator tool calls remain scoped; native delegation follows the parent brief
and is not an OS isolation boundary. Independent deliverable/integration reviews
replace periodic WATCHDOG loops and per-helper full reviews. See the
[runtime workflow](runtime/omp/skills/orca-feature-workflow/references/goals-and-milestones.md).

The unified plugin uses the Orca desktop-managed server over native
SSH. Compatibility images retain Orca 1.4.323 and Node 24.22.3. All image paths
pin OMP 19.8.14 and Bun 1.4.4. See the
[release changes and validation](docs/validation-orca-317.md).

## Planner-owned issue decomposition

The orchestrator can assign a verified Orca planner on the existing slow model
role to create/reuse execution children and real dependencies. One writer owns
the canonical plan at a time; the orchestrator checks returned IDs and evidence
before dispatch. Researchers/native planning helpers remain read-only. A missed
blocker triggers reassessment of only the affected scope while unrelated work
continues. See the [planner validation](docs/validation-planner-decomposition-2026-10-30.md)
and the standalone [issue-flow diagram](issue-flow.html).

## YAML scalar hardening

The vendored YAML 2.9.1 package includes reproducible linear-time scalar patches
for the four CodeQL ReDoS findings. `npm run check` verifies all vendor hashes
offline; `npm run vendor:yaml` is explicit dependency maintenance. See the
[security validation](docs/validation-yaml-security-2026-10-30.md).
## OMP goal/task whiteboard

Agent Office has a pixel whiteboard to the left of the elevator, aligned with
the TV. Click it, use **Whiteboard**, or press **B** to see the selected
orchestrator's native goal, todo phases, progress, blockers and connected Orca
assignments with GitHub issue links. Concurrent orchestrators have separate
boards. Goal completion, todo completion and worker activity remain distinct.

This read-only view sends sanitized, bounded goal/task titles and blocker
notes through the existing authenticated observer connection. It does not
transmit prompts or tool contents. New OMP sessions use the updated observer;
already running sessions adopt it on their normal reload. Large plans show an
explicit preview notice. See
[validation](docs/validation-office-whiteboard-2026-11-09.md).

