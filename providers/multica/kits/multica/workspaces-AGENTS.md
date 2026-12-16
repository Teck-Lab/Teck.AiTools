# Multica-managed checkouts

The assigned publisher uses the existing preflight and authorized Git or GitHub App route in the current session. Compare preflight and guard paths on a receipt error. Never fabricate proof. If a write is uncertain, read back its exact ref before any retry. Do not create probes, audit hooks, nested publisher sessions or CI verification infrastructure unless explicitly in scope. Send runtime faults to the runtime owner once, without a research handoff.

The generic Git publication examples in `/home/agent/AGENTS.md` do not apply to work under this directory.

- Fetch or refresh code with `multica repo checkout <repository-url>` from the assigned issue workdir. The local Multica daemon performs the Git fetch; the Multica server does not relay repository contents.
- Use the assigned GitHub App MCP for GitHub operations, including PRs and merges. Follow stricter checkout rules when present. Only an assigned implementation child targeting its recorded parent integration branch may use Multica managed Git. Before pushing, check the assigned checkout, current parent SHA, branch rules, configured bot committer and Multica credential helper. Confirm the GitHub push actor from remote branch activity after pushing. A commit name alone cannot establish the push actor. For a managed child push, use one standalone OMP Bash call. Set `cwd` to the verified checkout and use only `git push origin HEAD:refs/heads/agent/<role>/<child-id>-<purpose>` with the actual assigned branch. For structured output use `git push --porcelain origin HEAD:refs/heads/agent/<role>/<child-id>-<purpose>`. Read the tool result directly. Keep logging, redirects, wrappers, extra flags, other refs and chained commands out of the call.
- GitHub App MCP may publish ordinary child file changes. Never use `push_files` or other file writes to publish a merge or repair merge ancestry. For conflict repair on an authorized child, use managed Git. Recheck both remote tips, preserve both histories and the tested tree, and verify both tips are ancestors of the result before a fast-forward push. If a tip moved, reconcile and revalidate first. Read back the remote SHA and PR mergeability before handoff. Follow GitHub branch rules. Verify the remote head. Never use personal credentials, force pushes or native pushes to parent, standalone or default branches. Publish authorized parent or standalone changes through MCP. After required CI, review and delivery authorization, squash the approved child head into the recorded parent through MCP with the expected SHA. Verify the landing SHA and integration evidence before advancing. Reuse passing PR checks for an identical tested tree when inputs still match. Leave the final PR to the project lead. Stop and report missing identity, permissions or evidence.
- Before publishing Teck.Cloud source or test files by child Git push or GitHub MCP, run `node /usr/local/share/teck-multica/coverage-preflight.mjs <checkout> <target branch>`. It installs missing locked Bun dependencies, runs incremental coverage with valid cached reports when the checkout supports it, applies the full merged coverage ratchet, and records proof for that checkout and branch. Older checkouts run full coverage. Include a raised `tools/coverage-baseline.json` in the same publication. Repeat after source or test edits. For changes confined to shared UI, styles, design tokens or Keycloak presentation files, append `--web` to run component, type and lint checks instead of .NET coverage. A web proof cannot authorize backend, mixed or build-policy changes. Use the default mode for those.
- Keep preflight and the OMP publication guard on the shared default receipt directory `~/.cache/teck-cloud-coverage`. If it is unwritable, report the path and error to the runtime owner. Setting `TECK_CLOUD_COVERAGE_PROOFS_DIR` in a task shell alone leaves the running guard looking elsewhere.

Follow each checked-out repository's own instructions for its code and tests.

For testing handoffs, lead with the tested tree, exact command, and result. Use
the smallest real boundary that proves the changed behavior. Preserve observable
assertions and required coverage; never skip or waive required checks for timing.
For incremental coverage, reuse only reports with unchanged transitive inputs.
After a squash, verify that the landed tree matches the tested tree and that
check inputs are equivalent. Distinguish reuse from fresh execution, and state
what did not run.

## Disk use

- Before a large restore, build or coverage run, check `df -h . "$TMPDIR"`. Below 8 GiB available, reclaim your own disposable files first. Report insufficient space if the job will not fit.
- Use `mktemp -d "$TMPDIR/teck.XXXXXXXX"` for scratch work. Keep deliverables and evidence outside that temporary directory. Reuse `NUGET_PACKAGES`, `TRIVY_CACHE_DIR` and `PLAYWRIGHT_BROWSERS_PATH` across checkouts. Avoid private copies and duplicate browser downloads.
- After final verification, clean generated .NET outputs in disposable builds you alone own with `dotnet clean <project> -c <configuration>`. Preserve outputs needed for incremental checks, handoff or reproduction. Never recursively delete directories by name, prune shared caches or touch another run's files.
