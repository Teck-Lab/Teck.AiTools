# Multica on two long-lived Docker Sandboxes

This provider publishes an OCI kit for long-lived **Docker Sandboxes (`sbx`)** and **Linux Docker worker images** for the existing Teck.Coolify Multica stack. Each worker registers OMP as a built-in Multica runtime and can serve several projects. The shared tools include the pinned Claude Code CLI.

The sibling [Teck.Coolify Multica stack](https://github.com/Teck-Lab/Teck.Coolify/tree/main/src/multica) runs the web/API service and can start the Docker worker with its `worker` Compose profile.

## Docker worker images

The [publication workflow](../../.github/workflows/publish-multica-containers.yml) builds the matching Linux amd64 worker, Headroom and Chromium images from the same staged components as the sandbox kit. Use a single `sha-<full AiTools commit>` tag for all three images. The worker runs the Multica daemon and launches OMP locally. OMP connects to Headroom and Chromium on loopback. The installed `agent-browser` CLI uses that same Chromium service. The worker's Docker CLI connects to the Docker-in-Docker service over a shared Unix socket.

For a local build, run from the repository root in a Linux shell with Buildx:

```sh
stage="$(mktemp -d)"
node providers/multica/scripts/kit-source.mjs --out "$stage" >/dev/null
cp -R providers/multica/container "$stage/container"
(cd "$stage" && docker buildx bake --file container/docker-bake.hcl --load)
```

Use `MULTICA_WORKER_IMAGE_TAG=local` on the same Docker Engine to try these images. Configure the worker credentials and activation in the Coolify stack.

## Create directly from the published image

Prerequisites: Docker Sandboxes `sbx` with v3 kit support, a reachable self-hosted Multica service, a healthy LiteLLM gateway, and host-side `litellm` and `hindsight` service secrets (`sbx secret set litellm` and `sbx secret set hindsight`). Use a LiteLLM virtual key that permits `gpt-6.2-sol`, `gpt-6.2-astra`, `deepseek-v4.1-flash`, and `gpt-6-luna`. Approve the bindings to `litellm.tecklab.dk` and `hindsight-api.tecklab.dk` when prompted. Store a Multica PAT once as a global Docker custom secret. Enter it at the prompt; do not put it on the command line:

```powershell
sbx secret set-custom --host multica.tecklab.dk --env MULTICA_BOOTSTRAP_PAT --placeholder 'mul_{rand}'
```

The `mul_` prefix is required by Multica's token login. The host proxy substitutes the real PAT only when the placeholder appears in a request header to `multica.tecklab.dk`. Use a PAT created under **Settings → API Token**. This kit pins Multica CLI v0.13.0. The shared mixin pins official `@oh-my-pi/pi-coding-agent@19.0.1`, `@anthropic-ai/claude-code@2.1.330`, and `@debugmcp/mcp-debugger@0.26.0`.

The sandbox daemon allows up to 20 concurrent Multica runs, matching Multica's default. Agent-level concurrency settings can still impose a lower limit. Runs beyond the available slots stay queued until a slot is free.

Use the digest-pinned OCI set from the successful [kit release](https://github.com/Teck-Lab/Teck.AiTools/actions/workflows/publish-kits.yml). No Teck.AiTools checkout, downloaded script, or local kit build is needed. On PowerShell, preserve the JSON quotes when allowing GHCR:

```powershell
sbx settings set kit.allowedSources '[\"docker.io/\",\"dhi.io/\",\"ghcr.io/teck-lab/\"]'
& { $name = 'teck-multica-omp-1'; $daemonId = '<stable-uuid>'; sbx create --name $name --skills off --env "TECK_MULTICA_SANDBOX_NAME=$name" --env "MULTICA_DAEMON_ID=$daemonId" --kit-arg appHost=multica.tecklab.dk --kit-arg serverHost=multica.tecklab.dk 'ghcr.io/teck-lab/teck-aitools-multica@sha256:<published-digest>'; if ($LASTEXITCODE -ne 0) { throw 'Sandbox creation failed' }; sbx run --detach --name $name; if ($LASTEXITCODE -ne 0) { throw 'Sandbox start failed' } }
```

Replace `<published-digest>` with the digest from the release summary and `<stable-uuid>` with a UUID generated once per sandbox (or the existing value from `multica daemon status --output json` when replacing a sandbox). Reuse that UUID for every replacement. Multica keys the runtime by daemon ID, not device display name; retaining the ID preserves existing agent runtime bindings. The second line is one PowerShell command: it creates one long-lived sandbox without a host workspace mount or `sbx-kit-builder` and starts it. The startup hook signs in through the Docker-managed placeholder without an `sbx exec` login. The real PAT does not appear in the command, OCI image, or guest config. To create a second sandbox, use a different name and UUID. To reuse one, run `sbx run --detach --name teck-multica-omp-1`. If the GHCR package is private, configure an `sbx` registry credential before creation.

Optional `--cpus 8 --memory 16g` sets size at creation. The image still takes disk space when pulled and each sandbox has its own writable state.

## Developer-only local source build

This is for changing and testing the kit sources. Running the published image above does not use it. From this directory, run:

```sh
node scripts/pool.mjs ensure \
  --app-url https://multica.example.com \
  --server-url https://multica.example.com
```

Replace the example URLs with the Coolify deployment HTTPS origins. Both may share one hostname; Multica handles its WebSocket route itself. Without `--kit-ref`, the command stages shared kit sources temporarily, validates them, checks the shared kit builder's free space, and builds the kits locally before creating missing sandboxes. Repeat the command to reuse the same two sandbox IDs.

Ownership records live under the local `Teck.AiTools/multica` app-data directory. If a name exists without a matching record, or an owned sandbox disappears or changes ID, the command stops instead of adopting/replacing it. It never removes a sandbox, volume, or kit builder. Staged kit files are removed after the local create operation; shared source files stay in this repository.

## Authenticate and connect the sandbox

The image configures the Multica app and server URLs from the two kit arguments during creation and on every later start. The background hook reads the Docker custom-secret placeholder, verifies it through Multica's token login, and saves only the placeholder in the guest CLI config. It waits for Headroom readiness and a loaded Kompress model before starting the daemon, then retries if Multica is temporarily unavailable. The model is downloaded and validated during the image build, then loaded from the image without Hugging Face access at runtime. Future sandbox recreations reuse the host secret automatically. The daemon normally appears shortly after sandbox startup. LiteLLM is the sole model gateway. Sign in to the ChatGPT subscription once on the LiteLLM server.

Check `sbx exec -u agent teck-multica-omp-1 multica daemon status`. Multica **Runtimes** should show the sandbox computer with OMP. Create or edit Multica agents and bind them to that runtime. Project resources select the repository; Multica's run directories and caches live in each sandbox and follow [Multica's retention rules](https://multica.ai/docs/daemon-runtimes).

Before switching agent models, check `sbx exec -u agent teck-multica-omp-1 curl -fsS http://127.0.0.1:8787/readyz`, `sbx exec -u agent teck-multica-omp-1 curl -fsS http://127.0.0.1:8787/debug/warmup` (Kompress status must be `loaded`), `sbx exec -u agent teck-multica-omp-1 rtk --version`, and one OMP request each on `litellm/gpt-6.2-sol` and `litellm/deepseek-v4.1-flash`. After an OMP bash call that RTK recognizes, `rtk gain` should record the rewrite. Check Headroom and LiteLLM logs for actual forwarding and the OpenCode Go session header. Existing Multica agent **Model** fields are explicit; update them to the direct `litellm/<model-id>` values in the setup guide. An image replacement alone does not change those fields.

## OMP configuration and credentials

The custom DeepSeek entry in `models.yml` sends `x-litellm-session-id` and supports `reasoning_effort`. LiteLLM's `opencode_go` adapter rejects that field unless the request also carries `allowed_openai_params: [reasoning_effort]`; OMP supplies it through `compat.extraBody`. The task and designer roles select `deepseek-v4.1-flash:max`, and the model's default effort is `max`. DeepSeek maps `xhigh` to `high`, so use `max` for its highest setting. LiteLLM's configured Luna fallback retains the requested effort because its fallback target has no parameter override. For a route check, send a small `deepseek-v4.1-flash` request with a stable `x-litellm-session-id`, `reasoning_effort: max`, `allowed_openai_params: [reasoning_effort]`, and `disable_fallbacks: true`; verify the response model and `x-litellm-model-group` are DeepSeek.

The sandbox bundles [`ui-sdk`](https://github.com/vercel-labs/ui/tree/d5c6249e1a0b1df47334d3012180bfba9b9374ec/packages/core/skills/ui-sdk), [`ui-ux-pro-max`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/8db36338810d0942567b97ce439affd1619fcf31/.claude/skills/ui-ux-pro-max), and [Unslop by Damir Sokolovsky](https://github.com/heydamir/unslop/tree/620163eedb3529d9cd23a3994ed8d287d06f760d/skills/unslop), including their references, scripts, assets, and licenses. OMP discovers them from `~/.omp/agent/skills`; Claude Code has the same pinned versions in `~/.claude/skills`. The UI/UX search examples use the sandbox's `python3` and installed OMP skill path.

The image stages a Multica-specific OMP model catalog with LiteLLM as its only provider. The default orchestrator uses `litellm/gpt-6.2-sol`; researcher uses `litellm/gpt-6.2-astra`; executor uses `litellm/deepseek-v4.1-flash`, with `gpt-6-luna` as the LiteLLM fallback. The judge and small roles use `litellm/gpt-6-luna` directly. The free DeepSeek V4.1 Flash route is excluded: its 200k context is below observed executor requests. Headroom listens only on sandbox loopback and forwards to LiteLLM. OMP sends `x-litellm-session-id` on this provider; LiteLLM forwards it to OpenCode Go as `x-opencode-session`. RTK's OMP extension reduces shell output before it enters the conversation; its config excludes `git commit`, `git push`, and `gh` from automatic rewriting. The shared config still provides native Hindsight memory with automatic recall and retention, bank `teck`, and per-project tagged scoping. The reusable OMP skills are installed in `~/.omp/agent/skills`, where OMP and Multica's **Copy from runtime** discover them. The Orca-only Agent Office skill, Orca orchestration extension, and direct MCPHub config are excluded. Multica handles agent and issue orchestration and supplies each run's assigned MCP configuration.

The image installs the Multica Agent Office OMP bundle at `/home/agent/.local/share/agent-office/omp`. Set each Multica OMP agent's custom arguments to include `--extension /home/agent/.local/share/agent-office/omp`; preserve its existing arguments. The bundle reads `/home/agent/.config/agent-office/producer.json` by default, or the path in `AGENT_OFFICE_CONFIG`. Provision a distinct owner-only producer file for each sandbox and its matching source in the Agent Office observer. The image contains no observer token. A background sampler reports sandbox cgroup CPU and memory plus workspace disk usage every 15 seconds after that file exists, even when no agent is running. The observer and signed Multica plugin bridge are deployed separately; install the plugin's new issue and sidebar panels into the workspace to view the data in Multica. See the Agent Office fork's `docs/MULTICA-PLUGIN.md` for observer and plugin configuration.

The Multica mixin installs `WATCHDOG.md`, `WATCHDOG.yml`, and a `quality-reviewer` task agent in OMP's user directory. The enabled Implementation watchdog checks drift every third turn when a Multica OMP agent has the custom argument `--advisor`; the shared config leaves advisors off otherwise. Architecture, Security, Fixer, Final reviewer, and Release are disabled presets for explicit invocation and use `litellm/gpt-6.2-sol`. They do not replace Hopper's independent verdict. OMP's bundled `reviewer` and `security-reviewer` remain available. A Multica review agent should dispatch those two and `quality-reviewer` against the same exact change, then consolidate one verdict. In print/JSON mode, `/review` can launch a single built-in review, but it has no interactive target menu. Add `--wait-async` to Multica agents' custom arguments so background task agents finish before the headless run exits. The [setup guide](../../docs/multica-software-factory-setup.html) gives the exact agent and workflow fields.

Use OMP task subagents by default for substantive, bounded work inside a Multica run. The Multica OMP config prefers task delegation and enables per-task isolation. Spawn writing helpers with `isolated: true`; OMP gives each a separate workspace, then applies successful changes to the parent checkout. Independent helpers can edit and build concurrently when their files and external effects are disjoint. Helpers without `isolated: true` still share the parent checkout and must not write or build concurrently there. The parent integrates the results and owns assembled checks, Multica and GitHub writes, publication, and the final outcome. `--wait-async` waits for owned helpers; it does not serialize them or create Multica child runs.

The Multica-specific OMP config disables OMP's built-in `github` tool. Its `pr_push` uses local Git transport and requires a prior `pr_checkout`; it is not GitHub MCP publication. OMP's MCP support remains enabled. Code publishing must use the assigned Github MCP server's `create_branch`, `push_files` (or single-file/deletion tools), and `create_pull_request`, followed by remote tree and signature verification. The MCPHub GitHub App needs repository Contents and Pull requests write access. If those MCP tools or permissions are absent, the agent reports the exact missing capability instead of falling back to `git push`.

Teck.Cloud source and test MCP writes are guarded by an OMP `tool_call` extension. Run `node /usr/local/share/teck-multica/coverage-preflight.mjs <checkout> <target branch>` after the final edit; it installs missing locked Bun dependencies, runs the complete coverage ratchet, raises the baseline only on an improvement, and records the checkout's content fingerprint. The extension checks that fingerprint, branch, and published file bytes before allowing `push_files`, `create_or_update_file`, or `delete_file`. A changed checkout requires a new preflight. Documentation-only writes do not require coverage. The sandbox includes Node 24.18.0 for Teck.Cloud; `node_modules` remains checkout-local and is installed on demand. Nx affected checks are faster feedback, but they cannot be compared with the existing full-suite coverage baseline.

The kit installs `/home/agent/multica_workspaces/AGENTS.md` above every managed issue checkout. It explicitly supersedes Docker Sandbox’s generic Git publication examples there: `multica repo checkout` fetches through the local daemon, while commits and PRs use the assigned GitHub App MCP. This scoped instruction is installed on sandbox creation, so a new sandbox gets the same rule without modifying Docker’s `/home/agent/AGENTS.md` by hand.

Claude Code is installed as `claude` alongside OMP. Its `teck-code-tools` plugin is registered for the sandbox user during kit installation. The plugin connects Claude Code's native LSP support to the language servers in the shared devtools kit and exposes the `mcp-debugger` MCP server for local JavaScript and .NET breakpoint debugging. Run `claude plugin details teck-code-tools` to inspect the installed components. Claude Code requires its own login or API configuration; the OCI image contains no Claude credential. Installing the CLI does not register it as a Multica runtime.

The base image includes `clangd` and GDB for OMP's built-in C/C++ language server and DAP debugger. Check them in a newly created sandbox with `clangd --version`, `gdb --version`, and `gdb -i dap --help`. For useful Unreal C++ navigation, provide `compile_commands.json` with paths visible inside that sandbox. GDB can debug Linux programs launched there; debugging the Windows Unreal Editor process requires a debugger on the Windows host.

Docker Sandbox supplies `LITELLM_API_KEY` and `HINDSIGHT_API_TOKEN` to OMP as proxy-managed placeholders. Its host-side service secrets are substituted into requests to their respective domains; the real keys are not stored in the OCI image or guest. This applies to normal agents and Multica's temporary Agent Builder. Remove `LITELLM_API_KEY`, `HINDSIGHT_API_TOKEN`, and obsolete `OMNIROUTE_API_KEY` values from Multica agents' **Environment variables** so old per-agent values cannot override the Docker placeholders. `MULTICA_LLM_API_KEY` in Coolify powers only server-side assists. The separate global `MULTICA_BOOTSTRAP_PAT` custom secret authenticates the sandbox daemon to `multica.tecklab.dk` and does not replace an agent run's task-scoped `MULTICA_TOKEN`.

Multica's **Let AI write it** Agent Builder runs as a separate, temporary OMP agent. It does not inherit the environment variables of an existing agent or the draft agent, and `MULTICA_LLM_API_KEY` is not forwarded to it. The Docker-managed LiteLLM service credential is available to this temporary run as well.

The installed OMP extension forces `hide_secret: true` on GitHub secret-scanning alert reads, including `xd://` device calls. This keeps matched credentials out of normal OMP tool results. Claude Code and other MCPHub clients must pass `hide_secret: true` themselves.

For new Product delivery parents with same-repository implementation children, the approved Multica plan records one persistent parent integration branch from the default branch. Each child publishes a separate branch from that parent branch and opens its PR into the parent branch with a non-closing `Refs` reference. The parent coordinator owns one integration PR into the default branch with `Fixes` for the parent GitHub issue. Child merge verification and final parent-head CI remain separate gates; the parent reaches Done only after the integration PR merges. Existing PR bases are not changed implicitly. On failed CI, agents inspect the exact Actions log and related code-scanning, secret-scanning or push-protection, and Dependabot alerts through the assigned GitHub MCP server. They match alerts to the failing revision, avoid exposing matched secrets, and dismiss only with evidence and repository authority. The seven live agents and Product delivery workflow were updated on 2026-11-28; rebuilding the image does not update Multica's stored agent instructions.

## MCP servers managed by Multica

The image allows outbound access to `mcp.tecklab.dk` and common Anthropic, OpenAI, OpenRouter, and Gemini API endpoints. For MCPHub, add the required remote servers under **Settings → MCP servers**, then assign them on each OMP agent's **MCP** tab. The URLs are `https://mcp.tecklab.dk/mcp/github`, `/mcp/github-projects`, `/mcp/firecrawl`, `/mcp/searxng`, and optionally `/mcp/hindsight`. Give each entry an `Authorization: Bearer <server-scoped MCPHub key>` header. GitHub Projects is a separate server and needs its own key; the official GitHub server's feature flags are configured on MCPHub, not in its client URL. The Hindsight MCP server offers explicit tools; OMP's native Hindsight memory above handles automatic recall and retention directly through `hindsight-api.tecklab.dk`. Multica sends assigned server configurations to OMP for each run. The shared OMP `mcp.json` is not included in this image, so it cannot override Multica-managed entries. `MCPHUB_API_KEY` is not needed in agent environment variables for these managed MCP entries.

The Orca orchestration extension manages Orca Dispatches and issue-owned Orca child worktrees, so it does not belong in a Multica runtime. Multica handles its own run checkouts and native issues/sub-issues. Its GitHub App integration links pull requests to **Multica** issue IDs; it does not synchronize GitHub Issues. To create or update **GitHub** issues, sub-issues, blockers, and projects, assign the `Github` and `Github-Projects` MCPHub servers to the relevant Multica OMP agent. The MCPHub GitHub server is configured with `issues_granular` and `issue_dependencies`, which expose those relationship operations. No Orca OMP extension is needed for that access; the agent should discover the available MCP tools before using them.

## Kit composition

`scripts/kit-source.mjs` stages the shared base image and OMP, development tools, browser, Kubernetes, a provider-local LiteLLM credential mixin, non-secret OMP model catalog/config, and reusable skills from `../../shared`. The provider-local MCPHub mixin grants MCPHub network access through Multica and binds Docker's native Hindsight credential. The provider adds a generic base descriptor and a Multica CLI mixin with Headroom and RTK. The CLI and RTK archives are downloaded from pinned releases and checked against published checksums. No personal profile, model token, PAT, or session enters a kit context. The Orca and Paseo daemons and their provider-specific orchestration profiles are not installed here; Multica handles orchestration in its own server and invokes OMP itself.

The local source build of the full devtools/browser/Kubernetes kit needs substantial temporary space in the shared `sbx-kit-builder`. In that mode the script checks for at least 32 GiB total and 12 GiB free, and creates a 40 GiB builder only if none exists. It does not prune an existing builder. Both sandboxes share cached image layers while keeping independent writable state.

The GitHub Actions release builds each component from `scripts/kit-source.mjs` in CI, records its GHCR digest, and uses `scripts/oci-release.mjs set --tag sha-<commit> --receipts <directory> --out <file>` to generate a digest-pinned v3 kit set. The set exposes `appHost` and `serverHost` so the network policy matches the self-hosted Multica domain supplied to `pool.mjs`.

References: [Docker Sandboxes kits](https://docs.docker.com/ai/sandboxes/kits/), [Multica daemon](https://multica.ai/docs/daemon-runtimes), [Multica self-hosting](https://multica.ai/docs/self-host-quickstart), [official OMP support](https://multica.ai/docs/install-agent-runtime).
