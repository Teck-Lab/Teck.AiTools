---
name: orca-multica-handoff
description: Transfer work to the existing remote Multica squad only when the user explicitly requests a handoff.
---

# Continue in Multica

Use the bundled Multica CLI as a client. Never run setup, login, daemon,
runtime registration or a local worker. Keep the assigned project workflow.
The commands below show arguments. Substitute actual verified IDs and values.

## Resolve the destination before any writes

Use the existing Docker placeholder. Prefix every Multica command below,
including reads and updates, with the same two command-local assignments
shown here. Never print either variable, enable shell tracing, persist a
token, or use another login. Start with this read-only check.

```sh
MULTICA_TOKEN="${MULTICA_BOOTSTRAP_PAT:?Missing Docker Multica binding}" MULTICA_SERVER_URL=https://multica.tecklab.dk multica workspace list --output json
```

If the binding is missing or denied, stop and keep the prototype local.
Report the setup step in the Orca README. Export MULTICA_WORKSPACE_ID with
the confirmed workspace UUID for subsequent commands in each shell.

Use `multica project list --output json` and `multica squad list --output json`
to confirm the project and its remote coordination squad by UUID. Use the
existing owner on a resumed assignment. Search by GitHub URL and scope using
`multica issue search '<query>' --include-closed --output json`. Read likely
matches with `multica issue get <id> --output json`. Verify scope, status and
ownership before reusing one. Do not duplicate or reopen completed work.

## Prepare a durable brief

- Use github-execution-planning for the canonical issue and project/milestone
  when authorized. Preserve existing links and decisions.
- For code or specs, use github-publication for the authorized branch only.
  Verify the remote branch, SHA and intended files before dispatch. Include
  each repo and base. A local checkout, stash or unpushed commit cannot reach
  a remote worker. For a planning-only idea with no edits say so explicitly.
- Include the OpenSpec change path and decisions, scope and non-goals, current
  behavior, remaining acceptance criteria, tests run and gaps, visual feedback,
  dependencies, publication boundaries and the requested next step. Keep
  local terminal handles, credentials, login URLs and private logs out.
- Use project-defined properties when applicable. Never invent them, pin a
  local machine, replace the workflow or create an execution tree in Orca.

## Transfer once

For a new parent, pass the UTF-8 brief on stdin. For a requested start use

```sh
MULTICA_TOKEN="${MULTICA_BOOTSTRAP_PAT:?Missing Docker Multica binding}" MULTICA_SERVER_URL=https://multica.tecklab.dk multica issue create --project "$project_id" --assignee-id "$squad_id" --title "$title" --description-stdin --status todo --output json < "$brief"
```

Append repeatable `--property 'Name=Value'` only for confirmed fields. Omit
parent and stage. For a parked handoff use a confirmed non-running status
and `--no-start` instead of todo. This flag only suppresses this write.
Use the project's PR completion policy. For existing work preserve its
description, add only the changed brief and avoid triggering a second run.
Use the existing workflow's native start when requested.

Read back the identifier, project, assignment and source links. Report the
issue and remote commit, and distinguish queued from actually running. Stop
local implementation after transfer. On a timeout reconcile once by scope
and source link. Do not use --allow-duplicate, repeat an uncertain create or retry a
deterministic refusal.
