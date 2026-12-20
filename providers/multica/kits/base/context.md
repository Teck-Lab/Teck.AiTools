# Teck shared sandbox

This long-lived Docker Sandbox runs the Multica daemon and official OMP. Multica projects select repositories; this sandbox is not owned by a single project. Keep changes in Multica-managed work directories and use the issue context to identify the repository.

Use `multica repo checkout <repository-url>` in the assigned workdir. Follow `multica_workspaces/AGENTS.md` over Docker's generic examples. Native managed Git is limited to assigned child branches. Use GitHub App MCP for standalone publication, PRs and approved child squash merges. Update Teck.Cloud integration branches only by reviewed squash PR, including sync and repair work. Leave commit signing to GitHub branch rules. Never publish as a personal account.

For Teck.Cloud source and test changes, run `node /usr/local/share/teck-multica/coverage-preflight.mjs <checkout> <target branch>` before either a child push or a GitHub MCP file write. The preflight checks the complete line and branch coverage baseline, reusing only valid cached test reports when supported. Fix regressions, include any raised baseline, and rerun after further edits. For changes confined to shared UI, styles, design tokens or Keycloak presentation files, append `--web` to run component, type and lint checks instead of .NET coverage. Use the default mode for backend, mixed or build-policy changes.
