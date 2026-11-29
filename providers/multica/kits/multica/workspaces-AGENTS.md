# Multica-managed checkouts

The generic Git publication examples in `/home/agent/AGENTS.md` do not apply to work under this directory.

- Fetch or refresh code with `multica repo checkout <repository-url>` from the assigned issue workdir. The local Multica daemon performs the Git fetch; the Multica server does not relay repository contents.
- Use the assigned GitHub App MCP for GitHub issues, pull requests, alerts, and repository writes. Publish file changes with MCP `push_files` or `create_or_update_file`, then read back the remote commit and its verification.
- Use local `git` for status, diff, and history only. Do not use `git commit`, `git push`, `gh`, or OMP `pr_push` to publish. If the required MCP capability is unavailable, report it instead of switching publication paths.

Follow each checked-out repository's own instructions for its code and tests.
