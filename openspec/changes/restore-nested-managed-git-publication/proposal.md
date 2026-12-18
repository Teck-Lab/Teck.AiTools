# Proposal

## Why

An OMP task can start outside its nested Multica Git checkout. Its allowed standalone publication then fails before contacting the remote, leaving a manually reconciled merge commit unpublished even though the destination accepts a fast-forward.

## What Changes

- Run the existing managed child publication operation in the verified, task-owned checkout, including a nested linked worktree.
- Keep remote, destination, credentials, coverage preflight, fast-forward and GitHub rules unchanged. Reject checkout or destination mismatches before Git transport.
- Validate the deployed local runtime with an independent, authorized fixture that preserves both parents of a reconciled merge. Do not use a pending product pull request as the rollout test.

## Capabilities

### New Capabilities

- `managed-git-publication`: Documents the existing publication boundary and the required checkout selection, ancestry and failure behavior.

### Modified Capabilities

None. This is the first versioned specification for this behavior in this repository.

## Impact

- Canonical outcome: [Teck.AiTools #54](https://github.com/Teck-Lab/Teck.AiTools/issues/54).
- Affects the Multica/OMP managed publication execution boundary and the local Multica kit that ships it; no application, Commerce, credential policy, shared settings or GitHub branch-protection changes.
- Ordinary GitHub App publication, conflict-free App updates and App-owned PR and merge operations are unchanged. GitHub App file writes cannot substitute for publication of an existing merge commit.
