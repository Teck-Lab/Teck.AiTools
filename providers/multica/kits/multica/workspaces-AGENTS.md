# Multica-managed checkouts

The generic Git publication examples in `/home/agent/AGENTS.md` do not apply to work under this directory.

- Fetch or refresh code with `multica repo checkout <repository-url>` from the assigned issue workdir. The local Multica daemon performs the Git fetch; the Multica server does not relay repository contents.
- Use the assigned GitHub App MCP for GitHub issues, pull requests, alerts, and repository writes. Publish file changes with MCP `push_files` or `create_or_update_file`, then read back the remote commit and its verification.
- Use local `git` for status, diff, and history only. Do not use `git commit`, `git push`, `gh`, or OMP `pr_push` to publish. If the required MCP capability is unavailable, report it instead of switching publication paths.
- Before publishing Teck.Cloud source or test files through GitHub MCP, run `node /usr/local/share/teck-multica/coverage-preflight.mjs <checkout> <target branch>`. It installs missing locked Bun dependencies, runs incremental coverage with valid cached reports when the checkout supports it, applies the full merged coverage ratchet, and records proof for that checkout and branch. Older checkouts run full coverage. Include a raised `tools/coverage-baseline.json` in the MCP publication. Repeat after source or test edits. For changes confined to shared UI, styles, design tokens or Keycloak presentation files, append `--web` to run component, type and lint checks instead of .NET coverage. A web proof cannot authorize backend, mixed or build-policy changes. Use the default mode for those.

Follow each checked-out repository's own instructions for its code and tests.
