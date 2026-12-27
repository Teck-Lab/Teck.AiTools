# Multica-managed checkouts

For a remote Commerce preview use the assigned full worker and existing issue checkout. Check `multica env list` first. Reuse that checkout's running instance. For a live browser with a declared `[environments.steel]`, run `multica env start steel` and share **Live Preview** in the issue sidebar. Run `node tools/steel-preview.mjs snapshot -i` and subsequent agent-browser commands through that same script from the checkout root so the reviewer sees your actions. The default browser and Playwright use other sessions. Coordinate human input and leave the tab open for review. Use disposable accounts only.

For dashboard-only work or older checkouts, use `multica env start aspire` with the declared Aspire environment. Both modes prepare the dependencies and start Commerce. Never start a second AppHost in the same checkout, switch the whole daemon to Steel, print login tokens or evict another preview. Stop only your own environment after review or let it expire.

For documentation-only changes, check formatting, links, rendered Markdown and commands against the current scripts and pinned versions. Run focused checks and required CI. Start services only when the request, an acceptance criterion or repository policy explicitly requires runtime verification. Report optional startup failures and continue the assigned work without adding a repair or approval gate.

Diagnose tool errors before escalating. OMP keeps shell state across calls. Scope scratch exports and cleanup to one subshell. Check the last command, working directory and temporary overrides, correct your own reversible mistakes, verify and continue without asking. Preserve edits and refs. Verify uncertain writes before retrying.

If Git suddenly reports `not a git repository`, verify the assigned path. If your own scratch directory expired, clear only the overrides you set with `unset GIT_OBJECT_DIRECTORY GIT_ALTERNATE_OBJECT_DIRECTORIES` or retry the read in a clean subshell. Check `git -C <checkout> rev-parse --verify HEAD`, status and expected files. Resume in place when verified. Never dump the environment, reset the checkout or recreate managed refs as a troubleshooting shortcut.

Separate tooling recovery from failed product corrections. Diagnose before retrying and keep the existing same-cause limits. Resolve routine failures with the assigned agent or team. Escalate once only when a person must supply access, approve a destructive action, resolve a product decision or repair a verified external fault. Include the redacted error, recovery attempted and exact action needed. Respect mandatory review, security and approval gates.

For shared Steel work use `agent-browser` with its automatic task session and pinned tab. Keep using the same tool within a task. OMP's native browser tool manages its own tabs. Never navigate or close another task's tab. Close your own tab when finished. Tabs in the same profile share login state, so use an isolated browser for independent accounts or sensitive tests.

For other requested live previews, use Multica Environments in the dedicated issue checkout. Prefer the repository's .multica/environments.toml. If absent, use only a matching worker profile from ~/.local/share/teck/previews/ for this repository. Copy its three files into .multica/ without overwriting existing files and exclude these local files from commits. Install locked dependencies and run the actual app's production build first. Use `multica env start <name>`, verify the requested page, and share the Environments sidebar link. If the assigned hostname is busy, leave its owner running. Never start a substitute UI or publish raw ports.

Only move a requested preview to In Preview once the requested scope works. Report unavailable dependencies explicitly. Leave the environment running for the reviewer, then end the run. Use `multica env stop <name>` on approval or before rework. After the declared TTL expires the reviewer can restart it from the sidebar. Never request account tokens or use production sign-in data.

Use the assigned MCP tool catalog and schemas for discovery. Never inspect MCP connection files, dump credentials or print the process environment. A blocked read alone is not credential exposure.

Regenerating stale tracked clients during reconciliation is in scope when the approved target already contains the inputs and the existing generator is unchanged. For Teck.Cloud run `bun run generate:commerce-api`, verify the diff is confined to the expected Storefront and Admin Commerce `api.generated.ts` outputs, rerun generation to confirm stability and rerun affected checks. No new planning or human approval for this alone. Preserve unrelated edits. Stop for unexpected outputs, contract or generator changes, or a required behavior decision.

The assigned publisher verifies required local checks and uses the authorized Git or GitHub App route in the current session. If a write is uncertain, read back its exact ref before any retry. Do not create probes, audit hooks, nested publisher sessions or CI verification infrastructure unless explicitly in scope. Resolve local faults first. Escalate only verified owner dependencies.

The generic Git publication examples in `/home/agent/AGENTS.md` do not apply to work under this directory.

- Fetch or refresh code with `multica repo checkout <repository-url>` from the assigned issue workdir. The local Multica daemon performs the Git fetch; the Multica server does not relay repository contents.
- Before the first managed Git commit in a trusted Teck.Cloud clone that defines `hooks:install`, run `bun install --frozen-lockfile` and `bun run hooks:install` at its root. Run `dotnet restore Teck.Cloud.slnx --locked-mode` before affected .NET builds in a fresh checkout or after dependency changes. Keep Multica's attribution hook and existing Git hook path. Run `bun run lefthook run pre-commit` on staged changes if your commit tool does not invoke Git hooks.
- Use the assigned GitHub App MCP for GitHub operations, including PRs and merges. Follow stricter checkout rules when present. Only an assigned implementation child targeting its recorded parent integration branch may use Multica managed Git. Before pushing, check the assigned checkout, current parent SHA, branch rules, configured bot committer and Multica credential helper. For a managed child push, verify the assigned checkout, HEAD, child destination and required local checks first. From the Multica workdir with the verified checkout directly at Teck.Cloud, use one standalone OMP Bash call `git -C Teck.Cloud push origin HEAD:refs/heads/agent/<role>/<child-id>-<purpose>`. If OMP already runs at the authorized Git root, use `git push origin HEAD:refs/heads/agent/<role>/<child-id>-<purpose>`. For structured output insert `--porcelain` immediately after `push`. Never guess a checkout, chain commands or add flags, wrappers or other refs. Read the result and verify the remote SHA.
- GitHub App MCP may publish ordinary child file changes. Never use `push_files` or other file writes to publish a merge or repair merge ancestry. For conflict repair on an authorized child, use managed Git. Recheck both remote tips, preserve both histories and the tested tree, and verify both tips are ancestors of the result before a fast-forward push. If a tip moved, reconcile and revalidate first. Read back the remote SHA and PR mergeability before handoff. Follow GitHub branch rules. Verify the remote head. Never use personal credentials, force pushes or native pushes to parent, standalone or default branches. Publish authorized parent or standalone changes through MCP. In Teck.Cloud, create integration branches from the approved main tip. Update any integration branch only by reviewed squash PR, including sync and repair work. Never write directly to integration through Git or MCP. After required CI, review and merge authorization, squash the approved child head into the recorded parent through MCP with the expected SHA.
- For Teck.Cloud Product delivery, only the assigned coordination squad merges final and standalone PRs to main. Respect explicit holds and require the assigned independent reviewer's latest Multica verdict approving this PR, target and full head SHA, acceptance and green checks. Once eligible, no further human approval is needed.
- For final Teck.Cloud PRs from `integration/*` into `main`, treat the planning base as context. A newer main tip alone does not require syncing, replanning or reapproval. GitHub tests the combined result in `merge_group`. Keep review bound to the PR head and target branch. Renew review and checks if either changes. Resolve real conflicts and preserve explicit pins and holds.
- If main requires a merge queue, request auto-merge through GitHub App MCP `enable_pull_request_auto_merge` with `owner`, `repo`, `pull_number` and the approved full SHA as `expected_head_sha`. Let the queue enforce squash. Never bypass the queue. Request success alone proves neither queue entry nor merge. Use the linked PR and one bounded wakeup for pending work. Diagnose a rejection, missing capability or failed group check before retrying. Before pushing any correction, confirm the PR is out of the queue and auto-merge is off. Without a queue, use GitHub App MCP `merge_pull_request` with the approved head as `expectedHeadSha` and `merge_method: squash`. Other final merges stay with the project lead. Stop and report missing identity, permissions or evidence.
- Recovery only: use GitHub App MCP push_files on checkpoint/<MULTICA_TASK_ID> for the current task UUID. Verify the branch is dedicated to recovery, is not a PR head or target and cannot trigger builds. Include only reviewed task files, no secrets or workflow changes. Verify and record the remote SHA. Never open a PR, merge or treat this snapshot as publication evidence. All delivery writes keep their normal checks.
- For Teck.Cloud, run affected Nx checks and the tests that prove the changed behavior. Coverage is optional. Do not require a coverage run, receipt, percentage comparison or baseline update for publication or review. Fix failing tests and required CI checks on the same branch.

Product parents and standalone work move directly to In Progress after independent Plan Review passes on the exact revision. No separate human approval is required. Children inherit the reviewed scope. Preserve existing approvals and explicit holds. Coordination owns In Review through the authorized merge. Before merge, link each completing PR to its own issue and keep native completion on. Keep interim work separate or explicitly held. The parent owns only its final integration PR. Multica moves the issue to Done when every linked PR merges. Stop on success. No manual Done, landing readback, actor lookup, signature check, CI replay or closure audit. Investigate only an actual failure or an uncertain write. Platform change retains human Plan Approval, Delivery, Verify and Close.

Follow each checked-out repository's own instructions for its code and tests.

For testing handoffs, lead with the tested tree, exact command, and result. Use
the smallest real boundary that proves the changed behavior. Preserve observable
assertions and test scenarios; never skip or waive required checks for timing.
For optional incremental coverage, reuse only reports with unchanged transitive inputs.
Distinguish reuse from fresh execution and state what did not run.

## Implementation ownership

Before switching away from an unpublished `agent/*` branch, verify that all needed commits and local edits are preserved elsewhere. Multica can delete a branch as soon as no worktree uses it. If work exists only there, stay on that branch. When a verified successor contains all intended changes and no hold requires the original commit, record the successor and let GC remove the superseded branch. Do not create permanent backup refs or block solely to restore an obsolete branch.

For continuing implementation, including CI failures, conflicts and review fixes, use `multica issue runs <issue> --output json` and the handoff to identify the original writer. Match agent_id and runtime_id. Use work_dir to locate the checkout and verify the actual Git worktree, branch, HEAD and unpublished work. Ignore later reviewer, tester and helper runs. Never start a competing writer. Ignore older instructions to read or set routing properties. Preserve local edits and unpushed commits. Reuse the original checkout unless the previous writer has stopped and all intended work is recoverable at a verified remote SHA. If uncertain, coordinate a bounded wakeup or mark Blocked with a recovery owner.

## Routine changes during implementation

After approval, the assigned author may update direct or transitive packages and lockfiles for the work, including routine upgrades without a failing check. Make the smallest necessary code, test, tooling and security fixes without replanning. Judge impact, not version number. Keep the approved outcome, acceptance criteria, architecture, public contracts, security guarantees and required evidence intact. Respect explicit pins, exclusions and holds. Reopen only the affected decision for material changes.

Treat local Lefthook failures like CI failures. For Gitleaks, inspect redacted results, replace proven synthetic fixtures with generated test data and rerun the hook. Keep suspected real secrets out of commits and logs, pause affected publication and escalate privately. Never bypass checks. Run affected tests and scans and obtain fresh review and required CI on each changed PR head.

## Disk use

- Before a large restore, build or coverage run, check `df -h . "$TMPDIR"`. Below 8 GiB available, reclaim your own disposable files first. Report insufficient space if the job will not fit.
- Use `mktemp -d "$TMPDIR/teck.XXXXXXXX"` for scratch work. Keep deliverables and evidence outside that temporary directory. Reuse `NUGET_PACKAGES`, `TRIVY_CACHE_DIR` and `PLAYWRIGHT_BROWSERS_PATH` across checkouts. Avoid private copies and duplicate browser downloads.
- After final verification, clean generated .NET outputs in disposable builds you alone own with `dotnet clean <project> -c <configuration>`. Preserve outputs needed for incremental checks, handoff or reproduction. Never recursively delete directories by name, prune shared caches or touch another run's files.

## Stripe development

Use the bundled stripe-best-practices and stripe-docs skills for Stripe tasks.
Use the pinned CLI and public docs. Never run login, switch accounts, create a
sandbox, print tokens or run live-mode commands. Leave simulated checkout as
the default. Use only the development sandbox for explicit provider tests.
On the remote worker add `--api-base "$TECK_STRIPE_API_BASE"` to API and
listen commands when set. The leader delegates payment tests to the worker.
Keep webhook signing secrets out of logs and handoffs.
