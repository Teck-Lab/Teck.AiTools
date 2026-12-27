---
name: github-publication
description: Publish an authorized delivery or preserve a remote branch for a requested Multica handoff.
---

# Publish only the requested scope

Follow the repository's rules for the actor, base, allowed branch and GitHub
App route. Use official GitHub MCP for remote writes. Keep local Git operations
within the configured policy. Do not change credentials, bypass hooks or
protections, force push, or write directly to main or integration.

Review the exact diff, including additions, deletions and file modes. Exclude
unrelated edits and secrets. A GitHub App content commit is appropriate only
for a permitted snapshot that preserves the intended tree. Never replace
required merge ancestry, binary data, executable bits or an existing series
with a text upload. If the supported route cannot preserve the work, keep
the local changes intact and report the precise gap.

Read back the branch and commit, compare the remote tree to the intended
snapshot, and record the actual remote SHA. Reconcile uncertain outcomes
before any new write. Respect required CI and signing rules. Never infer a
signature from a bot name. For branch-only handoff stop here.

When authorized, reuse the canonical PR or open one against the correct base.
Link the tracked issue, summarize the changes and test evidence, and return
the URL. Opening a PR does not authorize merge or deployment.
