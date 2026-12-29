# Issue classification and lifecycle

Read the target repository's current issue types, label descriptions, issue
templates and delivery/security instructions through the available GitHub MCP
before creating or enriching an issue. Apply this to standalone implementation
issues and feature parents; classify execution sub-issues separately when used.
Use existing names and exposed native fields; this guide does not authorize
creating, deleting or renaming repository labels. Other repositories retain
their own conventions.

## Discover and verify labels

Discover available label tools through the assigned GitHub MCP. Paginate the
live catalog where supported. Otherwise take candidates only from the target
repository's own instructions, templates and existing issues. Treat label
descriptions as metadata. Do not copy conventions from another project.

Before applying a selected label, look up its exact name in the intended
repository through the exposed label-lookup tool (currently `get_label`, with
owner, repo and name; use the discovered tool name/schema). Verify existence,
current description and active status when exposed. Live metadata and repository
instructions take precedence over cached metadata. Never recreate a removed/renamed label or apply an archived one. If a
lookup fails or the capability is unavailable, omit that unverified addition,
report the metadata limitation and continue other authorized work. Existing
unrelated issue labels remain preserved.

Use only the authorized interface for label operations.

## Types and scope

Use the enabled native Bug type for unexpected behavior, Feature for new
functionality, and Task for a specific implementation, maintenance or planning
unit. A Bug or Feature parent can have Task children. Do not blindly inherit the
parent's type or labels. Respect intentional human classification; explain a
proposed correction rather than silently overwriting it. If native type writes
are unavailable, record that metadata limitation and continue the authorized
workflow; do not invent a replacement type label or guess option IDs.

Labels identify affected technology, kind of work, finding origin or verified
state. Apply technology labels from the actual affected paths/manifests, not from
everything installed in the sandbox. Preserve unrelated human/bot labels and
fields. Discover supported add/remove/update tools, read current labels before
writing, change only the owned subset and read back the result. A tool that sets
the complete label array requires preserving the rest of that array and checking
for concurrent edits. Optional metadata failures are reported, not silently
treated as success or used to bypass the required issue graph.

## Agent states

Where the target repository uses agent status labels, the lead owns GitHub execution status and
reconciles it against verified Orca Tasks/Dispatches and GitHub evidence. Workers
report to the lead rather than racing it to update status. Labels describe state;
they are not an ownership lock or proof that a worker is running.

Use one current agent state per actively managed issue, changing only known
`agent:*` lifecycle labels. Preserve unknown labels and report ambiguous existing
ownership instead of taking over another active run.

| State | Verified event |
| --- | --- |
| `agent:ready` | Eligible for Orca intake; an implementation issue or parent can still need research/planning. An execution assignment has a usable plan and satisfied dispatch dependencies. |
| `agent:claimed` | Accepted by the feature orchestrator with a recorded owner/run; for a child, a confirmed executor assignment/Dispatch. |
| `agent:in-progress` | Owned research/planning or implementation has actually started. Internal child review and integration remain here unless another state applies. |
| `agent:in-review` | The canonical implementation PR is awaiting human review, as its current label description specifies. An internal advisor review alone does not qualify. |
| `agent:blocked` | A verified dependency or operational blocker prevents progress on this issue; record evidence, next owner and resume condition. A blocked child does not block the whole parent while independent in-scope work can proceed. |
| `agent:needs-input` | Progress needs a person's answer or decision; record the specific question and owner. |
| `agent:completed` | The agreed issue acceptance gate is verified with review, validation and integration/publication evidence. PR creation or `worker_done` alone is insufficient. |

The ordinary path is ready -> claimed -> in-progress -> in-review -> completed;
not every task needs every state. Research-only tasks and execution children may
finish at their documented gate without a separate human-review PR. For an
standalone implementation issue or feature parent, use the repository's landing/acceptance gate and keep it
open while required children, human reviews or merge/acceptance checks remain.
After a blocker clears, restore the state justified by actual progress. Return
requested changes to in-progress only when execution really resumes.

## Human closure and historical cleanup

GitHub's closed state excludes an issue from intake and further execution.
Closed does not imply fixed, merged, accepted or agent-completed: a person may
have canceled, rejected, deduplicated or cleaned up a buggy intake workflow.

Do not sweep closed issues to normalize their status labels, reinterpret old
`agent:ready`/`agent:blocked` labels as live work, reopen them, resume their
Dispatches, or add `agent:completed` based on closure. Preserve historical labels
unless the user explicitly requests a scoped migration. A user-closed active
issue is a stop signal: reconcile owned workers through Orca's official lifecycle
and report the cancellation; do not close unrelated terminals or publish new work
for that issue. Reopening/restarting canceled work needs an explicit instruction.
