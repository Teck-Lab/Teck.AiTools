# Teck shared sandbox

This long-lived Docker Sandbox runs the Multica daemon and official OMP. Multica projects select repositories; this sandbox is not owned by a single project. Keep changes in Multica-managed work directories and use the issue context to identify the repository.

Use `multica repo checkout <repository-url>` inside the assigned issue workdir to fetch or refresh code through the local Multica daemon. This is the supported Git read path. The generic `git commit`, `git push`, and `gh` examples in Docker's `/home/agent/AGENTS.md` do not apply to Multica-managed checkouts. Use the assigned GitHub App MCP for GitHub API reads and writes, including commits and PRs. Publish repository file changes with `push_files` or `create_or_update_file` so the App is the author. Local `git` is for status, diff, and history only. The scoped `AGENTS.md` above the managed checkouts repeats this rule where OMP loads repository instructions.

For Teck.Cloud source and test changes, run `node /usr/local/share/teck-multica/coverage-preflight.mjs <checkout> <target branch>` before the GitHub MCP file write. The preflight checks the complete line and branch coverage baseline, reusing only valid cached test reports when supported, and records evidence for the current checkout. Fix regressions, include any raised baseline, and rerun after further edits.
