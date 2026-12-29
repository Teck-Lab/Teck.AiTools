# Teck shared sandbox

This long-lived Docker Sandbox runs the Multica daemon and official OMP. Multica projects select repositories; this sandbox is not owned by a single project. Keep changes in Multica-managed work directories and use the issue context to identify the repository.

Use `multica repo checkout <repository-url>` in the assigned workdir. Follow `multica_workspaces/AGENTS.md` over Docker's generic examples. Native managed Git is limited to assigned child branches. Use GitHub App MCP for standalone publication, PRs and approved child squash merges. Update integration branches only by reviewed squash PR, including required prerequisites and repairs. Leave commit signing to GitHub branch rules. Never publish as a personal account.

For Nx workspaces, run affected checks and the tests that prove the changed behavior. Coverage is optional. Do not require a coverage run, receipt, percentage comparison or baseline update for publication or review. Fix failing tests and required CI checks on the same branch.

Resolve the repository and default branch from the assignment and GitHub. Verify the checkout origin before writing. Follow root and scoped AGENTS.md and linked policies. Use the repository's own project mapping, commands and branch conventions. Examples here assume a default branch named `main`. Recovery and automated merges require repository authorization. Preserve existing approval gates and holds.
