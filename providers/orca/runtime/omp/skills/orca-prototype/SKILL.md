---
name: orca-prototype
description: Default for trying ideas, iterating on local UI or code, starting Aspire and checking a preview in the current Orca workspace.
---

# Work locally

Use Bash and editing tools directly. Preserve the current checkout and ongoing
edits. Make the smallest useful change and run the relevant focused check.
For brainstorming alone, discuss alternatives without editing. No GitHub writes,
Multica calls, goal setup, mandatory worker or delivery checklist.

Respect existing OpenSpec decisions. Iterate on layout, controls and copy in the
same change. Revisit only the affected decision when behavior, backend needs,
permissions, data or acceptance criteria actually change. Use OpenSpec earlier
when asked, or when repository rules require it.

## Start a stack

Check this worktree for an existing healthy instance and reuse it. Otherwise
read the project's launch script and use a dedicated Orca shell terminal via
the orca-cli skill. Use the repository's documented launcher. If it defines `bun run dev`, run it with its required environment. For example, use the resolved
Orca executable with `terminal create --worktree active --title Aspire --keep-open --command 'bun run dev' --json` when no additional environment is required. Run it
from the main session so worker cleanup cannot kill the server. Keep its handle.
If terminal management is unavailable, use a supported detached launcher
in this checkout. Do not start a second copy after an uncertain launch.

Read only the needed readiness output and check the requested current URLs.
Distinguish guest reachability from host forwarding. Never insist on old ports.
Report live links promptly, omit credentials and tokens, and leave the stack
running unless asked to stop it. Do not test credentials, MFA or sign-in unless
requested. For visual feedback use the native Orca browser guide. Keep TLS
checks enabled and report disabled browser access separately from stack health.
